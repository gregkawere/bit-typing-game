# Accessibility

The goal is WCAG 2.2 AA. **No audit has been done, so the game does not claim to meet it.** Nobody has tested it yet with a screen reader, with speech input or with disabled players.

## What is built in

- Everything works with a keyboard. Tab always leaves the typing area, and Escape pauses.
- Mistakes are shown with a dashed box and a sentence that names both keys, not colour alone. Sounds are optional and off at first.
- Nothing has a time limit. The clock and speed are hidden unless the player turns them on.
- Text can be enlarged to 150% in the game, on top of browser zoom. There is a high contrast mode.
- Movement follows the device setting, and can be changed in the game.
- Screen readers hear each new line, and each mistake, instead of every keystroke. Early drills are spelled out key by key.
- Stage 5 mentions the Sticky Keys setting for people who cannot hold two keys.

## Known gaps

- Screen reader announcements were checked in code only. Reading speed and wording need real users.
- There is no option to hear the next key after every character, and no built-in voice.
- There are no one-handed lessons. The finger guides assume two hands and ten fingers. They can be hidden.
- Typing is always checked character by character, which may be hard with word-based dictation.
- Switch access, voice control and on-screen keyboards have not been tried.

## Checklist for an audit

NVDA with Firefox and Chrome, VoiceOver with Safari, 200% and 400% zoom, Windows contrast themes, voice control, switch access, and sessions with learners who use these every day.
