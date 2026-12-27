/** The US English QWERTY layout, with conventional finger suggestions. */
export type Finger =
  | 'left-pinky' | 'left-ring' | 'left-middle' | 'left-index'
  | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky' | 'thumb';

export interface Key { base: string; shifted: string; finger: Finger; row: number }

const L: Finger[] = ['left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-index'];
const R: Finger[] = ['right-index', 'right-index', 'right-middle', 'right-ring', 'right-pinky'];

const row = (r: number, base: string, shifted: string, fingers: Finger[]): Key[] =>
  [...base].map((b, i) => ({
    base: b, shifted: shifted[i] as string, finger: fingers[i] ?? 'right-pinky', row: r,
  }));

export const ROWS: Key[][] = [
  row(0, '`1234567890-=', '~!@#$%^&*()_+', ['left-pinky', ...L, ...R]),
  row(1, 'qwertyuiop[]\\', 'QWERTYUIOP{}|', [...L, ...R]),
  row(2, "asdfghjkl;'", 'ASDFGHJKL:"', [...L, ...R]),
  row(3, 'zxcvbnm,./', 'ZXCVBNM<>?', [...L, ...R]),
  [{ base: ' ', shifted: ' ', finger: 'thumb', row: 4 }],
];

const lookup = new Map<string, { key: Key; shift: boolean }>();
for (const key of ROWS.flat()) {
  lookup.set(key.shifted, { key, shift: true });
  lookup.set(key.base, { key, shift: false });
}

export const findKey = (char: string) => lookup.get(char);

/** Shift is held by the hand that is not pressing the key. */
export const shiftSide = (key: Key): 'left' | 'right' =>
  key.finger.startsWith('left') ? 'right' : 'left';
