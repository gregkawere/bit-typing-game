/* Makes the offline download in release/. Run "npm run build" first. */
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';

const out = 'release/bit-typing-game-offline';
await rm('release', { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp('dist', `${out}/game`, { recursive: true });
await cp('scripts/serve.mjs', `${out}/serve.mjs`);
await cp('LICENSE', `${out}/LICENSE.txt`);
await writeFile(`${out}/HOW TO PLAY.txt`, `BIT Typing Game, offline copy

This copy never needs the internet. It does need one free program to open it:
Node.js 22 or newer (nodejs.org), or Python 3 (python.org).

1. Unzip this folder. Do not run it from inside the zip.
2. Open a terminal in this folder.
     Windows: open the folder, click the address bar, type cmd, press Enter.
     Mac: right-click the folder, then Services > New Terminal at Folder.
3. Type one of these and press Enter:
     node serve.mjs
     python3 -m http.server 4173 --bind 127.0.0.1 --directory game
   On Windows with Python, type "py" in place of "python3".
4. Open http://localhost:4173 in your browser.

Keep the terminal open the first time. When Settings > About says
"Ready to play offline", you can close it and the page will still open.

Opening game/index.html by double-clicking does not work.
`);
console.log(`Made ${out}`);
