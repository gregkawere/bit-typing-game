import { CURRICULUM_VERSION, LESSONS, STAGES, lessonById } from '../content/curriculum';
import type { Attempt, LearnerRecord, Lesson, Progress, Settings } from './types';
import { TUNING, accuracy, netWpm, passesMastery, points } from './scoring';

export const defaultSettings = (): Settings => ({
  sound: false, volume: 0.5, motion: 'system', highContrast: false, textSize: 1,
  showKeyboard: true, showFingers: true, untimed: true, outfit: 'none',
});

export const emptyProgress = (): Progress => ({
  mastery: {}, overrides: [], completed: {}, lifetimePoints: 0, bests: {},
});

export function newRecord(id: string, nickname: string, createdAt: string): LearnerRecord {
  return {
    profile: { id, nickname, settings: defaultSettings(), createdAt },
    progress: emptyProgress(),
    attempts: [],
  };
}

export const NICKNAME_MAX = 20;
export const cleanNickname = (raw: string): string =>
  // eslint-disable-next-line no-control-regex
  raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NICKNAME_MAX).trim();

export const isUnlocked = (lesson: Lesson, p: Progress): boolean =>
  lesson.prerequisites.every((id) => id in p.mastery || p.overrides.includes(id));

export const stageLessons = (stage: number): Lesson[] => LESSONS.filter((l) => l.stage === stage);
export const masteryLesson = (stage: number): Lesson =>
  stageLessons(stage).find((l) => l.kind === 'mastery') as Lesson;

export const isStageUnlocked = (stage: number, p: Progress): boolean =>
  isUnlocked(masteryLesson(stage), p);

/** True when an earlier stage was moved past instead of passed. */
export const openedByOverride = (stage: number, p: Progress): boolean =>
  masteryLesson(stage).prerequisites.some((id) => !(id in p.mastery) && p.overrides.includes(id));

/** Stages open in order, so skipping one also skips any locked ones before it. */
export function overrideTo(stage: number, p: Progress): Progress {
  const overrides = new Set(p.overrides);
  for (let s = 0; s < stage; s++) {
    const id = masteryLesson(s).id;
    if (!(id in p.mastery)) overrides.add(id);
  }
  return { ...p, overrides: [...overrides] };
}

/** The first open lesson not yet completed, preferring the furthest open stage. */
export function nextLesson(p: Progress): Lesson | null {
  const open = STAGES.filter((s) => isStageUnlocked(s.id, p)).map((s) => s.id);
  const pending = (stage: number) =>
    stageLessons(stage).find((l) => (l.kind === 'mastery' ? !(l.id in p.mastery) : !(l.id in p.completed)));
  for (const stage of open.reverse()) {
    const lesson = pending(stage);
    if (lesson) return lesson;
  }
  return null;
}

/** Characters taught by lessons this learner has completed. */
export function learnedKeys(p: Progress): string[] {
  const keys = new Set<string>();
  for (const l of LESSONS) if (l.id in p.completed) for (const c of l.newKeys) keys.add(c);
  return [...keys];
}

/** Characters taught in any open stage, for learners who want to pick ahead. */
export function openKeys(p: Progress): string[] {
  const keys = new Set<string>();
  for (const l of LESSONS) if (isUnlocked(l, p)) for (const c of l.newKeys) keys.add(c);
  return [...keys];
}

export const bestKey = (lessonId: string, version: number): string => `${lessonId}@${version}`;

export interface Outcome {
  record: LearnerRecord;
  earned: number;
  passed: boolean;
  newlyUnlocked: number | null;
}

/** Adds a finished attempt. Progress already made is never removed. */
export function applyAttempt(record: LearnerRecord, attempt: Attempt): Outcome {
  const attempts = [...record.attempts, attempt].slice(-TUNING.attemptHistory);
  if (!attempt.completed) {
    return { record: { ...record, attempts }, earned: 0, passed: false, newlyUnlocked: null };
  }
  const { correct, errors, activeSeconds, completedAt } = attempt;
  const earned = points(correct, true);
  const p: Progress = {
    ...record.progress,
    mastery: { ...record.progress.mastery },
    completed: { ...record.progress.completed },
    bests: { ...record.progress.bests },
    lifetimePoints: record.progress.lifetimePoints + earned,
  };
  const lesson = attempt.mode === 'journey' ? lessonById(attempt.lessonId) : undefined;
  let passed = false;
  let newlyUnlocked: number | null = null;

  // Garden and adventure prompts are different each time, so they set no bests.
  if (lesson) {
    p.completed[lesson.id] ??= completedAt;
    if (lesson.kind === 'mastery' && passesMastery(correct, errors, true)) {
      passed = true;
      if (!(lesson.id in p.mastery)) {
        const next = STAGES.find((s) => s.id === lesson.stage + 1);
        if (next && !isStageUnlocked(next.id, p)) newlyUnlocked = next.id;
        p.mastery[lesson.id] = { accuracy: accuracy(correct, errors) as number, at: completedAt };
        p.overrides = p.overrides.filter((id) => id !== lesson.id);
      }
    }
    const key = bestKey(lesson.id, attempt.curriculumVersion);
    const old = p.bests[key];
    const acc = accuracy(correct, errors) ?? 0;
    const wpm = netWpm(correct, errors, activeSeconds);
    const betterAcc = !old || acc > old.accuracy;
    const betterWpm = wpm !== null && (old?.netWpm == null || wpm > old.netWpm);
    p.bests[key] = {
      accuracy: betterAcc ? acc : old.accuracy,
      accuracyAt: betterAcc ? completedAt : old.accuracyAt,
      netWpm: betterWpm ? wpm : (old?.netWpm ?? null),
      netWpmAt: betterWpm ? completedAt : (old?.netWpmAt ?? null),
    };
  }
  return { record: { ...record, progress: p, attempts }, earned, passed, newlyUnlocked };
}

/** After two tries in a row under the mastery level, suggest an earlier lesson. */
export function reviewSuggestion(record: LearnerRecord, lesson: Lesson): Lesson | null {
  const tries = record.attempts.filter((a) => a.mode === 'journey' && a.lessonId === lesson.id && a.completed);
  const lastTwo = tries.slice(-2);
  const hard = lastTwo.length === 2 &&
    lastTwo.every((a) => (accuracy(a.correct, a.errors) ?? 100) < TUNING.masteryAccuracy);
  if (!hard) return null;
  const at = LESSONS.indexOf(lesson);
  return LESSONS[at - 1] ?? null;
}

/** Separate local calendar days with practice, for a gentle "come back tomorrow". */
export const practiceDays = (attempts: readonly Attempt[]): number =>
  new Set(attempts.map((a) => new Date(a.completedAt).toDateString())).size;

export { CURRICULUM_VERSION };
