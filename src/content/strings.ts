/** Interface text. Bump STRINGS_VERSION with any change, to help future translators. */
import type { Finger } from '../domain/keyboard';
export const STRINGS_VERSION = 2;

export const FINGER_NAMES: Record<Finger, string> = {
  'left-pinky': 'left little finger', 'left-ring': 'left ring finger', 'left-middle': 'left middle finger',
  'left-index': 'left pointing finger', 'right-index': 'right pointing finger', 'right-middle': 'right middle finger',
  'right-ring': 'right ring finger', 'right-pinky': 'right little finger', thumb: 'either thumb',
};

const CHAR_NAMES: Record<string, string> = {
  ' ': 'space', ';': 'semicolon', ',': 'comma', '.': 'period', '/': 'slash', "'": 'apostrophe', '"': 'quotation mark',
  '?': 'question mark', '!': 'exclamation mark', ':': 'colon', '-': 'hyphen', '@': 'at sign', '#': 'number sign', '$': 'dollar sign',
  '%': 'percent sign', '&': 'ampersand', '*': 'asterisk', '(': 'open bracket', ')': 'close bracket', '+': 'plus', '=': 'equals',
};
export const charName = (c: string): string =>
  CHAR_NAMES[c] ?? (/[A-Z]/.test(c) ? `capital ${c}` : c.toUpperCase());

export const S = {
  appName: 'BIT Typing Game',
  nav: { skip: 'Skip to content', main: 'Main', map: 'Journey', garden: 'Garden', adventure: 'Adventure', progress: 'Progress', settings: 'Settings', people: 'Switch player' },
  welcome: {
    title: 'Learn to type, one key at a time',
    lead: 'Start with two keys and work up to whole pages. It is free, there is no account, and it works offline once it has loaded.',
    leadPreview: 'Start with two keys and work up to whole pages. It is free, and there is no account.',
    guest: 'Play as a guest', make: 'Make a profile', tryIt: 'Press some letters and see what grows.',
    back: 'Welcome back', carryOn: (n: string) => `Continue as ${n}`,
    keyboardTitle: 'Which keyboard?',
    keyboard: 'Lessons are made for a US English QWERTY keyboard, the kind with Q, W, E, R, T, Y along the top left. On other layouts some symbols sit in different places.',
    privacyTitle: 'What gets saved?',
    privacy: 'Your progress stays in this browser, on this device. Nothing is sent anywhere. Anyone who uses this browser can open any profile here, and clearing browser data erases them.',
  },
  profiles: {
    title: 'Who is playing?', nickname: 'Nickname', hint: 'Pick a made-up name, not your real one. Up to 20 characters.',
    create: 'Create profile', rename: 'Rename', save: 'Save name', cancel: 'Cancel', remove: 'Delete',
    empty: 'Type a nickname first.', taken: 'Someone here already uses that nickname.',
    removeTitle: (n: string) => `Delete ${n}?`, removeBody: 'This erases the lessons, points and settings for this profile on this device. It cannot be undone.',
    removeYes: 'Delete profile', keep: 'Keep profile', points: (n: number) => `${n.toLocaleString('en')} points`,
    shared: 'Profiles keep progress apart, but they are not private from each other.',
  },
  map: {
    title: 'Your journey', next: 'Next up', start: 'Start lesson', done: 'Done', passed: 'Passed', open: 'Not done yet',
    allDone: 'You have finished every lesson. Replay any of them, or play in the garden.',
    stage: (n: number) => `Stage ${n}`, locked: 'Locked', openedEarly: 'Opened early',
    lockedHelp: (t: string) => `Opens when you pass the ${t.toLowerCase()} with 90% accuracy. Speed does not matter.`,
    override: 'Open this stage anyway', check: 'Check', mix: 'Review',
    overrideNote: 'You opened this stage early. That is fine, and you can go back at any time.',
    keys: 'New keys', earned: (d: number) => (d === 0 ? 'A little practice on different days helps it stick.' : d === 1 ? 'You have practised on 1 day. Coming back on another day helps it stick.' : `You have practised on ${d} different days.`),
  },
  play: {
    start: 'Start typing', pause: 'Pause', resume: 'Resume', restart: 'Start again', exit: 'Leave',
    paused: 'Paused. Choose Resume when you are ready.',
    field: 'Typing area', fieldHelp: 'Type the text shown. Press Escape to pause, or Tab to reach the buttons.',
    paste: 'Pasting is turned off here so that your practice counts. Type the letters instead.',
    composing: 'Finish the character you are composing, and it will be checked.',
    wrong: (typed: string, want: string, how: string) => `That was ${typed}. Look for ${want}${how}.`,
    next: 'Next key', of: (a: number, b: number) => `${a} of ${b}`, progress: 'Progress through this exercise',
    clock: 'Time', live: 'Gross WPM', newKeys: 'New keys', shift: (side: string) => `hold ${side} Shift`,
    prompt: (n: number, total: number, text: string) => `Line ${n} of ${total}: ${text}`,
    keyboardNote: 'This picture shows where the keys are. It cannot see which fingers you use.',
    pauseHint: 'Escape pauses. Tab moves to the buttons.',
  },
  results: {
    done: 'Finished', passed: 'You passed', almost: 'Good practice',
    accuracy: 'Accuracy', time: 'Time', gross: 'Gross WPM', net: 'Net WPM', points: 'Points earned', speed: 'Show time and speed',
    formula: '10 points for each correct character, plus 50 for finishing, up to 1,050. Mistakes never take points away.',
    wpm: 'Gross counts everything you typed. Net takes mistakes away. A word is five characters.',
    unlocked: (t: string) => `${t} is open.`, retry: 'Try again', next: 'Next lesson', map: 'Back to the journey', more: 'Keep growing', again: 'New trail', other: 'Choose different keys', trail: 'Choose another trail',
    perfect: 'Every key was right first time. Try the next lesson when you are ready.',
    good: (k: string) => `Steady work. The key to watch is ${k}. Say its name as you press it.`,
    goodPlain: 'Steady work. Keep that same pace.',
    slow: (k: string) => `Slow down a little and give ${k} an extra moment. Accuracy comes first.`,
    review: (t: string) => `This one is tough. “${t}” is good practice for it. Everything you have done is kept.`,
    needed: 'Passing this check needs 90%. You can try again as often as you like, or open the next stage from the journey.',
    outfit: (n: string) => `New for Bit: ${n}. You can put it on in Settings.`,
  },
  garden: {
    title: 'Practice garden', lead: 'Choose some keys. Each time you type one, its plant grows. Nothing here is timed.',
    pick: 'Keys to plant', learned: 'Keys I have learned', openAll: 'All keys in my open stages', clear: 'Clear', start: 'Start planting',
    none: 'Choose at least one key.', chosen: (n: number) => `${n} ${n === 1 ? 'key' : 'keys'} chosen`,
    bloom: (n: number) => `${n} ${n === 1 ? 'plant' : 'plants'} in bloom`,
  },
  adventure: {
    title: 'Word adventure', lead: 'Each word you type carries Bit to the next stone. There is no clock and no way to lose.',
    pond: 'The lily pond', hill: 'The treehouse', sea: 'The lighthouse', words: (n: number) => `${n} words`, go: 'Set off',
    few: 'There are not enough words yet for the keys you have learned. Finish the home row lessons, or use home row words now.',
    useHome: 'Use home row words', toLesson: 'Go to my next lesson', at: (a: number, b: number) => `Bit is on stone ${a} of ${b}`, words2: 'Words use the keys from lessons you have finished.', homeNow: 'Using home row words.',
  },
  progress: {
    title: 'Your progress', points: 'Lifetime points', lessons: 'Lessons finished', checks: 'Checks passed', days: 'Days practised',
    mastery: 'Stage checks', bests: 'Best results', history: 'Practice history', noBest: 'Finish a lesson and your best results appear here.',
    noHistory: 'Nothing here yet. Finish an exercise and it will be listed.', keeps: 'The latest 200 results are kept. This shows the newest 20.',
    notPassed: 'Not passed yet', skipped: 'Opened next stage early', lesson: 'Exercise', mode: 'Mode', date: 'Date', best: 'Best accuracy', bestNet: 'Best net WPM',
    modes: { journey: 'Journey', garden: 'Garden', adventure: 'Adventure' },
    note: 'Points reward practice. Checks show accuracy. They are counted separately.',
  },
  settings: {
    title: 'Settings', forWho: (n: string) => `These are saved for ${n}.`,
    looks: 'Looks', text: 'Text size', sizes: ['Normal', 'Large', 'Largest'], contrast: 'High contrast', motion: 'Movement', motions: { system: 'Same as my device', reduced: 'Less movement', full: 'Full movement' },
    typing: 'Typing', keyboard: 'Show the keyboard guide', fingers: 'Show finger suggestions', untimed: 'Untimed mode', untimedHelp: 'Hides the clock and speed while you type. Lessons never have a time limit either way.',
    sound: 'Sound', soundOn: 'Play sounds', volume: 'Volume', testSound: 'Test sound',
    outfit: 'Outfit for Bit', outfitHelp: 'Outfits come from points. They are just for fun.', needs: (n: number) => `at ${n.toLocaleString('en')} points`,
    data: 'Saved data', dataHelp: 'Progress lives only in this browser. Save a copy if you want to keep it or move it.',
    exportOne: 'Save a copy of this profile', exportAll: 'Save a copy of all profiles', copyText: 'Copy as text', copied: 'Copied. Paste it into a file and keep it safe.', copyFail: 'The browser blocked copying. Select the text below and copy it yourself.', exportText: 'Your saved data',
    importT: 'Bring in a saved copy', importHelp: 'Choose a file saved from this game.', importPaste: 'Or paste the saved text', importRead: 'Check the text',
    importFound: (names: string) => `This copy has: ${names}.`, importClash: (names: string) => `Already on this device: ${names}.`,
    importReplace: 'Replace the ones here', importKeep: 'Keep both', importAdd: 'Add them', imported: (n: number) => `${n} ${n === 1 ? 'profile' : 'profiles'} added.`,
    importLimit: 'That would make more than 50 profiles. Delete some first.',
    replaceTitle: 'Replace profiles on this device?', replaceBody: (names: string) => `The saved copy will take the place of ${names}. What is here now will be lost.`, replaceYes: 'Replace',
    persist: 'Ask the browser to keep my data', persistYes: 'The browser agreed not to clear this data to save space.', persistNo: 'The browser did not agree. Save a copy now and then.',
    resetOne: 'Reset my progress', resetTitle: (n: string) => `Reset progress for ${n}?`, resetBody: 'Lessons, points and history go back to the beginning. Your nickname and settings stay. It cannot be undone.', resetYes: 'Reset progress', resetNo: 'Keep my progress',
    wipe: 'Delete everything', wipeTitle: 'Delete every profile?', wipeBody: 'All profiles, progress and settings for this game on this device will be erased. It cannot be undone.', wipeYes: 'Delete everything', wipeNo: 'Keep everything',
    about: 'About', offline: { unsupported: 'Offline play is not available on this page.', preparing: 'Getting ready for offline play. Stay connected for a moment.', ready: 'Ready to play offline.', failed: 'Offline play could not be set up. The game still works while you are connected. Reload to try again.' },
    license: 'BIT Typing Game is free and open source, under the MIT License.', notices: 'License and credits',
    preview: 'This is a preview page. Progress is kept in this browser only, and offline play needs the full version.',
  },
  storage: {
    temporary: 'This browser is not letting the game save. You can play, but progress will be gone when you close this page.',
    failed: 'Your latest progress is not saved yet. Keep this page open and try again.', retry: 'Save again', saved: 'Saved.',
  },
  update: { ready: 'A new version is ready.', apply: 'Update now' },
  missing: { title: 'That page is not here', body: 'The link may be old.' },
  loading: 'Opening your garden…',
};

/** Reads a prompt for screen readers: spelled out when it is not real words. */
export const sayPrompt = (text: string, spell: boolean): string =>
  spell ? [...text].map(charName).join(', ') : text;
