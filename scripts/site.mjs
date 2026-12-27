/* Copies the built game from dist/ to play/, the folder that GitHub Pages serves. */
import { cp, rm } from 'node:fs/promises';
await rm('play', { recursive: true, force: true });
await cp('dist', 'play', { recursive: true });
console.log('Updated play/. Commit and push it to update the website.');
