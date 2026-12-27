/** Product metrics and points, exactly as defined in SPECIFICATION.md section 7. */

/** Proposed tuning. These are not validated standards. */
export const TUNING = {
  pointsPerCorrect: 10,
  completionBonus: 50,
  pointsCap: 1050,
  masteryAccuracy: 90,
  /** Attempts kept for each profile. Older ones are dropped. */
  attemptHistory: 200,
} as const;

/** Percent, or null when nothing has been typed. */
export function accuracy(correct: number, errors: number): number | null {
  const attempts = correct + errors;
  return attempts === 0 ? null : (100 * correct) / attempts;
}

export function grossWpm(correct: number, errors: number, seconds: number): number | null {
  return seconds > 0 ? (correct + errors) / 5 / (seconds / 60) : null;
}

export function netWpm(correct: number, errors: number, seconds: number): number | null {
  return seconds > 0 ? Math.max(0, (correct - errors) / 5 / (seconds / 60)) : null;
}

/** Points for a finished exercise. Unfinished ones earn nothing. */
export function points(correct: number, completed: boolean): number {
  if (!completed) return 0;
  return Math.min(TUNING.pointsCap, correct * TUNING.pointsPerCorrect + TUNING.completionBonus);
}

/** Compares the exact value, so 89.96% shown as 90% never passes. */
export function passesMastery(correct: number, errors: number, completed: boolean): boolean {
  const a = accuracy(correct, errors);
  return completed && a !== null && a >= TUNING.masteryAccuracy;
}

/** Rounds down to one decimal, so a near miss is never displayed as a pass. */
export function formatAccuracy(value: number | null): string {
  if (value === null) return '—';
  const floored = Math.floor(value * 10 + 1e-9) / 10;
  return `${Number.isInteger(floored) ? floored : floored.toFixed(1)}%`;
}
