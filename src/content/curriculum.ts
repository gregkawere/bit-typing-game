/**
 * The curriculum: plain data, versioned. All prompts are original to this
 * project. Raise CURRICULUM_VERSION when any prompt changes, so old bests are
 * never compared with new text. See docs/CONTENT_REVIEW.md.
 */
import type { Lesson, LessonKind, Stage } from '../domain/types';

export const CURRICULUM_VERSION = 1;

export const STAGES: Stage[] = [
  { id: 0, title: 'Getting started', summary: 'Find F and J, and settle in.', intro: [
    'Sit so that you are comfortable, with loose shoulders and your feet supported.',
    'Most keyboards have small bumps on F and J. Rest your pointing fingers there. The other fingers can rest on the keys beside them.',
    'The finger guide is a suggestion. If another way suits your hands better, use it. Take breaks, and stop if anything hurts.',
  ] },
  { id: 1, title: 'Home row', summary: 'The middle row, two keys at a time.', intro: [
    'The home row is where your fingers rest and come back to. You will meet its keys in pairs, one for each hand.',
  ] },
  { id: 2, title: 'Words and space', summary: 'Your first real words.', intro: [
    'Press the space bar with whichever thumb feels easier. A small mark shows where each space goes.',
  ] },
  { id: 3, title: 'Upper row', summary: 'Reach up for ten new letters.', intro: [
    'Reach up from the home row, press the key, then let your finger come back.',
  ] },
  { id: 4, title: 'Lower row', summary: 'Curl down for the last letters.', intro: [
    'Curl a finger down for each new key. After this stage you will know every letter.',
  ] },
  { id: 5, title: 'Capitals and sentences', summary: 'Shift, punctuation and full sentences.', intro: [
    'Hold Shift with one hand and press the letter with the other. If holding two keys is hard, your computer has a Sticky Keys setting that lets you press them one after the other.',
  ] },
  { id: 6, title: 'Numbers and symbols', summary: 'The top row, a few keys at a time.', intro: [
    'The number row is a long reach, so go slowly. Looking down is fine while you learn it.',
  ] },
  { id: 7, title: 'Fluency', summary: 'Longer passages and everyday writing.', intro: [
    'You know the whole keyboard now. These longer pieces help it feel natural. Aim for steady, and speed can follow.',
  ] },
];

interface Draft {
  id: string; kind: LessonKind; title: string; instructions: string; skills: string[];
  newKeys?: string; prompts: string[];
}

const DRAFTS: Draft[][] = [
  // 0. Getting started
  [
    { id: 's0-find', kind: 'guided', title: 'Find F and J', newKeys: 'fj', skills: ['home position'],
      instructions: 'Feel for the bumps. Press F with your left pointing finger and J with your right.',
      prompts: ['fff', 'jjj', 'fjf', 'jfj'] },
    { id: 's0-swap', kind: 'mixed', title: 'Swap hands', skills: ['home position', 'alternating hands'],
      instructions: 'Go back and forth between your hands. There is no hurry.',
      prompts: ['fjfj', 'ffjj', 'jjff', 'jfjf'] },
    { id: 's0-check', kind: 'mastery', title: 'Getting started check', skills: ['home position'],
      instructions: 'A short check with F and J. Take all the time you like.',
      prompts: ['fjjf', 'jffj', 'ffjf', 'jjfj', 'fjfj'] },
  ],
  // 1. Home row
  [
    { id: 's1-fj', kind: 'guided', title: 'F and J', skills: ['home row'],
      instructions: 'Warm up with the two keys you know.',
      prompts: ['fjfj', 'jjff', 'fjjf', 'jffj'] },
    { id: 's1-dk', kind: 'guided', title: 'D and K', newKeys: 'dk', skills: ['home row', 'middle fingers'],
      instructions: 'Your middle fingers press D and K.',
      prompts: ['ddd', 'kkk', 'dkdk', 'fdjk', 'kjdf', 'dfkj'] },
    { id: 's1-sl', kind: 'guided', title: 'S and L', newKeys: 'sl', skills: ['home row', 'ring fingers'],
      instructions: 'Your ring fingers press S and L.',
      prompts: ['sss', 'lll', 'slsl', 'sdfl', 'lkjs', 'fsjl', 'dlks'] },
    { id: 's1-a', kind: 'guided', title: 'A and semicolon', newKeys: 'a;', skills: ['home row', 'little fingers'],
      instructions: 'Your little fingers press A and the semicolon.',
      prompts: ['aaa', ';;;', 'a;a;', 'asdf', ';lkj', 'dad', 'ask;', 'lass'] },
    { id: 's1-gh', kind: 'guided', title: 'G and H', newKeys: 'gh', skills: ['home row', 'reaching in'],
      instructions: 'Your pointing fingers reach in to G and H, then go back to F and J.',
      prompts: ['fgf', 'jhj', 'ghgh', 'gag', 'hash', 'glad', 'half', 'gash'] },
    { id: 's1-mix', kind: 'mixed', title: 'Home row mix', skills: ['home row'],
      instructions: 'All the home row keys together, with a few small words.',
      prompts: ['asdfg', 'hjkl;', 'salad', 'flask', 'dash;', 'shall', 'glass', 'fjdks'] },
    { id: 's1-check', kind: 'mastery', title: 'Home row check', skills: ['home row'],
      instructions: 'Show what you know. Careful beats quick here.',
      prompts: ['fjdk', 'sla;', 'ghfj', 'flash', 'gala;', 'dads', 'halls', 'asks', 'glad;', 'lkjh'] },
  ],
  // 2. Words and space
  [
    { id: 's2-space', kind: 'guided', title: 'The space bar', newKeys: ' ', skills: ['space', 'thumbs'],
      instructions: 'Tap the space bar with a thumb whenever you see the space mark.',
      prompts: ['f j f j', 'd k s l', 'a ; a ;', 'as ad ah', 'g h g h'] },
    { id: 's2-words', kind: 'guided', title: 'Short words', skills: ['home row words', 'space'],
      instructions: 'Real words, all from the home row.',
      prompts: ['a dad', 'ask a lad', 'a glad lass', 'half a flask', 'add salad'] },
    { id: 's2-hands', kind: 'guided', title: 'Trade hands', skills: ['alternating hands', 'space'],
      instructions: 'These switch between left and right. Let one hand rest while the other works.',
      prompts: ['ah ha ah ha', 'a dash; a flash', 'half hall', 'flak flag', 'glad gala'] },
    { id: 's2-mix', kind: 'mixed', title: 'Word mix', skills: ['home row words', 'space'],
      instructions: 'Home row words with spaces, a little longer now.',
      prompts: ['dad had a salad', 'a lad asks dad', 'a flash; a dash', 'glass falls; alas'] },
    { id: 's2-check', kind: 'mastery', title: 'Words and space check', skills: ['home row words', 'space'],
      instructions: 'Read ahead a little, and keep it steady.',
      prompts: ['a lass had a flag', 'dad asks; a lad adds', 'half a glass falls', 'all shall ask dad'] },
  ],
  // 3. Upper row
  [
    { id: 's3-ru', kind: 'guided', title: 'R and U', newKeys: 'ru', skills: ['upper row', 'pointing fingers'],
      instructions: 'Reach up from F to R, and from J to U.',
      prompts: ['frf juj', 'rug fur', 'dull drag', 'a guard', 'rural rugs'] },
    { id: 's3-ei', kind: 'guided', title: 'E and I', newKeys: 'ei', skills: ['upper row', 'middle fingers'],
      instructions: 'Reach up from D to E, and from K to I.',
      prompts: ['ded kik', 'field lake', 'her sail', 'read files', 'a fresh idea'] },
    { id: 's3-wo', kind: 'guided', title: 'W and O', newKeys: 'wo', skills: ['upper row', 'ring fingers'],
      instructions: 'Reach up from S to W, and from L to O.',
      prompts: ['sws lol', 'wool wood', 'low road', 'follow hers', 'show her a flower'] },
    { id: 's3-qp', kind: 'guided', title: 'Q and P', newKeys: 'qp', skills: ['upper row', 'little fingers'],
      instructions: 'Reach up from A to Q, and from the semicolon to P.',
      prompts: ['aqa ;p;', 'pear pool', 'quill quake', 'squid ripple', 'a paper ship'] },
    { id: 's3-ty', kind: 'guided', title: 'T and Y', newKeys: 'ty', skills: ['upper row', 'reaching in'],
      instructions: 'Reach up and in, from F to T and from J to Y.',
      prompts: ['ftf jyj', 'tree year', 'try the path', 'they stay together', 'a pretty kite'] },
    { id: 's3-mix', kind: 'mixed', title: 'Two row mix', skills: ['home row', 'upper row'],
      instructions: 'Words from both rows.',
      prompts: ['the quiet otter sleeps', 'you write a story', 'paper kites fly high', 'we water the tulips'] },
    { id: 's3-check', kind: 'mastery', title: 'Upper row check', skills: ['home row', 'upper row'],
      instructions: 'Both rows, in short phrases.',
      prompts: ['her sister reads quietly', 'they skip to the park', 'fluffy sheep eat grass', 'we fly our red kite'] },
  ],
  // 4. Lower row
  [
    { id: 's4-vm', kind: 'guided', title: 'V and M', newKeys: 'vm', skills: ['lower row', 'pointing fingers'],
      instructions: 'Curl down from F to V, and from J to M.',
      prompts: ['fvf jmj', 'move them', 'some maps', 'my warm glove', 'visit the museum'] },
    { id: 's4-cc', kind: 'guided', title: 'C and comma', newKeys: 'c,', skills: ['lower row', 'middle fingers'],
      instructions: 'Curl down from D to C, and from K to the comma.',
      prompts: ['dcd k,k', 'cat, cup, cake', 'a clever crow', 'rice, carrots, milk', 'come, sit, chat'] },
    { id: 's4-xp', kind: 'guided', title: 'X and period', newKeys: 'x.', skills: ['lower row', 'ring fingers'],
      instructions: 'Curl down from S to X, and from L to the period.',
      prompts: ['sxs l.l', 'six foxes.', 'fix the taxi.', 'mix it well.', 'relax, take a rest.'] },
    { id: 's4-zs', kind: 'guided', title: 'Z and slash', newKeys: 'z/', skills: ['lower row', 'little fingers'],
      instructions: 'Curl down from A to Z, and from the semicolon to the slash.',
      prompts: ['aza ;/;', 'zoo zero size', 'his/hers', 'a fuzzy prize', 'lazy lizards doze.'] },
    { id: 's4-bn', kind: 'guided', title: 'B and N', newKeys: 'bn', skills: ['lower row', 'reaching in'],
      instructions: 'Reach down and in, from F to B and from J to N.',
      prompts: ['fbf jnj', 'bean nibble', 'a brown rabbit', 'nine bright balloons', 'begin again.'] },
    { id: 's4-mix', kind: 'mixed', title: 'Every letter', skills: ['all letters', 'simple punctuation'],
      instructions: 'Every letter, with commas and periods.',
      prompts: ['the moon is bright, the owl is awake.', 'zebras and oxen drink by the river.', 'bring a coat, a map, and quiet shoes.'] },
    { id: 's4-check', kind: 'mastery', title: 'Lower row check', skills: ['all letters', 'simple punctuation'],
      instructions: 'All three rows. You know every letter now.',
      prompts: ['we baked bread, then mixed the jam.', 'a quick lizard hid behind the vase.', 'come back soon, bring your drum.'] },
  ],
  // 5. Capitals and sentences
  [
    { id: 's5-left', kind: 'guided', title: 'Capitals with your left hand', newKeys: 'QWERTASDFGZXCVB', skills: ['Shift', 'capitals'],
      instructions: 'Hold the right Shift key and press a letter with your left hand.',
      prompts: ['A S D F G', 'Q W E R T', 'Z X C V B', 'Ben and Zara', 'Dear Aunt Rose'] },
    { id: 's5-right', kind: 'guided', title: 'Capitals with your right hand', newKeys: 'YUIOPHJKLNM', skills: ['Shift', 'capitals'],
      instructions: 'Hold the left Shift key and press a letter with your right hand.',
      prompts: ['H J K L', 'Y U I O P', 'N M', 'Priya and Omar', 'Hello, Lebo.'] },
    { id: 's5-sentences', kind: 'guided', title: 'Simple sentences', skills: ['Shift', 'sentences'],
      instructions: 'Start with a capital and finish with a period.',
      prompts: ['The kettle is warm.', 'We planted six seeds.', 'My cousin plays the drums.', 'Jun found a smooth blue stone.'] },
    { id: 's5-quest', kind: 'guided', title: 'Questions and apostrophes', newKeys: "'?!", skills: ['punctuation'],
      instructions: 'The apostrophe is beside the semicolon. The question mark is Shift and slash. The exclamation mark is Shift and 1.',
      prompts: ["it's we're don't", 'Who? What? When?', "What's in the box?", "Let's go outside!", "That's a great idea!"] },
    { id: 's5-speech', kind: 'guided', title: 'Speech and colons', newKeys: '":-', skills: ['punctuation'],
      instructions: 'Quotation marks are Shift and apostrophe. A colon is Shift and semicolon. The hyphen is beside the zero.',
      prompts: ['"Yes" and "no"', 'Pack this: a hat, a snack.', 'a well-made treehouse', '"Good morning," said Mia.'] },
    { id: 's5-mix', kind: 'mixed', title: 'Sentence mix', skills: ['Shift', 'sentences', 'punctuation'],
      instructions: 'Full sentences with everything so far.',
      prompts: ["Where did the hedgehog go? It's under the leaves.", '"Look up," said Kofi. "The stars are out!"', 'We need three things: tape, string, and time.'] },
    { id: 's5-check', kind: 'mastery', title: 'Sentences check', skills: ['Shift', 'sentences', 'punctuation'],
      instructions: 'Read each sentence first if that helps.',
      prompts: ['Did you hear the rain last night?', "Nadia's half-finished puzzle is on the table.", '"I can help," said Victor. "Shall we start?"'] },
  ],
  // 6. Numbers and symbols
  [
    { id: 's6-123', kind: 'guided', title: '1, 2 and 3', newKeys: '123', skills: ['number row'],
      instructions: 'Reach up two rows with your left hand.',
      prompts: ['1 2 3', '12 21 13', '3 cats, 2 dogs', '1, 2, 3, go!'] },
    { id: 's6-456', kind: 'guided', title: '4, 5 and 6', newKeys: '456', skills: ['number row'],
      instructions: 'Press 4 and 5 with your left pointing finger, and 6 with your right.',
      prompts: ['4 5 6', '45 56 64', '6 eggs, 4 plates', 'Room 512, floor 4'] },
    { id: 's6-7890', kind: 'guided', title: '7, 8, 9 and 0', newKeys: '7890', skills: ['number row'],
      instructions: 'Reach up with your right hand.',
      prompts: ['7 8 9 0', '78 90 87', '10 days, 70 steps', 'Bus 98 at 7:08'] },
    { id: 's6-sym1', kind: 'guided', title: '@ # $ %', newKeys: '@#$%', skills: ['symbols', 'Shift'],
      instructions: 'These are Shift with 2, 3, 4 and 5.',
      prompts: ['@ # $ %', '#1 #2 #3', '$5 and $20', '50% off, 10% more', 'meet @ 4:30'] },
    { id: 's6-sym2', kind: 'guided', title: '& * ( ) + =', newKeys: '&*()+=', skills: ['symbols', 'Shift'],
      instructions: 'These are Shift with 7, 8, 9 and 0. Plus and equals share the key beside the hyphen.',
      prompts: ['& * ( )', '2 + 2 = 4', '3 * 3 = 9', 'salt & pepper', '(just in case)'] },
    { id: 's6-real', kind: 'guided', title: 'Dates and lists', skills: ['number row', 'practical strings'],
      instructions: 'The kind of numbers you type in everyday life.',
      prompts: ['14 March 2031', '2030-06-09', '9:45 to 10:15', '2 cups flour, 1/2 cup milk', 'Total: $36.50'] },
    { id: 's6-mix', kind: 'mixed', title: 'Number mix', skills: ['number row', 'symbols'],
      instructions: 'Numbers, symbols and words together.',
      prompts: ['Order #408: 6 pens & 2 pads', '(7 + 5) * 3 = 36', 'Save 15% on 9 July!'] },
    { id: 's6-check', kind: 'mastery', title: 'Numbers check', skills: ['number row', 'symbols'],
      instructions: 'Take the long reaches one at a time.',
      prompts: ['Train 27 leaves at 8:50.', '4 * 6 = 24, and 24 + 6 = 30', 'Ticket #913 (row 5) costs $18.', 'About 60% of 200 is 120.'] },
  ],
  // 7. Fluency
  [
    { id: 's7-garden', kind: 'guided', title: 'A small garden', skills: ['longer passages'],
      instructions: 'A short story. Let your eyes move a word or two ahead.',
      prompts: ['The garden began with a cracked teacup and one bean.', 'By June it had climbed the fence and waved at the neighbours.', 'By August there were enough beans for the whole street.'] },
    { id: 's7-letter', kind: 'guided', title: 'A friendly message', skills: ['practical text'],
      instructions: 'The kind of message you might really send.',
      prompts: ['Hi Sam,', 'Thanks for lending me your bike pump. It worked!', 'Can I drop it off on Saturday at 10:30?', 'See you soon, Alex'] },
    { id: 's7-howto', kind: 'guided', title: 'How to make a paper boat', skills: ['practical text'],
      instructions: 'Short steps, like the ones in a guide.',
      prompts: ['1. Fold the page in half, top to bottom.', '2. Fold both corners down to the middle.', '3. Turn up the edges, one on each side.', '4. Open it gently, and test it in the sink.'] },
    { id: 's7-tricky', kind: 'guided', title: 'Tricky keys', skills: ['less common keys'],
      instructions: 'Extra practice for keys that come up less often.',
      prompts: ['quiz, quartz, zigzag, jazz', 'Six extra boxes were packed by Max.', 'Pop the purple bubbles, please.', 'Every quiet zoo has a very lazy fox.'] },
    { id: 's7-mix', kind: 'mixed', title: 'Everyday mix', skills: ['longer passages', 'practical text'],
      instructions: 'A bit of everything. For a clock and live speed, turn off untimed mode in Settings.',
      prompts: ['The library opens at 9:00 and closes at 5:30.', '"Is this seat free?" asked the woman with the cello.', 'Reminder: bring $12, a water bottle, and a warm hat.'] },
    { id: 's7-check', kind: 'mastery', title: 'Fluency check', skills: ['longer passages'],
      instructions: 'The last check. Settle in and enjoy it.',
      prompts: ['When the lights went out, nobody in the flat was worried.', 'Grandpa found 8 candles, and Lindi told a story about a whale.', '"Again!" we shouted, long after the power came back.'] },
  ],
];

/** Fills in what follows from the order: prerequisites and allowed characters. */
function build(): Lesson[] {
  const known = new Set<string>();
  return DRAFTS.flatMap((drafts, stage) =>
    drafts.map((d): Lesson => {
      for (const c of d.newKeys ?? '') known.add(c);
      const before = DRAFTS[stage - 1]?.find((x) => x.kind === 'mastery');
      return {
        id: d.id, version: CURRICULUM_VERSION, stage, kind: d.kind, title: d.title,
        instructions: d.instructions, skills: d.skills, newKeys: d.newKeys ?? '',
        prerequisites: before ? [before.id] : [],
        allowedCharacters: [...known].join(''), prompts: d.prompts,
      };
    }),
  );
}

export const LESSONS: Lesson[] = build();
const byId = new Map(LESSONS.map((l) => [l.id, l]));
export const lessonById = (id: string): Lesson | undefined => byId.get(id);
