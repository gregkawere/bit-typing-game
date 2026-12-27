import { describe, expect, it } from 'vitest';
import { activeSeconds, commit, createExercise, expectedChar, pause, resume } from '../../src/domain/engine';
import type { Exercise } from '../../src/domain/engine';
import { accuracy, formatAccuracy, grossWpm, netWpm, passesMastery, points } from '../../src/domain/scoring';

const type = (x: Exercise, text: string, at = 0, step = 0) =>
  [...text].reduce((s, c, i) => commit(s, c, at + i * step), x);

describe('scoring', () => {
  it('matches the specification example: 10 correct, 2 errors, 60 seconds', () => {
    expect(accuracy(10, 2)).toBeCloseTo(83.33, 2);
    expect(grossWpm(10, 2, 60)).toBeCloseTo(2.4);
    expect(netWpm(10, 2, 60)).toBeCloseTo(1.6);
  });
  it('shows a dash, not 100%, when nothing was typed', () => {
    expect(accuracy(0, 0)).toBeNull();
    expect(formatAccuracy(null)).toBe('—');
  });
  it('has no speed without active time, and net speed never goes below zero', () => {
    expect(grossWpm(5, 0, 0)).toBeNull();
    expect(netWpm(5, 0, 0)).toBeNull();
    expect(netWpm(1, 9, 60)).toBe(0);
  });
  it('awards points without deductions, up to the cap, only when finished', () => {
    expect(points(10, true)).toBe(150);
    expect(points(100, true)).toBe(1050);
    expect(points(5000, true)).toBe(1050);
    expect(points(10, false)).toBe(0);
  });
  it('passes at exactly 90% and never rounds up to a pass', () => {
    expect(passesMastery(90, 10, true)).toBe(true);
    expect(passesMastery(8996, 1004, true)).toBe(false);
    expect(formatAccuracy(accuracy(8996, 1004))).toBe('89.9%');
    expect(passesMastery(90, 10, false)).toBe(false);
  });
});

describe('exercise engine', () => {
  it('advances on correct characters and finishes after the last prompt', () => {
    const x = type(createExercise(['fj', 'f']), 'fjf', 0, 500);
    expect(x).toMatchObject({ status: 'complete', correct: 3, errors: 0 });
    expect(activeSeconds(x, 99_999)).toBe(1);
  });
  it('counts a wrong character and stays in place', () => {
    let x = commit(createExercise(['fj']), 'k', 0);
    expect(x).toMatchObject({ errors: 1, correct: 0, charIndex: 0, mistake: { typed: 'k', expected: 'f' } });
    expect(expectedChar(x)).toBe('f');
    x = commit(x, 'f', 10);
    expect(x.mistake).toBeNull();
    expect(x.errorsByChar).toEqual({ f: 1 });
  });
  it('is case sensitive and counts spaces', () => {
    const x = type(createExercise(['A b']), 'aA b');
    expect(x).toMatchObject({ correct: 3, errors: 1, status: 'complete' });
  });
  it('starts the clock on the first character, even a wrong one', () => {
    const x = createExercise(['fj']);
    expect(activeSeconds(x, 5000)).toBe(0);
    expect(activeSeconds(commit(x, 'z', 5000), 7000)).toBe(2);
  });
  it('leaves pauses out of the time and ignores typing while paused', () => {
    let x = commit(createExercise(['fjf']), 'f', 1000);
    x = pause(x, 3000);
    expect(commit(x, 'j', 4000)).toBe(x);
    expect(activeSeconds(x, 60_000)).toBe(2);
    x = resume(x, 60_000);
    x = type(x, 'jf', 61_000);
    expect(activeSeconds(x, 99_000)).toBe(3);
  });
  it('keeps the clock stopped when paused before typing', () => {
    let x = pause(createExercise(['f']), 0);
    x = resume(x, 5000);
    expect(x.status).toBe('ready');
    expect(activeSeconds(x, 9000)).toBe(0);
  });
  it('ignores input after finishing, and refuses an empty exercise', () => {
    const x = type(createExercise(['f']), 'f');
    expect(commit(x, 'f', 1)).toBe(x);
    expect(() => createExercise(['', ''])).toThrow();
  });
  it('normalizes line endings', () => {
    expect(createExercise(['a\r\nb']).prompts).toEqual(['a\nb']);
  });
});
