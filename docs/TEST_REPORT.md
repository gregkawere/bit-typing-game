# Test report

Version 0.1.0, 27 December 2026. Run on Linux with Node 22 and Chromium (Playwright build 1243). Written and checked by the same AI assistant, one role after another. There was no independent review.

| Check | Result |
| --- | --- |
| Lint, type check, production build | Passed |
| Unit tests | 62 of 62 passed |
| Browser tests in Chromium | 17 of 17 passed |
| axe-core scan (WCAG A and AA rules) on 9 screens and states, normal and high contrast | No violations. The welcome screen was scanned in normal contrast only. Automated scans find only some problems. |
| Page width at 320 px on the same screens | No sideways scrolling |

## What the browser tests cover

First lesson, saving and reopening, separate profiles, passing and opening early, pausing, Tab leaving the typing area, paste, held and non-text keys, composed text, both playful modes, settings, export, reset, import, bad import files, deletion, offline reload and play, no outside network requests, a failed update, a good update that waits for the lesson to end, blocked storage, a failed save with a retry, and play without a secure context, and offline play from a subfolder.

## Not tested

- Firefox, Safari, Edge, Windows, macOS, ChromeOS, phones and tablets with real devices
- Real input method editors, non-US layouts, screen readers, speech input and switch access
- Installing as an app from the browser menu
- Storage cleared by the browser itself
- Real learners. No learning or enjoyment claims can be made.
