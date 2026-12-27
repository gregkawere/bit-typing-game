import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { guest, lesson, saved } from './helpers';

const offlineReady = async (page: Page) => {
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await saved(page);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
};

test('after one visit it reloads and plays with no network, and keeps progress', async ({ page, context }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173/') && !r.url().startsWith('blob:')) outside.push(r.url()); });
  await guest(page);
  await offlineReady(page);
  await context.setOffline(true);
  await saved(page);
  await page.reload();
  await lesson(page, 's0-find');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await saved(page);
  await page.reload();
  await page.goto('/#progress');
  await expect(page.locator('.figures')).toContainText('170');
  await page.goto('/#options');
  await expect(page.getByText('Ready to play offline.')).toBeVisible();
  expect(outside).toEqual([]);
});

test.describe('updates', () => {
  let dir: string;
  let server: ChildProcess;
  const url = 'http://localhost:4199/';
  test.beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'bit-'));
    await cp('dist', dir, { recursive: true });
    server = spawn('node', ['scripts/serve.mjs', dir, '4199']);
    await new Promise((ok) => server.stdout?.once('data', ok));
  });
  test.afterEach(async () => { server.kill(); await rm(dir, { recursive: true }); });

  /** Publishes a version with a different title. A broken one lists a missing file. */
  const publish = async (title: string, broken: boolean) => {
    const page = await readFile(join(dir, 'index.html'), 'utf8');
    await writeFile(join(dir, 'index.html'), page.replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${title}"`));
    const sw = await readFile(join(dir, 'sw.js'), 'utf8');
    let next = sw.replace(/PREFIX \+ '[^']+'/, `PREFIX + '${title}'`).replace('"./missing.js",', '');
    if (broken) next = next.replace('const FILES = [', 'const FILES = ["./missing.js",');
    await writeFile(join(dir, 'sw.js'), next);
  };
  const version = (page: Page) => page.locator('meta[name=description]').getAttribute('content');

  test('a failed update leaves the working version in place; the next good one asks first', async ({ page }) => {
    await page.goto(url);
    await page.getByRole('button', { name: 'Play as a guest' }).click();
    await offlineReady(page);
    const first = await version(page);

    await publish('broken', true);
    await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r?.update().catch(() => undefined); });
    await page.waitForTimeout(800);
    await saved(page);
    await page.reload();
    expect(await version(page)).toBe(first);
    await expect(page.getByText('A new version is ready.')).toHaveCount(0);
    expect(await page.evaluate(() => caches.keys())).toHaveLength(1);

    await publish('second', false);
    await page.goto(`${url}#lesson-s0-find`);
    await page.getByRole('button', { name: 'Start typing' }).click();
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())?.update(); });
    await page.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting);
    // Never interrupts a lesson.
    await expect(page.getByText('A new version is ready.')).toHaveCount(0);
    await page.getByRole('button', { name: 'Leave' }).click();
    await page.getByRole('button', { name: 'Update now' }).click();
    await expect.poll(() => version(page).catch(() => null)).toBe('second');
    await expect.poll(() => page.evaluate(() => caches.keys())).toHaveLength(1);
    await expect(page.getByRole('heading', { name: 'Your journey' })).toBeVisible();
  });
});

test('with storage blocked it plays in a temporary session and says so', async ({ page }) => {
  await page.addInitScript(() => { IDBFactory.prototype.open = () => { throw new DOMException('Denied', 'SecurityError'); }; });
  await page.goto('/');
  await expect(page.getByText('This browser is not letting the game save.')).toBeVisible();
  await page.getByRole('button', { name: 'Play as a guest' }).click();
  await page.getByRole('button', { name: 'Start lesson' }).click();
  await expect(page.getByRole('button', { name: 'Start typing' })).toBeVisible();
});

test('when a save fails it says so, keeps the result and can save again', async ({ page }) => {
  await guest(page);
  await page.evaluate(() => {
    const real = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => { throw new DOMException('Full', 'QuotaExceededError'); };
    (window as unknown as { heal(): void }).heal = () => { IDBObjectStore.prototype.put = real; };
  });
  await lesson(page, 's0-find');
  await expect(page.getByRole('alert')).toContainText('not saved yet');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await page.evaluate(() => (window as unknown as { heal(): void }).heal());
  await page.getByRole('button', { name: 'Save again' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  await page.goto('/#progress');
  await saved(page);
  await page.reload();
  await expect(page.locator('.figures')).toContainText('170');
});

test('works without a secure context, where some browser features are missing', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(crypto, 'randomUUID', { value: undefined }); Object.defineProperty(Navigator.prototype, 'serviceWorker', { value: undefined }); delete (Navigator.prototype as { serviceWorker?: unknown }).serviceWorker; });
  await guest(page);
  await lesson(page, 's0-find');
  await expect(page.getByRole('heading', { name: 'Finished' })).toBeVisible();
  await page.goto('/#options');
  await expect(page.getByText('Offline play is not available on this page.')).toBeVisible();
});

test('works from a subfolder, as on GitHub Pages, and reloads offline there', async ({ page, context }) => {
  const root = await mkdtemp(join(tmpdir(), 'bit-'));
  await cp('dist', join(root, 'bit-typing-game'), { recursive: true });
  const server = spawn('node', ['scripts/serve.mjs', root, '4198']);
  await new Promise((ok) => server.stdout?.once('data', ok));
  await page.goto('http://localhost:4198/bit-typing-game/');
  await page.getByRole('button', { name: 'Play as a guest' }).click();
  await offlineReady(page);
  await context.setOffline(true);
  await saved(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your journey' })).toBeVisible();
  server.kill();
  await rm(root, { recursive: true });
});
