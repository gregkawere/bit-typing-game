/**
 * The exercise engine. Pure functions only: the caller passes the time in
 * milliseconds, so the same inputs always give the same result.
 */
export type Status = 'ready' | 'active' | 'paused' | 'complete';

export interface Exercise {
  prompts: readonly string[];
  /** Which prompt, and which character in it, is expected next. */
  promptIndex: number;
  charIndex: number;
  correct: number;
  errors: number;
  status: Status;
  /** Active time from finished runs, in ms. */
  bankedMs: number;
  /** When the current run began, or null if the clock is stopped. */
  runningSince: number | null;
  /** The last wrong character, cleared by the next correct one. */
  mistake: { typed: string; expected: string } | null;
  /** Expected character to errors, for this exercise only. Never stored. */
  errorsByChar: Record<string, number>;
}

export function createExercise(prompts: readonly string[]): Exercise {
  const clean = prompts.map((p) => p.replace(/\r\n?/g, '\n')).filter((p) => p.length > 0);
  if (clean.length === 0) throw new Error('An exercise needs at least one prompt.');
  return {
    prompts: clean, promptIndex: 0, charIndex: 0, correct: 0, errors: 0, status: 'ready',
    bankedMs: 0, runningSince: null, mistake: null, errorsByChar: {},
  };
}

export const currentPrompt = (x: Exercise): string => x.prompts[x.promptIndex] ?? '';
export const expectedChar = (x: Exercise): string | null =>
  x.status === 'complete' ? null : (currentPrompt(x)[x.charIndex] ?? null);
export const totalCharacters = (x: Exercise): number =>
  x.prompts.reduce((n, p) => n + p.length, 0);

/** Commit one character. Ignored while paused or after completion. */
export function commit(x: Exercise, typed: string, now: number): Exercise {
  if (x.status === 'paused' || x.status === 'complete') return x;
  const expected = expectedChar(x);
  if (expected === null || typed.length === 0) return x;
  // The clock starts on the first committed character, right or wrong.
  const runningSince = x.runningSince ?? now;

  if (typed !== expected) {
    return {
      ...x, status: 'active', runningSince, errors: x.errors + 1, mistake: { typed, expected },
      errorsByChar: { ...x.errorsByChar, [expected]: (x.errorsByChar[expected] ?? 0) + 1 },
    };
  }

  let { promptIndex, charIndex } = x;
  charIndex += 1;
  if (charIndex >= currentPrompt(x).length) {
    promptIndex += 1;
    charIndex = 0;
  }
  const next: Exercise = {
    ...x, status: 'active', runningSince, promptIndex, charIndex, correct: x.correct + 1, mistake: null,
  };
  return promptIndex >= x.prompts.length ? { ...stopClock(next, now), status: 'complete' } : next;
}

function stopClock(x: Exercise, now: number): Exercise {
  if (x.runningSince === null) return x;
  return { ...x, bankedMs: x.bankedMs + Math.max(0, now - x.runningSince), runningSince: null };
}

export function pause(x: Exercise, now: number): Exercise {
  if (x.status === 'paused' || x.status === 'complete') return x;
  return { ...stopClock(x, now), status: 'paused' };
}

/** Before the first character, resuming returns to ready and the clock stays stopped. */
export function resume(x: Exercise, now: number): Exercise {
  if (x.status !== 'paused') return x;
  if (x.correct + x.errors === 0) return { ...x, status: 'ready' };
  return { ...x, status: 'active', runningSince: now };
}

export function activeSeconds(x: Exercise, now: number): number {
  const running = x.runningSince === null ? 0 : Math.max(0, now - x.runningSince);
  return (x.bankedMs + running) / 1000;
}
