/** Builds prompts for the two playful modes from keys the learner knows. */
import { WORDS } from '../content/words';
import { seeded, shuffle } from './random';

/** Groups of five keys. Each chosen key appears about equally often. */
export function gardenPrompts(keys: readonly string[], seed: number, groups = 8): string[] {
  const pool = [...new Set(keys)];
  if (pool.length === 0) throw new Error('Choose at least one key.');
  const rnd = seeded(seed);
  const need = groups * 5;
  const sequence: string[] = [];
  while (sequence.length < need) sequence.push(...shuffle(pool, rnd));
  return Array.from({ length: groups }, (_, g) => sequence.slice(g * 5, g * 5 + 5).join(''));
}

export function eligibleWords(keys: readonly string[]): string[] {
  const known = new Set(keys);
  return WORDS.filter((w) => [...w].every((c) => known.has(c)));
}

/** Different words for one trail, shorter ones first. */
export function adventureWords(keys: readonly string[], seed: number, count: number): string[] {
  const picked = shuffle(eligibleWords(keys), seeded(seed)).slice(0, count);
  return picked.sort((a, b) => a.length - b.length);
}

export const MIN_ADVENTURE_WORDS = 6;
