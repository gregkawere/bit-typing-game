/** Export and import. Imported files are untrusted: every field is checked and copied. */
import { lessonById } from '../content/curriculum';
import { NICKNAME_MAX, cleanNickname, defaultSettings } from '../domain/progress';
import { OUTFITS } from '../domain/rewards';
import { TUNING } from '../domain/scoring';
import type { Attempt, Best, LearnerRecord, Mode, Progress, Settings } from '../domain/types';

export const EXPORT_FORMAT = 'bit-typing-export';
export const EXPORT_VERSION = 1;
export const MAX_IMPORT_BYTES = 2_000_000;
export const MAX_PROFILES = 50;

type Json = Record<string, unknown>;
export type Migration = (file: Json) => Json;
/** Key n turns a version n file into version n + 1. Empty until version 2 exists. */
export const MIGRATIONS: Record<number, Migration> = {};

export class ImportError extends Error {}

export function exportText(records: LearnerRecord[], now: string): string {
  return JSON.stringify({ format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: now, learners: records }, null, 2);
}

const bad = (what: string): never => {
  throw new ImportError(`This file has a problem: ${what}. Nothing was changed.`);
};
const obj = (v: unknown, what: string): Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Json) : bad(`${what} is missing or damaged`);
const arr = (v: unknown, what: string, max: number): unknown[] =>
  Array.isArray(v) && v.length <= max ? v : bad(`${what} is missing, damaged or too long`);
const num = (v: unknown, what: string, min: number, max: number): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : bad(`${what} is not a sensible number`);
const int = (v: unknown, what: string, max: number): number => {
  const n = num(v, what, 0, max);
  return Number.isInteger(n) ? n : bad(`${what} is not a whole number`);
};
const bool = (v: unknown, what: string): boolean => (typeof v === 'boolean' ? v : bad(`${what} is not on or off`));
const date = (v: unknown, what: string): string =>
  typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : bad(`${what} is not a date`);
const oneOf = <T>(v: unknown, options: readonly T[], what: string): T =>
  options.includes(v as T) ? (v as T) : bad(`${what} is not recognised`);

function settings(v: unknown): Settings {
  const s = obj(v, 'the settings');
  const d = defaultSettings();
  return {
    sound: bool(s.sound ?? d.sound, 'sound'),
    volume: num(s.volume ?? d.volume, 'volume', 0, 1),
    motion: oneOf(s.motion ?? d.motion, ['system', 'reduced', 'full'] as const, 'motion'),
    highContrast: bool(s.highContrast ?? d.highContrast, 'high contrast'),
    textSize: oneOf(s.textSize ?? d.textSize, [1, 1.25, 1.5] as const, 'text size'),
    showKeyboard: bool(s.showKeyboard ?? d.showKeyboard, 'the keyboard guide'),
    showFingers: bool(s.showFingers ?? d.showFingers, 'the finger guide'),
    untimed: bool(s.untimed ?? d.untimed, 'untimed mode'),
    outfit: oneOf(s.outfit ?? d.outfit, OUTFITS.map((o) => o.id), 'the outfit'),
  };
}

function attempt(v: unknown): Attempt {
  const a = obj(v, 'a practice result');
  const mode = oneOf<Mode>(a.mode as Mode, ['journey', 'garden', 'adventure'], 'a practice mode');
  const lessonId = typeof a.lessonId === 'string' && /^[a-z0-9-]{1,40}$/.test(a.lessonId) ? a.lessonId : bad('a lesson name');
  return {
    lessonId, mode,
    curriculumVersion: int(a.curriculumVersion, 'a lesson version', 10_000),
    correct: int(a.correct, 'a correct count', 100_000),
    errors: int(a.errors, 'a mistake count', 100_000),
    activeSeconds: num(a.activeSeconds, 'a time', 0, 1_000_000),
    completedAt: date(a.completedAt, 'a practice date'),
    completed: bool(a.completed, 'a finished mark'),
    override: bool(a.override, 'an opened-early mark'),
  };
}

const entries = (v: unknown, what: string): [string, unknown][] => {
  const list = Object.entries(obj(v, what));
  return list.length <= 2000 ? list : bad(`${what} is too long`);
};

function progress(v: unknown): Progress {
  const p = obj(v, 'the progress');
  const out: Progress = {
    mastery: {}, overrides: [], completed: {}, bests: {},
    lifetimePoints: int(p.lifetimePoints, 'the points', 1e12),
  };
  // Lessons this version does not know are left out instead of failing the file.
  for (const [id, m] of entries(p.mastery, 'mastery')) {
    const o = obj(m, 'a mastery result');
    const clean = { accuracy: num(o.accuracy, 'a mastery score', TUNING.masteryAccuracy, 100), at: date(o.at, 'a mastery date') };
    if (lessonById(id)?.kind === 'mastery') out.mastery[id] = clean;
  }
  for (const id of arr(p.overrides, 'the opened stages', 200)) {
    if (typeof id === 'string' && lessonById(id)?.kind === 'mastery' && !(id in out.mastery)) out.overrides.push(id);
  }
  for (const [id, at] of entries(p.completed, 'the finished lessons')) {
    const when = date(at, 'a lesson date');
    if (lessonById(id)) out.completed[id] = when;
  }
  for (const [key, b] of entries(p.bests, 'the best results')) {
    const o = obj(b, 'a best result');
    const clean: Best = {
      accuracy: num(o.accuracy, 'a best score', 0, 100), accuracyAt: date(o.accuracyAt, 'a best date'),
      netWpm: o.netWpm === null ? null : num(o.netWpm, 'a best speed', 0, 10_000),
      netWpmAt: o.netWpmAt === null ? null : date(o.netWpmAt, 'a best date'),
    };
    const [id, version] = key.split('@');
    if (id && lessonById(id) && /^\d{1,5}$/.test(version ?? '')) out.bests[`${id}@${version}`] = clean;
  }
  return out;
}

export function parseImport(text: string, migrations = MIGRATIONS, target = EXPORT_VERSION): LearnerRecord[] {
  if (new Blob([text]).size > MAX_IMPORT_BYTES) bad('it is larger than 2 MB');
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { bad('it is not a BIT Typing Game export'); }
  let file = obj(raw, 'the file');
  if (file.format !== EXPORT_FORMAT) bad('it is not a BIT Typing Game export');
  let version = int(file.version, 'the file version', 10_000);
  if (version > target) bad('it comes from a newer version of the game, so update the game first');
  while (version < target) {
    const step = migrations[version];
    if (!step) return bad(`version ${version} files are no longer supported`);
    file = obj(step(file), 'the file');
    version += 1;
  }
  const seen = new Set<string>();
  const learners = arr(file.learners, 'the list of profiles', MAX_PROFILES).map((v): LearnerRecord => {
    const r = obj(v, 'a profile');
    const p = obj(r.profile, 'a profile');
    const id = typeof p.id === 'string' && /^[A-Za-z0-9-]{1,64}$/.test(p.id) ? p.id : bad('a profile id');
    if (seen.has(id)) bad('the same profile appears twice');
    seen.add(id);
    const nickname = typeof p.nickname === 'string' && p.nickname.length <= NICKNAME_MAX * 4 ? cleanNickname(p.nickname) : '';
    if (!nickname) bad('a nickname');
    return {
      profile: { id, nickname, settings: settings(p.settings), createdAt: date(p.createdAt, 'a profile date') },
      progress: progress(r.progress),
      attempts: arr(r.attempts, 'the practice history', TUNING.attemptHistory).map(attempt),
    };
  });
  if (learners.length === 0) bad('it has no profiles in it');
  return learners;
}
