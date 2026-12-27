import type { ComponentChildren } from 'preact';
import { S, charName } from '../content/strings';
import type { Exercise } from '../domain/engine';
import type { Outcome } from '../domain/progress';
import { reviewSuggestion } from '../domain/progress';
import { OUTFITS } from '../domain/rewards';
import { TUNING, accuracy, formatAccuracy, grossWpm, netWpm } from '../domain/scoring';
import type { Lesson } from '../domain/types';
import { STAGES } from '../content/curriculum';
import { Bit } from './Bit';
import { useApp } from './context';
import { Title } from './parts';

const worstKey = (x: Exercise): string | null =>
  Object.entries(x.errorsByChar).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

interface Props { x: Exercise; seconds: number; outcome: Outcome; lesson?: Lesson; children: ComponentChildren }

export function Results({ x, seconds, outcome, lesson, children }: Props) {
  const { settings } = useApp();
  const acc = accuracy(x.correct, x.errors) ?? 0;
  const key = worstKey(x);
  const review = lesson ? reviewSuggestion(outcome.record, lesson) : null;
  const check = lesson?.kind === 'mastery';
  const heading = check ? (outcome.passed ? S.results.passed : S.results.almost) : S.results.done;
  const points = outcome.record.progress.lifetimePoints;
  const outfit = OUTFITS.find((o) => o.at > points - outcome.earned && o.at <= points && o.at > 0);
  const stage = outcome.newlyUnlocked === null ? null : STAGES[outcome.newlyUnlocked];
  const advice = review ? S.results.review(review.title)
    : x.errors === 0 ? S.results.perfect
    : acc >= TUNING.masteryAccuracy ? (key ? S.results.good(charName(key)) : S.results.goodPlain)
    : S.results.slow(charName(key ?? ''));
  const g = grossWpm(x.correct, x.errors, seconds);
  const n = netWpm(x.correct, x.errors, seconds);
  const speed = (
    <>
      <dl class="figures small-figures">
        <div><dt>{S.results.time}</dt><dd>{seconds < 60 ? `${seconds.toFixed(1)} s` : `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`}</dd></div>
        <div><dt>{S.results.gross}</dt><dd>{g === null ? '—' : g.toFixed(1)}</dd></div>
        <div><dt>{S.results.net}</dt><dd>{n === null ? '—' : n.toFixed(1)}</dd></div>
      </dl>
      <p class="small">{S.results.wpm}</p>
    </>
  );
  return (
    <section class="results">
      <div class="sheet">
        <div class="cheer"><Bit outfit={settings.outfit} size={120} /></div>
        <Title>{heading}</Title>
        {lesson && <p class="quiet">{lesson.title}</p>}
        <dl class="figures">
          <div><dt>{S.results.accuracy}</dt><dd>{formatAccuracy(accuracy(x.correct, x.errors))}</dd></div>
          <div><dt>{S.results.points}</dt><dd>{outcome.earned.toLocaleString('en')}</dd></div>
        </dl>
        <p class="advice">{advice}</p>
        {check && !outcome.passed && <p>{S.results.needed}</p>}
        {stage && <p class="news">{S.results.unlocked(stage.title)}</p>}
        {outfit && <p class="news">{S.results.outfit(outfit.name)}</p>}
        <div class="actions">{children}</div>
        {settings.untimed ? <details><summary>{S.results.speed}</summary>{speed}</details> : speed}
        <p class="small quiet">{S.results.formula}</p>
      </div>
    </section>
  );
}
