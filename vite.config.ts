import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

const CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:",
  "font-src 'self' data:", "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'",
  "base-uri 'none'", "form-action 'none'",
].join('; ');

/** Lists every built file in the service worker, and adds the security policy. */
function offline(): Plugin {
  return {
    name: 'bit-offline',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<!--csp-->', `<meta http-equiv="Content-Security-Policy" content="${CSP}">`),
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const hash = createHash('sha256');
        const built = Object.values(bundle).sort((a, b) => a.fileName.localeCompare(b.fileName));
        for (const f of built) hash.update(f.fileName).update(f.type === 'chunk' ? f.code : f.source);
        const pub = readdirSync('public').sort();
        for (const f of pub) hash.update(f).update(readFileSync(`public/${f}`));
        const names = built.map((f) => f.fileName).filter((f) => f !== 'index.html' && !f.endsWith('.map'));
        const files = ['./', ...names, ...pub].map((f) => (f === './' ? f : `./${f}`));
        const template = readFileSync('scripts/sw-template.js', 'utf8');
        hash.update(template);
        this.emitFile({
          type: 'asset', fileName: 'sw.js',
          source: template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(files, null, 2)),
        });
      },
    },
  };
}

/** One self-contained page for places that host a single HTML file. No offline install. */
function singleFile(): Plugin {
  return {
    name: 'bit-single-file',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html'];
        if (html?.type !== 'asset') return;
        let page = String(html.source).replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '');
        let script = '';
        for (const [name, f] of Object.entries(bundle)) {
          if (f.type === 'chunk') {
            script += f.code;
            page = page.replace(new RegExp(`<script[^>]*${f.fileName}[^>]*></script>\\s*`), '');
            delete bundle[name];
          } else if (name.endsWith('.css')) {
            page = page.replace(new RegExp(`<link[^>]*${f.fileName}[^>]*>`), () => `<style>${f.source}</style>`);
            delete bundle[name];
          }
        }
        html.source = page.replace('</body>', () => `<script type="module">${script.replaceAll('</script', '<\\/script')}</script></body>`);
      },
    },
  };
}

export default defineConfig(({ mode }) => ({
  root: 'src',
  publicDir: '../public',
  base: './',
  plugins: [mode === 'preview' ? singleFile() : offline()],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: mode === 'preview'
    ? { outDir: '../dist-preview', emptyOutDir: true, assetsInlineLimit: 1e8, copyPublicDir: false, target: 'es2022', modulePreload: false }
    : { outDir: '../dist', emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, modulePreload: false },
  test: { root: '.', include: ['tests/unit/**/*.test.ts'] },
}));
