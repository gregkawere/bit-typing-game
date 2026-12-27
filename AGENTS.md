# Agent instructions — BIT Typing Game

## Mission and source of truth

Build a free, open-source, offline-capable QWERTY typing game for learners of all ages, especially young people. Read [SPECIFICATION.md](SPECIFICATION.md) before implementation. The accessible original brief requests an agent swarm working together; the prior assistant's detailed swarm mandate is unavailable, so the operating model below is proposed rather than a verbatim recovery. Treat the specification's thresholds, stack and other explicitly proposed choices as provisional. Ask the repository owner when a decision materially changes scope, rights or costs; otherwise document reasonable choices and proceed.

## Coordination

When the execution environment and user authorize delegation, coordinate a swarm with clear ownership and shared interfaces. A lead maintains scope, integration, decisions and acceptance; parallel agents can own curriculum/content, game/input/scoring, interface/accessibility, storage/offline, and quality/security/documentation. Assign non-overlapping files where possible, agree contracts before implementation, communicate assumptions and integration risks early, and review one another's changes. Do not claim independent review or test results that did not happen. If agents are unavailable or delegation is not authorized, perform these responsibilities sequentially. The environment's higher-priority instructions and the user's current request always govern delegation and permissions.

## Non-negotiable product constraints

- Core play is free, open source, usable without an account, and works offline after installation or a successful first load. Bundle required assets and content; no advertising, tracking, purchases, online dependency or public chat/leaderboard in MVP.
- Teach progressive QWERTY skills, encourage accuracy and comfort, and keep practice playful and inclusive for adults and children. Never assert that the software detects fingers or guarantees a learning outcome.
- Protect local users: no personal data collection or raw keystroke logs; transparent local storage, export/import and confirmed deletion. Validate untrusted imports and handle storage failure.
- Accessibility is part of every feature: keyboard operation, visible focus, semantic labels, no colour-only or sound-only information, optional guidance, reduced motion and an untimed route. Do not claim compliance without an audit.
- Use appropriately licensed code, dependencies, content and assets; document attribution and licenses. Obtain owner selection of an open-source license before release; do not invent permission for third-party material.

## Engineering workflow

1. Inspect the repository and existing instructions before modifying files. Preserve unrelated user work. Turn the specification into small, independently verifiable tasks and surface unresolved decisions.
2. Agree shared contracts for lesson data, exercise state, scoring, settings and persistence before parallel implementation. Keep the scoring engine deterministic and separate from rendering; inject the clock. Keep lessons and strings data-driven and versioned.
3. Follow the exact metric, correction, pause and unlock semantics in the specification unless an explicit decision changes both documentation and implementation. Mark proposed values as tunable; do not pass them off as validated research.
4. Keep changes focused and consistent with existing conventions. Do not introduce remote runtime dependencies, secrets, unnecessary permissions or proprietary assets. Use a lockfile and document setup, build, tests, offline installation and update behavior.
5. Add meaningful tests for domain calculations, curriculum integrity, persistence and migrations, input and accessibility-critical flows. Run relevant checks, report their actual results and any gaps. Verify offline reload and exercise completion after first load, as well as storage denial and update failure.
6. Review integration, accessibility, privacy, dependency licenses and content suitability before release. Record decisions and tradeoffs; update docs whenever behavior changes. Never imply an accessibility audit, user study or benchmark was performed unless it was.

## Definition of done

The MVP acceptance criteria in SPECIFICATION.md are implemented and checked; the app builds from documented instructions, runs without an account, persists locally where available, and works offline under the documented deployment conditions. Tests and manual checks are reported honestly, content and assets have documented rights, unresolved risks are visible, and no unrelated work has been overwritten. Final reports explain what changed, how it was verified and what remains open.
