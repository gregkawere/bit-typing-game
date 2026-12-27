import { useEffect, useState } from 'preact/hooks';
import { STAGES, lessonById } from '../content/curriculum';
import { S, charName } from '../content/strings';
import { findKey } from '../domain/keyboard';
import { cleanNickname, isStageUnlocked, masteryLesson, nextLesson, openedByOverride, overrideTo, practiceDays, stageLessons } from '../domain/progress';
import { accuracy, formatAccuracy, netWpm } from '../domain/scoring';
import type { LearnerRecord } from '../domain/types';
import { Bit } from './Bit';
import { Keyboard } from './Keyboard';
import { go, useApp } from './context';
import { Confirm, Title } from './parts';

const day = (iso: string) => new Date(iso).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' });

export function NameForm({ start = '', others, label, onSave, onCancel }: { start?: string; others: string[]; label: string; onSave(n: string): void; onCancel?(): void }) {
  const [name, setName] = useState(start);
  const [error, setError] = useState('');
  return (
    <form class="nameform" onSubmit={(e) => {
      e.preventDefault();
      const n = cleanNickname(name);
      if (!n) return setError(S.profiles.empty);
      if (others.some((o) => o.toLowerCase() === n.toLowerCase())) return setError(S.profiles.taken);
      onSave(n);
    }}>
      <label for="nickname">{S.profiles.nickname}</label>
      <input id="nickname" value={name} maxLength={20} autocomplete="off" aria-describedby="nick-hint nick-error" aria-invalid={!!error} onInput={(e) => { setName(e.currentTarget.value); setError(''); }} />
      <p class="small" id="nick-hint">{S.profiles.hint}</p>
      <p class="error" id="nick-error" role="alert">{error}</p>
      <div class="actions"><button class="main" type="submit">{label}</button>{onCancel && <button type="button" onClick={onCancel}>{S.profiles.cancel}</button>}</div>
    </form>
  );
}

interface WelcomeProps { last: string | null; learners: LearnerRecord[]; onChoose(id: string): void; onCreate(n: string): void; onRename(id: string, n: string): void; onRemove(id: string): void }

export function Welcome({ last, learners, onChoose, onCreate, onRename, onRemove }: WelcomeProps) {
  const [plants, setPlants] = useState<Record<string, number>>({ a: 4, s: 2, f: 4, h: 3, j: 4, l: 4, r: 4, t: 1, i: 4, p: 3, z: 4, v: 2, n: 4, q: 2, w: 4 });
  const [making, setMaking] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [removing, setRemoving] = useState<LearnerRecord | null>(null);
  const names = learners.map((l) => l.profile.nickname);
  const recent = learners.find((l) => l.profile.id === last);

  useEffect(() => {
    const grow = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.('input, textarea, dialog')) return;
      const k = e.key.length === 1 ? findKey(e.key)?.key.base : undefined;
      if (k && k !== ' ') setPlants((p) => ({ ...p, [k]: (p[k] ?? 0) >= 4 ? 1 : (p[k] ?? 0) + 1 }));
    };
    addEventListener('keydown', grow);
    return () => removeEventListener('keydown', grow);
  }, []);

  const guest = () => {
    let n = 'Guest';
    for (let i = 2; names.includes(n); i++) n = `Guest ${i}`;
    onCreate(n);
  };
  return (
    <div class="welcome">
      <header class="hero">
        <div class="hero-in">
          <div class="hero-words">
            <p class="brand"><Bit size={52} /> {S.appName}</p>
            <Title focus={false}>{S.welcome.title}</Title>
            <p class="lead">{import.meta.env.MODE === 'preview' ? S.welcome.leadPreview : S.welcome.lead}</p>
            {recent && <div class="actions"><button class="main" onClick={() => onChoose(recent.profile.id)}>{S.welcome.carryOn(recent.profile.nickname)}</button></div>}
            {learners.length === 0 && !making && <div class="actions"><button class="main" onClick={guest}>{S.welcome.guest}</button><button onClick={() => setMaking(true)}>{S.welcome.make}</button></div>}
          </div>
          <div class="hero-garden"><Keyboard garden plants={plants} /><p>{S.welcome.tryIt}</p></div>
        </div>
      </header>
      <main id="main" class="page">
        {(learners.length > 0 || making) && (
          <section>
            <h2>{S.profiles.title}</h2>
            <ul class="people">
              {learners.map((l) => (
                <li key={l.profile.id}>
                  {editing === l.profile.id ? (
                    <NameForm start={l.profile.nickname} label={S.profiles.save} others={names.filter((n) => n !== l.profile.nickname)} onCancel={() => setEditing(null)} onSave={(n) => { onRename(l.profile.id, n); setEditing(null); }} />
                  ) : (
                    <>
                      <Bit outfit={l.profile.settings.outfit} size={64} />
                      <div><b>{l.profile.nickname}</b><span>{S.profiles.points(l.progress.lifetimePoints)}</span></div>
                      <div class="actions">
                        {l !== recent && <button class="main" onClick={() => onChoose(l.profile.id)}>{S.welcome.carryOn(l.profile.nickname)}</button>}
                        <button onClick={() => setEditing(l.profile.id)} aria-label={`${S.profiles.rename} ${l.profile.nickname}`}>{S.profiles.rename}</button>
                        <button onClick={() => setRemoving(l)} aria-label={`${S.profiles.remove} ${l.profile.nickname}`}>{S.profiles.remove}</button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {making ? <NameForm label={S.profiles.create} others={names} onSave={onCreate} onCancel={() => setMaking(false)} />
              : <div class="actions"><button onClick={() => setMaking(true)}>{S.welcome.make}</button><button onClick={guest}>{S.welcome.guest}</button></div>}
            <p class="small quiet">{S.profiles.shared}</p>
          </section>
        )}
        <div class="two">
          <section><h2>{S.welcome.keyboardTitle}</h2><p>{S.welcome.keyboard}</p></section>
          <section><h2>{S.welcome.privacyTitle}</h2><p>{S.welcome.privacy}</p></section>
        </div>
      </main>
      {removing && <Confirm title={S.profiles.removeTitle(removing.profile.nickname)} body={S.profiles.removeBody} yes={S.profiles.removeYes} no={S.profiles.keep} onYes={() => onRemove(removing.profile.id)} onClose={() => setRemoving(null)} />}
    </div>
  );
}

export function MapScreen() {
  const { me, settings, change } = useApp();
  const p = me.progress;
  const next = nextLesson(p);
  return (
    <section class="page">
      <Title>{S.map.title}</Title>
      <div class="nextup">
        <Bit outfit={settings.outfit} size={110} />
        {next ? (
          <div><h2>{S.map.next}: {next.title}</h2><p>{next.instructions}</p><button class="main" onClick={() => go(`lesson-${next.id}`)}>{S.map.start}</button></div>
        ) : <p>{S.map.allDone}</p>}
      </div>
      <p class="quiet">{S.map.earned(practiceDays(me.attempts))}</p>
      <ol class="stages">
        {STAGES.map((s) => {
          const open = isStageUnlocked(s.id, p);
          const early = open && openedByOverride(s.id, p);
          const passed = masteryLesson(s.id).id in p.mastery;
          return (
            <li key={s.id} class={open ? 'open' : 'locked'}>
              <div class="stagehead">
                <h2><span class="num">{S.map.stage(s.id)}</span> {s.title}</h2>
                <p>{s.summary}</p>
                {(passed || early || !open) && <p class="tag">{passed ? S.map.passed : early ? S.map.openedEarly : S.map.locked}</p>}
              </div>
              {open ? (
                <>
                  {early && <p class="small">{S.map.overrideNote}</p>}
                  <ul class="lessons">
                    {stageLessons(s.id).map((l) => {
                      const done = l.kind === 'mastery' ? l.id in p.mastery : l.id in p.completed;
                      const kind = l.kind === 'mastery' ? S.map.check : l.kind === 'mixed' ? S.map.mix : l.newKeys ? `${S.map.keys}: ${l.newKeys.length > 10 ? 'capitals' : [...l.newKeys].map((c) => (c === ' ' ? charName(c) : c)).join(' ')}` : '\u00a0';
                      return (
                        <li key={l.id}>
                          <a class={`lesson${done ? ' done' : ''}${l === next ? ' next' : ''}`} href={`#lesson-${l.id}`}>
                            <b>{l.title}</b><span>{kind}</span>
                            <span class="state">{done ? <><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11" /></svg>{l.kind === 'mastery' ? S.map.passed : S.map.done}</> : S.map.open}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <div class="lockednote">
                  <p>{S.map.lockedHelp(masteryLesson(s.id - 1).title)}</p>
                  <button onClick={() => change((r) => ({ ...r, progress: overrideTo(s.id, r.progress) }))} aria-label={`${S.map.override}: ${s.title}`}>{S.map.override}</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function ProgressScreen() {
  const { me } = useApp();
  const p = me.progress;
  const T = S.progress;
  const recent = me.attempts.slice(-20).reverse();
  const nameOf = (id: string) => lessonById(id)?.title ?? ({ garden: S.garden.title, 'adventure-pond': S.adventure.pond, 'adventure-hill': S.adventure.hill, 'adventure-sea': S.adventure.sea }[id] ?? id);
  const bests = Object.entries(p.bests);
  return (
    <section class="page">
      <Title>{T.title}</Title>
      <dl class="figures">
        <div><dt>{T.points}</dt><dd>{p.lifetimePoints.toLocaleString('en')}</dd></div>
        <div><dt>{T.lessons}</dt><dd>{Object.keys(p.completed).length}</dd></div>
        <div><dt>{T.checks}</dt><dd>{S.play.of(Object.keys(p.mastery).length, STAGES.length)}</dd></div>
        <div><dt>{T.days}</dt><dd>{practiceDays(me.attempts)}</dd></div>
      </dl>
      <p class="quiet">{T.note}</p>
      <h2>{T.mastery}</h2>
      <ul class="checks">
        {STAGES.map((s) => {
          const id = masteryLesson(s.id).id;
          const m = p.mastery[id];
          return <li key={id} class={m ? 'done' : ''}><b>{s.title}</b><span>{m ? `${S.map.passed}, ${formatAccuracy(m.accuracy)} on ${day(m.at)}` : p.overrides.includes(id) ? T.skipped : T.notPassed}</span></li>;
        })}
      </ul>
      <h2>{T.bests}</h2>
      {bests.length === 0 ? <p>{T.noBest}</p> : (
        <div class="scroll" tabIndex={0} role="region" aria-label={T.bests}><table>
          <thead><tr><th scope="col">{T.lesson}</th><th scope="col">{T.best}</th><th scope="col">{T.bestNet}</th><th scope="col">{T.date}</th></tr></thead>
          <tbody>{bests.map(([k, b]) => <tr key={k}><th scope="row">{nameOf(k.split('@')[0] as string)}</th><td>{formatAccuracy(b.accuracy)}</td><td>{b.netWpm === null ? '—' : b.netWpm.toFixed(1)}</td><td>{day(b.accuracyAt)}</td></tr>)}</tbody>
        </table></div>
      )}
      <h2>{T.history}</h2>
      {recent.length === 0 ? <p>{T.noHistory}</p> : (
        <div class="scroll" tabIndex={0} role="region" aria-label={T.history}><table>
          <thead><tr><th scope="col">{T.lesson}</th><th scope="col">{T.mode}</th><th scope="col">{S.results.accuracy}</th><th scope="col">{S.results.net}</th><th scope="col">{T.date}</th></tr></thead>
          <tbody>{recent.map((a, i) => { const n = netWpm(a.correct, a.errors, a.activeSeconds); return <tr key={i}><th scope="row">{nameOf(a.lessonId)}{a.override && <small> ({S.map.openedEarly.toLowerCase()})</small>}</th><td>{T.modes[a.mode]}</td><td>{formatAccuracy(accuracy(a.correct, a.errors))}</td><td>{n === null ? '—' : n.toFixed(1)}</td><td>{day(a.completedAt)}</td></tr>; })}</tbody>
        </table></div>
      )}
      <p class="small quiet">{T.keeps}</p>
    </section>
  );
}
