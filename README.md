# BIT Typing Game

A free typing game that teaches a US English QWERTY keyboard, from finding F and J to full pages. No accounts, ads or tracking, and it works offline after the first visit.

### [Play it now](https://gregkawere.github.io/bit-typing-game/play/)

![The welcome screen: a keyboard with flowers growing from its keys](docs/images/welcome.png)

| Lessons | Practice garden | Word adventure |
| --- | --- | --- |
| ![A lesson showing the line to type, a keyboard and two hands](docs/images/lesson.png) | ![Flowers growing on the keys being practised](docs/images/garden.png) | ![A small keycap character crossing stepping stones to a treehouse](docs/images/adventure.png) |

**Status:** early version, 0.1.0. It has been tested in Chromium only. Lessons have not been reviewed by a teacher, and there has been no accessibility audit. See the [test report](docs/TEST_REPORT.md).

## Play

- **On the web:** open the link above. After one visit it works offline.
- **With no internet at all:** download `bit-typing-game-offline.zip` from [Releases](../../releases/latest), unzip it, and follow `HOW TO PLAY.txt`.
- **In a class or at home:** read [For teachers and parents](docs/FOR_TEACHERS.md).

## What is in it

- **Guided journey:** 50 lessons in 8 stages. Stage checks need 90% accuracy, and speed never matters. Any stage can be opened early.
- **Practice garden:** choose keys, and each one grows its own plant as you type it.
- **Word adventure:** each word carries Bit, a walking keycap, to the next stone.
- Local profiles, points, outfits, progress history, export and import.

## Work on it

You need [Node.js](https://nodejs.org) 22 or newer and [Git](https://git-scm.com).

```sh
git clone https://github.com/gregkawere/bit-typing-game.git
cd bit-typing-game
npm ci
npm run dev
```

Open the address it shows. Other commands:

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run lint` | Code style |
| `npm run build` | Makes the finished game in `dist/` |
| `npm run serve` | Opens `dist/` at http://localhost:4173, with offline support |
| `npm run test:e2e` | Browser tests on `dist/`. Run `npx playwright install chromium` once first. |
| `npm run check` | All of the above checks |
| `npm run site` | Builds the game into `play/`, which the website serves |
| `npm run pack` | Makes the offline download in `release/` |

To help, read [Contributing](CONTRIBUTING.md). It shows which file to edit for lessons, words, text and colours.

## The website

GitHub Pages serves this repository as it is, and the finished game is in `play/`. To update the website, run `npm run site`, then commit and push. The site changes a minute or two later.

**Host your own copy:** fork this repository. In your fork, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. Any other static host with HTTPS works too: upload everything in `play/`. Subfolders are fine.

**Updates.** Each build has its own cache, named from the content of its files. A new version downloads in full before it is offered. If any file fails, the version you have keeps working. Players see "A new version is ready" only outside an exercise, and choose when to switch.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/domain` | Engine, scoring, progress and practice generation. No browser code. |
| `src/content` | Lessons, word bank and interface text |
| `src/storage` | IndexedDB, export and import, offline setup |
| `src/ui` | Screens and input handling |
| `scripts` | Local server and service worker template |
| `tests` | Unit and browser tests |

More: [Decisions](docs/DECISIONS.md), [Research](docs/RESEARCH.md), [Accessibility](docs/ACCESSIBILITY.md), [Test report](docs/TEST_REPORT.md), [Content review](docs/CONTENT_REVIEW.md), [Contributing](CONTRIBUTING.md), [Specification](SPECIFICATION.md).

## Saved data

Everything stays in the browser's IndexedDB on one device. The game stores nickname, settings, results and points. It never stores individual keystrokes. The newest 200 results per profile are kept. Browsers can clear this data, so Settings has a way to save a copy.

## License

[MIT](LICENSE) for the code, lessons and artwork: use, change and share it, and keep the license notice. The fonts have their own license, the SIL Open Font License. See [credits](public/third-party-notices.txt).
