import { useMemo, useState } from 'preact/hooks';
import { LESSONS, STAGES, CURRICULUM_VERSION } from '../content/curriculum';
import { S, charName } from '../content/strings';
import type { Exercise as State } from '../domain/engine';
import { findKey } from '../domain/keyboard';
import { MIN_ADVENTURE_WORDS, adventureWords, eligibleWords, gardenPrompts } from '../domain/practice';
import { isUnlocked, learnedKeys, nextLesson, openKeys, openedByOverride } from '../domain/progress';
import type { Outcome } from '../domain/progress';
import type { Lesson, Mode } from '../domain/types';
import { BitShape } from './Bit';
import { Exercise } from './Exercise';
import { Keyboard, howTo } from './Keyboard';
import { Results } from './Results';
import { go, useApp } from './context';
import { Title } from './parts';

interface Done { x: State; seconds: number; outcome: Outcome }

/** Turns a finished exercise into a saved attempt. */
function useFinish(mode: Mode, id: string, version: number, override = false) {
  const { finish } = useApp();
  const [done, setDone] = useState<Done | null>(null);
  const onFinish = (x: State, seconds: number) => {
    const outcome = finish({
      lessonId: id, curriculumVersion: version, mode, correct: x.correct, errors: x.errors,
      activeSeconds: Math.round(seconds * 1000) / 1000, completedAt: new Date().toISOString(), completed: true, override,
    });
    setDone({ x, seconds, outcome });
  };
  return { done, onFinish, clear: () => setDone(null) };
}

export function LessonScreen({ lesson }: { lesson: Lesson }) {
  const { me, settings } = useApp();
  const [started, setStarted] = useState(0);
  const { done, onFinish, clear } = useFinish('journey', lesson.id, lesson.version, openedByOverride(lesson.stage, me.progress));
  const known = useMemo(() => new Set(lesson.allowedCharacters), [lesson]);
  const stage = STAGES[lesson.stage];
  const first = LESSONS.find((l) => l.stage === lesson.stage) === lesson;
  const following = LESSONS[LESSONS.indexOf(lesson) + 1];

  if (done) {
    const canGoOn = following && isUnlocked(following, me.progress);
    const again = <button class={canGoOn ? '' : 'main'} onClick={() => { clear(); setStarted(started + 1); }}>{S.results.retry}</button>;
    return (
      <Results {...done} lesson={lesson}>
        {canGoOn && <button class="main" onClick={() => go(`lesson-${following.id}`)}>{S.results.next}</button>}
        {again}
        <button onClick={() => go('map')}>{S.results.map}</button>
      </Results>
    );
  }
  if (started) {
    return <Exercise key={started} title={lesson.title} prompts={lesson.prompts} known={known} spell={lesson.stage < 2} onFinish={onFinish} onExit={() => go('map')} />;
  }
  return (
    <section class="page brief">
      <p class="quiet">{S.map.stage(lesson.stage)}: {stage?.title}</p>
      <Title>{lesson.title}</Title>
      {first && <div class="intro">{stage?.intro.map((t) => <p key={t}>{t}</p>)}</div>}
      <p class="lead">{lesson.instructions}</p>
      {lesson.newKeys && (
        <>
          <h2>{S.play.newKeys}</h2>
          <ul class="newkeys">
            {[...lesson.newKeys].map((c) => <li key={c}><kbd>{c === ' ' ? 'space' : c}</kbd><span>{lesson.newKeys.length > 10 ? '' : <>{charName(c)}{settings.showFingers || findKey(c)?.shift ? `: ${howTo(c, settings.showFingers)}` : ''}</>}</span></li>)}
          </ul>
        </>
      )}
      <div class="actions">
        <button class="main" onClick={() => setStarted(1)}>{S.play.start}</button>
        <button onClick={() => go('map')}>{S.results.map}</button>
      </div>
    </section>
  );
}

/** Plants grow by one step for each correct key, up to full bloom. */
export function growth(x: State, start: Readonly<Record<string, number>>): Record<string, number> {
  const out = { ...start };
  const typed = x.prompts.slice(0, x.promptIndex).join('') + (x.prompts[x.promptIndex] ?? '').slice(0, x.charIndex);
  for (const c of typed) {
    const k = findKey(c)?.key.base ?? c;
    out[k] = Math.min(4, (out[k] ?? 0) + 1);
  }
  return out;
}
const blooms = (p: Record<string, number>) => Object.values(p).filter((n) => n >= 4).length;

export function GardenScreen() {
  const { me } = useApp();
  const learned = useMemo(() => { const k = learnedKeys(me.progress); return k.length ? k : ['f', 'j']; }, []);
  const open = useMemo(() => { const all = new Set([...openKeys(me.progress), ...learned]); return LESSONS.flatMap((l) => [...l.newKeys]).filter((c) => all.has(c)); }, []);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(learned.filter((c) => c !== ' ' && !/[A-Z]/.test(c))));
  const [round, setRound] = useState(0);
  const [plants, setPlants] = useState<Record<string, number>>({});
  const [warn, setWarn] = useState(false);
  const { done, onFinish, clear } = useFinish('garden', 'garden', CURRICULUM_VERSION);
  const prompts = useMemo(() => (round ? gardenPrompts([...picked], Date.now()) : []), [round]);

  if (done) {
    const grown = growth(done.x, plants);
    return (
      <Results {...done}>
        <button class="main" onClick={() => { setPlants(grown); clear(); setRound(round + 1); }}>{S.results.more}</button>
        <button onClick={() => { setPlants(grown); clear(); setRound(0); }}>{S.results.other}</button>
        <button onClick={() => go('map')}>{S.results.map}</button>
      </Results>
    );
  }
  if (round) {
    return (
      <Exercise
        key={round} title={S.garden.title} prompts={prompts} known={picked} spell hideKeyboard
        onFinish={onFinish} onExit={() => setRound(0)}
        scene={(x) => {
          const now = growth(x, plants);
          return <div class="bed"><Keyboard garden plants={now} known={picked} next={x.status === 'paused' ? null : (x.prompts[x.promptIndex]?.[x.charIndex] ?? null)} /><p>{S.garden.bloom(blooms(now))}</p></div>;
        }}
      />
    );
  }
  const flip = (c: string) => { const n = new Set(picked); if (!n.delete(c)) n.add(c); setPicked(n); setWarn(false); };
  return (
    <section class="page">
      <Title>{S.garden.title}</Title>
      <p class="lead">{S.garden.lead}</p>
      {blooms(plants) > 0 && <div class="bed"><Keyboard garden plants={plants} known={picked} /><p>{S.garden.bloom(blooms(plants))}</p></div>}
      <fieldset class="picker">
        <legend>{S.garden.pick}</legend>
        <div class="actions">
          <button onClick={() => setPicked(new Set(learned))}>{S.garden.learned}</button>
          <button onClick={() => setPicked(new Set(open))}>{S.garden.openAll}</button>
          <button onClick={() => setPicked(new Set())}>{S.garden.clear}</button>
        </div>
        <div class="chips">
          {open.map((c) => <label key={c}><input type="checkbox" checked={picked.has(c)} onChange={() => flip(c)} aria-label={charName(c)} /><span>{c === ' ' ? 'space' : c}</span></label>)}
        </div>
      </fieldset>
      <p role="status">{warn ? <b>{S.garden.none}</b> : S.garden.chosen(picked.size)}</p>
      <div class="actions"><button class="main" onClick={() => (picked.size ? setRound(1) : setWarn(true))}>{S.garden.start}</button></div>
    </section>
  );
}

const TRAILS = [
  { id: 'pond', name: S.adventure.pond, words: 6 },
  { id: 'hill', name: S.adventure.hill, words: 8 },
  { id: 'sea', name: S.adventure.sea, words: 10 },
] as const;
type Trail = (typeof TRAILS)[number];
const HOME = [...'asdfghjkl'];

function End({ trail }: { trail: Trail['id'] }) {
  if (trail === 'pond') return <g transform="translate(905 196)"><ellipse rx="86" ry="24" fill="#3aa7d9" /><ellipse cx="-34" cy="-2" rx="24" ry="8" fill="#2f9e4f" /><ellipse cx="30" cy="6" rx="26" ry="8" fill="#2f9e4f" />{[-60, -30, 0, 30, 60].map((a) => <ellipse key={a} transform={`translate(30 0) rotate(${a})`} cy="-13" rx="6" ry="14" fill="#ff9ecb" stroke="#35204a" stroke-width="1.5" />)}</g>;
  if (trail === 'hill') return <g transform="translate(910 200)"><path d="M-12 0-8-90H8L12 0z" fill="#8a5a33" /><circle cx="-34" cy="-104" r="38" fill="#2f9e4f" /><circle cx="34" cy="-106" r="40" fill="#2f9e4f" /><circle cy="-138" r="38" fill="#43b45f" /><path d="M-30-70h60v-38h-60z" fill="#ffc62e" /><path d="M-38-106 0-136l38 30z" fill="#e8452f" /><rect x="-9" y="-94" width="18" height="24" rx="8" fill="#35204a" /></g>;
  return <g transform="translate(915 204)"><path d="M-95 0q95-34 90 0z" fill="#3aa7d9" /><path d="M-24 0-15-120h30L24 0z" fill="#fff" stroke="#35204a" stroke-width="2.5" /><path d="M-21-40h42l3 22h-48zM-17-92h34l2 24h-38z" fill="#e8452f" /><rect x="-18" y="-142" width="36" height="22" fill="#ffc62e" stroke="#35204a" stroke-width="2.5" /><path d="M-24-142 0-164l24 22z" fill="#35204a" /></g>;
}

function TrailScene({ trail, x }: { trail: Trail; x: State }) {
  const { settings } = useApp();
  const stones = x.prompts.length;
  const at = (i: number) => ({ px: 60 + (i * 740) / stones, py: 196 + Math.sin(i * 1.3) * 12 });
  const here = at(x.promptIndex);
  return (
    <div class="trail">
      <svg viewBox="0 0 1000 250" role="img" aria-label={S.adventure.at(x.promptIndex, stones)}>
        <rect width="1000" height="250" fill="#bfe9ff" />
        <circle cx="120" cy="52" r="28" fill="#ffc62e" />
        <path d="M280 62a18 18 0 0 1 34-8 22 22 0 0 1 40 8zM610 44a16 16 0 0 1 30-7 20 20 0 0 1 36 7z" fill="#fff" />
        <path d="M0 160Q160 96 330 150T660 138T1000 128V250H0z" fill="#8fd694" />
        <path d="M0 190Q240 160 500 182T1000 176V250H0z" fill="#5cc26a" />
        <End trail={trail.id} />
        {Array.from({ length: stones + 1 }, (_, i) => { const { px, py } = at(i); return <g key={i}><ellipse cx={px} cy={py + 15} rx="30" ry="11" fill="#35204a" /><ellipse cx={px} cy={py + 11} rx="30" ry="11" fill={i < x.promptIndex ? '#ffc62e' : '#fff'} />{i < x.promptIndex && <path d={`M${px - 8} ${py + 11}l5 5 11-10`} fill="none" stroke="#35204a" stroke-width="4" stroke-linecap="round" />}</g>; })}
        <g class="hop" style={{ transform: `translate(${here.px - 38}px, ${here.py - 61}px)` }}><g transform="scale(.8)"><BitShape outfit={settings.outfit} /></g></g>
      </svg>
    </div>
  );
}

export function AdventureScreen() {
  const { me } = useApp();
  const [home, setHome] = useState(false);
  const [trail, setTrail] = useState<Trail | null>(null);
  const [round, setRound] = useState(0);
  const keys = useMemo(() => (home ? [...new Set([...HOME, ...learnedKeys(me.progress)])] : learnedKeys(me.progress)), [home, me]);
  const { done, onFinish, clear } = useFinish('adventure', `adventure-${trail?.id ?? 'pond'}`, CURRICULUM_VERSION);
  const words = useMemo(() => (trail ? adventureWords(keys, Date.now(), trail.words) : []), [trail, round]);
  const enough = eligibleWords(keys).length >= MIN_ADVENTURE_WORDS;

  if (done) {
    return (
      <Results {...done}>
        <button class="main" onClick={() => { clear(); setRound(round + 1); }}>{S.results.again}</button>
        <button onClick={() => { clear(); setTrail(null); }}>{S.results.trail}</button>
        <button onClick={() => go('map')}>{S.results.map}</button>
      </Results>
    );
  }
  if (trail) {
    return <Exercise key={`${trail.id}${round}`} title={trail.name} prompts={words} known={new Set(keys)} onFinish={onFinish} onExit={() => setTrail(null)} scene={(x) => <TrailScene trail={trail} x={x} />} />;
  }
  const next = nextLesson(me.progress);
  return (
    <section class="page">
      <Title>{S.adventure.title}</Title>
      <p class="lead">{S.adventure.lead}</p>
      {enough ? (
        <>
          <ul class="trails">
            {TRAILS.map((t) => (
              <li key={t.id}>
                <svg viewBox="765 20 292 219" aria-hidden="true"><rect x="765" width="292" height="250" fill="#bfe9ff" /><path d="M765 190q140-28 292-8v70H765z" fill="#5cc26a" /><End trail={t.id} /></svg>
                <h2>{t.name}</h2>
                <button class="main" onClick={() => { setTrail(t); setRound(round + 1); }} aria-label={`${S.adventure.go}: ${t.name}, ${S.adventure.words(t.words)}`}>{S.adventure.go}</button>
                <p>{S.adventure.words(t.words)}</p>
              </li>
            ))}
          </ul>
          <p class="quiet" role="status">{home ? S.adventure.homeNow : S.adventure.words2}</p>
        </>
      ) : (
        <>
          <p>{S.adventure.few}</p>
          <div class="actions">
            {next && <button class="main" onClick={() => go(`lesson-${next.id}`)}>{S.adventure.toLesson}</button>}
            <button onClick={() => setHome(true)}>{S.adventure.useHome}</button>
          </div>
        </>
      )}
    </section>
  );
}
