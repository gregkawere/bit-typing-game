# BIT Typing Game — product and technical specification

Status: proposed implementation baseline, 27 December 2026. The available prior conversation contains the original brief and research links, but its assistant responses are inaccessible content references. This document reconstructs a coherent specification from the accessible brief; it cannot claim to reproduce the missing specification or swarm mandate. Proposed numbers and design decisions below require playtesting and maintainer approval.

## 1. Purpose and outcomes

Create a free, open-source, interactive game that helps anyone learn and improve typing on a QWERTY keyboard, with a welcoming experience for young people and adults. Build accurate, comfortable, consistent typing through progressive practice, immediate feedback, and playful repetition. The goal is long-term improvement, not a promise that every player reaches a particular speed. No account or payment is required. The core experience must work offline after installation or a successful initial online load.

Learners should be able to start immediately, see where to place their fingers, practice a small set of keys, understand mistakes, earn meaningful rewards, resume progress, and advance from letters to practical text. Support independent use and shared computers without exposing one learner's data to another.

## 2. Research and design rationale

- [Jungle Junior](https://www.edclub.com/library/jungle-junior) and its [program description](https://school.edclub.com/library/jungle-junior) illustrate scaffolded letter, finger, sight-word and sentence practice. [TypingClub](https://school.edclub.com/typingclub) demonstrates optional hands, keyboard, accessibility settings and rewards.
- [Typing.com games](https://www.typing.com/student/games), [KidzType](https://www.kidztype.com/), its [games catalogue](https://www.kidztype.com/browse-typing-games.html), [RoomRecess](https://www.roomrecess.com/pages/TypingGamesForKids.html), [Turtle Diary](https://www.turtlediary.com/games/typing-games.html), and [TypingMaster](https://www.typingmaster.com/games/) are benchmarks for varied practice and arcade framing. [Nitro Type](https://www.nitrotype.com/) is a racing benchmark, not a requirement for multiplayer. Availability, pricing, advertising, counts, offline operation and age suitability of third-party products are unverified and may change.
- The brief also referenced [this keyboarding video](https://www.youtube.com/watch?v=PXNOEdDRe4A&t=223); its content and claims have not been independently verified here.
- A [classroom distributed-practice review](https://pubmed.ncbi.nlm.nih.gov/40564553/) supports considering practice over multiple sessions, but does not establish an optimal typing-game session length. Offer short sessions and breaks; 10–15 minutes is a suggested option, not a medical or evidence-based prescription.
- [W3C keyboard accessibility guidance](https://www.w3.org/WAI/WCAG22/Techniques/general/G202) informs keyboard operation. Aim for [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), subject to a full audit.

Design hypotheses to validate: introduce accuracy and familiarity before speed; scaffold from small key sets to words and sentences; use encouraging, immediate, non-punitive feedback; let learners repeat or choose practice. Conventional finger guides are guidance, not a requirement or a measure of actual finger use. No universal starting age, typing speed or ergonomic claim is established by these sources. Encourage a comfortable setup and breaks; stop if discomfort occurs.

## 3. Scope and priorities

**MVP:** local profile, guided curriculum, a practice activity and at least two playful modes, scoring and progress, accessible controls, offline-capable installation and tests. All core assets and lessons ship locally. **Later:** optional more modes, localization and educator features, guided by actual usage and accessibility testing. Online accounts, chat, advertising, tracking, purchases and public leaderboards are outside MVP. No third-party service is necessary to play.

## 4. Experience and requirements

1. Welcome screen explains the goal, keyboard layout and privacy; start as a guest with no account. Create, rename, switch and delete local profiles using non-identifying nicknames. Explain profiles are visible to others using the same browser and device; do not imply security between profiles.
2. A map shows lessons, unlocked content, completion and a clear next action. Learners may replay completed material and freely access accessible practice. Show optional finger and key guides with labels as well as colour. Learners may hide guides and choose accessible alternatives without penalty.
3. During an exercise show prompt, current position, correct and incorrect input, an optional keyboard guide, pause and exit. Give immediate visual and optional sound feedback; do not rely on colour or audio alone. Errors are constructive, never shaming. Navigation and gameplay must be usable with a keyboard; do not capture Tab or system shortcuts in a way that traps focus.
4. After an exercise show accuracy, time, WPM when meaningful, points and a short suggestion. Allow retry, continue, and return to the map. Preserve progress on completion and handle storage errors explicitly.
5. Support desktop and laptop physical keyboards first. The curriculum targets a US English QWERTY layout; explain layout assumptions and offer an on-screen guide. Other OS layouts, mobile touch input, assistive input and IMEs need explicit compatibility testing; never infer physical finger placement. Do not block access simply because a physical keyboard cannot be detected.
6. Settings: sound off/on and volume, reduced motion, high contrast, text size, guide visibility, and untimed mode. Respect operating-system reduced-motion preference by default. Do not introduce flashing or mandatory audio. Provide visible focus, semantic controls, text alternatives, accessible names, sufficient contrast and screen-reader feedback that is useful without announcing every keystroke excessively. Do not claim WCAG conformance until independently tested.
7. No personal information is requested. Store progress locally, disclose deletion and storage eviction risks, and provide explicit export/import and reset controls. Import validates version, size and schema and does not execute data. Ask for confirmation before overwriting or deleting profiles. No analytics or network transmission in MVP.

## 5. Curriculum

Use data-driven, versioned lessons with unique IDs, instructions, allowed characters, prompt text, target skills and prerequisite IDs. Each stage introduces a small subset, reinforces earlier keys, then mixes them. Exact order and sizes are proposed and must be tested with learners. Only use keys already introduced in scored prompts, except explicit demonstrations. Space is introduced in stage 2 and appears only thereafter.

| Stage | Content and practice |
| --- | --- |
| 0. Getting started | Orientation, comfortable posture, home positions F/J and optional hand guide; no speed pressure. |
| 1. Home row | F J, then D K, S L, A ;, then G H; small character patterns and review. |
| 2. Words and space | Space; short home-row words and combinations, alternating hands and review. |
| 3. Upper row | R U, E I, W O, Q P, T Y in small groups; mix with known keys and words. |
| 4. Lower row | V M, C comma, X period, Z slash, B N; words and simple punctuation. |
| 5. Capitalization and sentences | Shift, capitals, sentence punctuation already introduced, then apostrophe, question mark and other necessary symbols as explicitly taught; simple sentences. |
| 6. Numbers and symbols | Number row and common shifted symbols in manageable groups; dates and practical strings. |
| 7. Fluency | Longer passages, practical texts, weak-key review and optional timed practice. |

Each stage has introduction, guided exercise, mixed review and a mastery check. Prompts must be age-appropriate, inclusive, readable, original or appropriately licensed, and locally bundled. Provide a content review process and attribution. A learner can retry without losing prior progress; give a suggested review after repeated difficulty, not a lockout.

**Proposed tuning, not validated standards:** unlock the next stage after completing its mastery check at ≥90% input accuracy, with no minimum WPM. Offer an accessible override to continue, marked as such in progress; users can always replay. Tune based on observed learner outcomes and accessibility feedback. Do not enforce a rigid age threshold or fixed session duration.

## 6. Modes

- **Guided journey (MVP):** sequential, untimed by default, curriculum-bound lessons and review.
- **Practice garden (MVP):** relaxed, untimed activity using selected learned keys; correct input grows a scene. Mistakes do not end the session.
- **Word adventure (MVP):** type eligible words to move through a short level; optional untimed setting and no punitive game-over loop.
- **Race (later):** optional solo timed race against a personal best or local computer-controlled opponent, unlocked only after basic familiarity; no network multiplayer. Provide untimed alternatives.
- **Challenge / weak-key practice (later):** short targeted practice based on locally recorded error counts, with a learner-controlled opt-out.

All modes draw from the same input, scoring and curriculum rules. No mode requires speed to access core instruction. Animations are decorative and removable.

## 7. Input, metrics and scoring

Define one deterministic exercise engine. Normalize line endings; MVP prompts use explicitly specified ASCII characters. Treat Shift as a modifier, not a scored character. Ignore navigation and modifier keys as text; accept text input events, accommodate composition without double-counting, and test platform behavior. During active input, each committed character is one attempt against the current expected character. A correct character advances; an incorrect character increments errors and leaves the cursor in place. Backspace is unnecessary under this correction model and does not erase accepted characters or count as an attempt. Paste is disabled in scored exercises with an accessible explanation; practice controls and assistive technology must remain usable. Pause when focus leaves the exercise; ignore input when paused. An exercise finishes after all prompt characters are accepted.

- `attempts = correct committed characters + incorrect committed characters`; `accuracy = 100 × correct / attempts`. If attempts are zero, display `—`, not 100%.
- `activeSeconds` excludes pauses and starts on first committed character; stop on completion. `gross WPM = (attempts / 5) / (activeSeconds / 60)`; `net WPM = max(0, (correct - errors) / 5 / (activeSeconds / 60))`. These are defined product metrics, not universal standards. Display WPM only with positive active time and label as gross or net. All typed characters including spaces count; modifiers, backspace and navigation do not. Incomplete attempts are not mastery results.
- **Proposed points:** 10 per correct character plus a completion bonus of 50; mistakes do not deduct points. Accuracy and mastery remain independent of points. Cap awarded points at 1,050 per lesson completion to prevent disproportionate rewards from long prompts; repeat completions can earn points, with no competitive leaderboard. Display formula and distinguish lifetime points from mastery. Rewards are cosmetic, accessible and have no paid component. Tune numbers during playtesting.
- Store best accuracy and net WPM with exercise ID, curriculum version and date; do not compare unlike prompts or modes as identical. Show practice history and mastery separately. No assumption that WPM proves finger technique.

## 8. Architecture and data

Proposed stack: static client-side web application, TypeScript and a lightweight component framework selected by maintainers; use a build tool and package manager with lockfile. No backend is required for MVP. Separate presentation, keyboard/input adapter, deterministic exercise/scoring engine, curriculum/content, profile storage and offline/service-worker concerns. Keep domain logic independent of UI and time via injected clock for tests. Provide typed, versioned data contracts and migration functions.

Suggested records: `Profile { id, nickname, settings, createdAt }`; `Lesson { id, version, stage, prerequisites, allowedCharacters, prompts }`; `Attempt { lessonId, curriculumVersion, mode, correct, errors, activeSeconds, completedAt, completed, override }`; `Progress { unlockedStage, mastery, lifetimePoints, bests }`. Do not store individual keystroke logs or raw free text. Recompute derived values consistently; cap retained attempt history and state the retention policy. Export versioned JSON; validate before replacing data and support migration or clear error on unsupported versions.

Use IndexedDB with schema migrations; if unavailable, allow a clearly labelled temporary session and warn that progress will not persist. Browser storage is origin- and device-specific and may be cleared or evicted. Store no secrets. A service worker precaches versioned application shell, fonts if used, lessons and assets from the same origin; no CDN or runtime network dependency. Install/update atomically, keep the last working version on failure, and notify users when a new version is ready; do not interrupt an active lesson. Define cache invalidation and storage-failure handling. A first visit requires connectivity unless a separately distributed local package is installed. Service workers require a secure context (HTTPS or localhost); opening `file://` is not the offline deployment method. Document a local server and an offline distribution/install route. Avoid remote telemetry, hosted fonts and runtime calls.

## 9. Acceptance and verification

- A fresh learner completes a lesson, sees actionable feedback, earns points, closes and reopens the app, and sees saved progress; a second local profile remains distinct.
- Every prompt uses only keys introduced by its stage. Lessons progress through all stages and mastery or explicit override; replay and untimed alternatives work.
- Automated unit tests cover scoring, zero time and zero attempts, incorrect input, pauses, completion, unlocks, profile isolation, migrations, malformed import and curriculum integrity. Include concrete test vectors: 10 correct and 2 errors in 60 seconds gives 83.33% accuracy, gross 2.4 WPM and net 1.6 WPM.
- Integration/end-to-end tests cover onboarding, retry, save/reload, reset confirmation, keyboard navigation, settings and mode flow. Test composition, modifier keys, focus loss and paste behavior across supported browsers and assistive input where available.
- After a successful first load/install, disconnect network and reload, complete lessons and retain progress. Test failed update, stale cache, storage denial and recovery. Verify no unexpected network calls during play.
- Audit keyboard operation, screen-reader announcements, contrast, zoom and reduced motion; test with representative users including young learners and people using assistive technology. Document browser/device matrix and unresolved gaps. Validate actual learning and enjoyment with consent and suitable safeguarding; do not collect identifiable child data by default.

## 10. Open source and delivery

Publish source, build instructions, offline installation, contributor and accessibility guidance, test commands, asset attribution, third-party notices and dependency licenses. Choose an OSI-approved code license with the repository owner before release, and explicitly license documentation, curriculum and assets compatibly. Do not assume all available assets are redistributable. Pin dependencies via lockfile, avoid proprietary runtime dependencies and disclose any optional tooling. Provide reproducible build instructions and CI for lint, type checks, unit and end-to-end tests and production build. No license is selected by this document.

## 11. Decisions and validation still needed

Confirm stack and supported browser versions, exact target devices, supported keyboard layouts, content language, code/content licenses, storage/history limits, how accessible overrides appear, reward cap and tuning. Run a learner pilot before treating proposed mastery, session or scoring figures as evidence-based. External benchmark pages describe their own products, not proof of BIT outcomes.
