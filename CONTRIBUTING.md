# Contributing

You do not have to write code. Bug reports, lesson ideas, content reviews and accessibility testing all help. By sending a change, you agree to share it under the [MIT License](LICENSE).

## Make a change

1. Fork the repository on GitHub, then clone your fork.
2. Install Node.js 22 or newer, then run `npm ci` and `npx playwright install chromium`.
3. Make a branch: `git switch -c short-name`.
4. Run `npm run dev` and open the address it shows. Changes appear as you save.
5. Run `npm run check`. It runs the lint, tests and build, as GitHub does.
6. If you changed the game, run `npm run site` so that `play/` matches.
7. Commit, push, and open a pull request.

## Common changes

| To change | Edit |
| --- | --- |
| A lesson, or add one | `DRAFTS` in `src/content/curriculum.ts` |
| Words in Word adventure | `src/content/words.ts` |
| Buttons and messages | `src/content/strings.ts` |
| Colours, fonts and layout | `src/styles/app.css` |
| Pass mark and points | `TUNING` in `src/domain/scoring.ts` |
| Outfits for Bit | `src/domain/rewards.ts` and `src/ui/Bit.tsx` |

A lesson looks like this. The tests fail if a prompt uses a key that has not been taught yet.

```ts
{ id: 's3-ru', kind: 'guided', title: 'R and U', newKeys: 'ru', skills: ['upper row'],
  instructions: 'Reach up from F to R, and from J to U.',
  prompts: ['frf juj', 'rug fur'] },
```

Never rename a lesson `id`: saved progress uses it.

## Rules

- Keep `src/domain` free of browser code. Pass the time in; never read a clock there.
- Changing a metric, unlock rule or pause rule means changing `docs/DECISIONS.md` and the tests too.
- Changing any prompt means raising `CURRICULUM_VERSION`, so old best results are kept apart.
- Changing stored data means adding a step to `DB_STEPS`, and to `MIGRATIONS` if the export format changes, with a test.
- No CDN links, remote fonts, analytics or network calls. The built page has a security policy that blocks them.
- Everything must work with a keyboard, and must not depend on colour, sound, movement or speed.
- List new dependencies and assets in `public/third-party-notices.txt`.

`SPECIFICATION.md` is the original plan. `AGENTS.md` has instructions for AI coding assistants.
