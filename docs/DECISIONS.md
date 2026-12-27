# Decisions

Made while building version 0.1.0. The repository owner can change any of them.

| # | Decision | Why |
| --- | --- | --- |
| 1 | TypeScript, Preact and Vite | Small, no server. The app is one script of under 100 kB before compression. |
| 2 | One database record per profile | Saves are all-or-nothing, and profiles cannot mix. Updates read and write in one transaction, so two tabs do not lose results. |
| 3 | A key held down counts once | Automatic repeats are not deliberate attempts. Counting them would punish people who are slow to release a key. |
| 4 | Curly quotes count as straight ones, and an en dash as a hyphen | Phones and some systems swap them in without asking. |
| 5 | Speed is hidden by default | Untimed is the default in the specification. Time and speed are still available after each exercise. |
| 6 | Accuracy is displayed rounded down | 89.96% should not look like a pass that was refused. |
| 7 | Opening a stage early also opens the stages before it | It avoids a map with holes. Passing a check later removes the mark. |
| 8 | Garden and adventure set no best results | Their prompts change each time, so results are not comparable. |
| 9 | Leaving an exercise saves nothing | Unfinished attempts are not results, so the history is not filled with them. |
| 10 | The prompt pauses on any loss of focus and needs Resume | A stray key after coming back is not counted. |
| 11 | "Errors by key" is kept only until the result screen | The specification puts weak-key practice, with an opt-out, after the MVP. |
| 12 | F and J are taught in stage 0, then used again in stage 1 | The specification uses them in both. Stage 0 is the explicit demonstration. |
| 13 | Escape is the only shortcut | Single-letter shortcuts would clash with typing and with speech input. |
| 14 | MIT License for code, lessons, text and artwork | Chosen by the owner on 27 December 2026. Fonts keep their own license, the SIL Open Font License. |
| 15 | Hosted on GitHub Pages from the `main` branch, with the built game kept in `play/` | The owner's choice. It needs no server and no publishing workflow. The cost is running `npm run site` before pushing a change. |

## Tunable values

All are proposals from the specification, not validated standards. They live in `src/domain/scoring.ts` and `src/domain/rewards.ts`: 90% to pass, 10 points per character, 50 for finishing, 1,050 cap, 200 results kept, outfits at 500, 2,000, 5,000 and 10,000 points. A review is suggested after two tries in a row under 90%.

## Still open

Supported browser versions, other keyboard layouts and languages, content reviewers, and all tuning.
