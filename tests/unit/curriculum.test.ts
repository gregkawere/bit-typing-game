import { describe, expect, it } from 'vitest';
import { LESSONS, STAGES } from '../../src/content/curriculum';
import { WORDS } from '../../src/content/words';
import { findKey } from '../../src/domain/keyboard';
import { adventureWords, eligibleWords, gardenPrompts } from '../../src/domain/practice';
import { stageLessons } from '../../src/domain/progress';

describe('curriculum', () => {
  it('has unique ids and prerequisites that come earlier', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    LESSONS.forEach((l, i) => l.prerequisites.forEach((p) => {
      const at = LESSONS.findIndex((x) => x.id === p);
      expect(at, `${l.id} needs ${p}`).toBeGreaterThanOrEqual(0);
      expect(at).toBeLessThan(i);
    }));
  });
  it('uses only keys taught by that point, all on the keyboard', () => {
    const taught = new Set<string>();
    for (const l of LESSONS) {
      for (const c of l.newKeys) {
        expect(taught.has(c), `${l.id} teaches ${c} again`).toBe(false);
        expect(findKey(c), c).toBeDefined();
        taught.add(c);
      }
      expect(new Set(l.allowedCharacters)).toEqual(taught);
      for (const c of l.prompts.join('')) expect(taught.has(c), `${l.id} uses "${c}" too early`).toBe(true);
    }
  });
  it('practises every new key in the lesson that teaches it', () => {
    for (const l of LESSONS) for (const c of l.newKeys) expect(l.prompts.join('').includes(c), `${l.id}: ${c}`).toBe(true);
  });
  it('has clean prompts: no blanks, doubled spaces or edge spaces', () => {
    for (const l of LESSONS) for (const p of l.prompts) expect(p, l.id).toMatch(/^(?! )(?!.* {2})[\x20-\x7e]+(?<! )$/);
  });
  it('keeps space out until stage 2', () => {
    for (const l of LESSONS.filter((x) => x.stage < 2)) expect(l.prompts.join('')).not.toContain(' ');
  });
  it('gives every stage an introduction, guided work, a review and one check at the end', () => {
    for (const s of STAGES) {
      const kinds = stageLessons(s.id).map((l) => l.kind);
      expect(s.intro.length).toBeGreaterThan(0);
      expect(kinds[0]).toBe('guided');
      expect(kinds.slice(-2)).toEqual(['mixed', 'mastery']);
      expect(kinds.filter((k) => k === 'mastery')).toHaveLength(1);
    }
  });
  it('has checks long enough that one slip does not fail them', () => {
    for (const l of LESSONS.filter((x) => x.kind === 'mastery')) expect(l.prompts.join('').length, l.id).toBeGreaterThanOrEqual(20);
  });
});

describe('generated practice', () => {
  it('has a word bank of unique lowercase words', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length);
    for (const w of WORDS) expect(w).toMatch(/^[a-z]{2,10}$/);
  });
  it('uses only the chosen keys, and all of them', () => {
    const text = gardenPrompts(['f', 'j', 'k'], 7).join('');
    expect(text).toHaveLength(40);
    expect(new Set(text)).toEqual(new Set(['f', 'j', 'k']));
    expect(gardenPrompts(['f', 'j'], 3)).toEqual(gardenPrompts(['f', 'j'], 3));
    expect(() => gardenPrompts([], 1)).toThrow();
  });
  it('has enough home row words for every trail, with no repeats', () => {
    const home = [...'asdfghjkl'];
    expect(eligibleWords(home).length).toBeGreaterThanOrEqual(10);
    expect(new Set(adventureWords(home, 5, 10)).size).toBe(10);
    expect(eligibleWords(['f', 'j'])).toEqual([]);
  });
});
