/** Shared contracts. Change these together with docs/DECISIONS.md and the migrations. */
export type Mode = 'journey' | 'garden' | 'adventure';
export type LessonKind = 'guided' | 'mixed' | 'mastery';

export interface Lesson {
  id: string;
  version: number;
  stage: number;
  kind: LessonKind;
  title: string;
  instructions: string;
  skills: string[];
  /** Mastery lessons that must be passed, or skipped, before this opens. */
  prerequisites: string[];
  /** Characters this lesson teaches for the first time. */
  newKeys: string;
  /** Every character that its prompts may use. */
  allowedCharacters: string;
  prompts: string[];
}

export interface Stage {
  id: number;
  title: string;
  summary: string;
  intro: string[];
}

export interface Settings {
  sound: boolean;
  volume: number;
  motion: 'system' | 'reduced' | 'full';
  highContrast: boolean;
  textSize: 1 | 1.25 | 1.5;
  showKeyboard: boolean;
  showFingers: boolean;
  untimed: boolean;
  outfit: string;
}

export interface Profile {
  id: string;
  nickname: string;
  settings: Settings;
  createdAt: string;
}

export interface Attempt {
  lessonId: string;
  curriculumVersion: number;
  mode: Mode;
  correct: number;
  errors: number;
  activeSeconds: number;
  completedAt: string;
  completed: boolean;
  /** True when the stage was opened with "Open this stage anyway". */
  override: boolean;
}

export interface Best {
  accuracy: number;
  accuracyAt: string;
  netWpm: number | null;
  netWpmAt: string | null;
}

export interface Progress {
  /** Mastery lesson id to the accuracy and date of the first pass. */
  mastery: Record<string, { accuracy: number; at: string }>;
  /** Mastery lesson ids the learner chose to move past. */
  overrides: string[];
  /** Lesson id to the date it was first completed. */
  completed: Record<string, string>;
  lifetimePoints: number;
  /** Keyed by lesson id and curriculum version, so unlike prompts never mix. */
  bests: Record<string, Best>;
}

export interface LearnerRecord {
  profile: Profile;
  progress: Progress;
  attempts: Attempt[];
}
