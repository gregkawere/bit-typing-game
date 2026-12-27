import { describe, expect, it } from 'vitest';
import { LESSONS } from '../../src/content/curriculum';
import { applyAttempt, cleanNickname, isStageUnlocked, learnedKeys, newRecord, nextLesson, openedByOverride, overrideTo, reviewSuggestion } from '../../src/domain/progress';
import { wearable } from '../../src/domain/rewards';
import type { Attempt, Lesson } from '../../src/domain/types';

const at = '2026-12-27T08:00:00.000Z';
const fresh = () => newRecord('a', 'Robin', at);
const attempt = (lessonId: string, correct: number, errors: number, more: Partial<Attempt> = {}): Attempt => ({
  lessonId, curriculumVersion: 1, mode: 'journey', correct, errors, activeSeconds: 60, completedAt: at, completed: true, override: false, ...more,
});

describe('progress', () => {
  it('starts with only stage 0 open', () => {
    const p = fresh().progress;
    expect([0, 1, 2].map((s) => isStageUnlocked(s, p))).toEqual([true, false, false]);
    expect(nextLesson(p)?.id).toBe('s0-find');
  });
  it('opens the next stage at 90%, whatever the speed', () => {
    const out = applyAttempt(fresh(), attempt('s0-check', 18, 2, { activeSeconds: 9000 }));
    expect(out).toMatchObject({ passed: true, newlyUnlocked: 1, earned: 230 });
    expect(isStageUnlocked(1, out.record.progress)).toBe(true);
  });
  it('does not open it below 90%, or for an unfinished try', () => {
    expect(isStageUnlocked(1, applyAttempt(fresh(), attempt('s0-check', 17, 3)).record.progress)).toBe(false);
    const quit = applyAttempt(fresh(), attempt('s0-check', 18, 0, { completed: false }));
    expect(quit).toMatchObject({ passed: false, earned: 0 });
    expect(quit.record.progress.completed).toEqual({});
  });
  it('never takes mastery away after a worse retry', () => {
    const one = applyAttempt(fresh(), attempt('s0-check', 20, 0)).record;
    const two = applyAttempt(one, attempt('s0-check', 10, 10));
    expect(two.record.progress.mastery['s0-check']?.accuracy).toBe(100);
    expect(two.newlyUnlocked).toBeNull();
    expect(two.record.progress.bests['s0-check@1']?.accuracy).toBe(100);
  });
  it('marks stages opened early, and clears the mark after a pass', () => {
    const r = fresh();
    r.progress = overrideTo(3, r.progress);
    expect(isStageUnlocked(3, r.progress)).toBe(true);
    expect(isStageUnlocked(4, r.progress)).toBe(false);
    expect(openedByOverride(3, r.progress)).toBe(true);
    const later = applyAttempt(r, attempt('s2-check', 50, 0)).record.progress;
    expect(openedByOverride(3, later)).toBe(false);
  });
  it('keeps bests apart by curriculum version, and sets none for generated modes', () => {
    let r = applyAttempt(fresh(), attempt('s0-find', 12, 0)).record;
    r = applyAttempt(r, attempt('s0-find', 6, 6, { curriculumVersion: 2 })).record;
    r = applyAttempt(r, attempt('garden', 40, 0, { mode: 'garden' })).record;
    expect(Object.keys(r.progress.bests).sort()).toEqual(['s0-find@1', 's0-find@2']);
    expect(r.progress.lifetimePoints).toBe(170 + 110 + 450);
  });
  it('keeps the newest 200 attempts', () => {
    let r = fresh();
    for (let i = 0; i < 205; i++) r = applyAttempt(r, attempt('s0-find', i, 0)).record;
    expect(r.attempts).toHaveLength(200);
    expect(r.attempts[0]?.correct).toBe(5);
  });
  it('suggests an earlier lesson after two hard tries, without locking anything', () => {
    const lesson = LESSONS.find((l) => l.id === 's0-swap') as Lesson;
    let r = applyAttempt(fresh(), attempt('s0-swap', 10, 10)).record;
    expect(reviewSuggestion(r, lesson)).toBeNull();
    r = applyAttempt(r, attempt('s0-swap', 10, 10)).record;
    expect(reviewSuggestion(r, lesson)?.id).toBe('s0-find');
  });
  it('can be finished from start to end', () => {
    let r = fresh();
    for (let i = 0; i < LESSONS.length; i++) {
      const next = nextLesson(r.progress) as Lesson;
      expect(next.id).toBe(LESSONS[i]?.id);
      r = applyAttempt(r, attempt(next.id, next.prompts.join('').length, 0)).record;
    }
    expect(nextLesson(r.progress)).toBeNull();
    expect(new Set(learnedKeys(r.progress)).size).toBe(new Set(LESSONS.map((l) => l.newKeys).join('')).size);
  });
  it('cleans nicknames and checks outfit points', () => {
    expect(cleanNickname('  Sun\u0000ny   Fox  ')).toBe('Sun ny Fox');
    expect(cleanNickname('x'.repeat(50))).toHaveLength(20);
    expect(wearable('leaf', 499)).toBe('none');
    expect(wearable('leaf', 500)).toBe('leaf');
  });
});
