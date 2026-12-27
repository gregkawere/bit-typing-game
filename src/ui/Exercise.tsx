import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'preact/hooks';
import { S, charName, sayPrompt } from '../content/strings';
import { activeSeconds, commit, createExercise, currentPrompt, expectedChar, pause, resume, totalCharacters } from '../domain/engine';
import type { Exercise as State } from '../domain/engine';
import { findKey } from '../domain/keyboard';
import { grossWpm } from '../domain/scoring';
import { Hands, Keyboard, howTo } from './Keyboard';
import { useApp } from './context';
import { attachInput } from './input';
import { play } from './sound';

interface Props {
  title: string;
  prompts: string[];
  known: ReadonlySet<string>;
  /** Spell prompts out for screen readers when they are not real words. */
  spell?: boolean;
  /** Extra decoration drawn from the current state. */
  scene?: (x: State) => ComponentChildren;
  /** The scene is itself a keyboard: no second one, and the typing line goes first. */
  hideKeyboard?: boolean;
  onFinish(x: State, seconds: number): void;
  onExit(): void;
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function Exercise({ title, prompts, known, spell, scene, hideKeyboard, onFinish, onExit }: Props) {
  const { settings, setBusy } = useApp();
  // The state lives in a ref because fast typing can outrun rendering.
  const state = useRef<State>(null as unknown as State);
  state.current ??= createExercise(prompts);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const field = useRef<HTMLTextAreaElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [note, setNote] = useState('');
  const [said, setSaid] = useState('');
  const latest = useRef({ settings, onFinish });
  latest.current = { settings, onFinish };
  const x = state.current;
  const total = useMemo(() => totalCharacters(x), []);

  const sayLine = (s: State) => setSaid(S.play.prompt(s.promptIndex + 1, s.prompts.length, sayPrompt(currentPrompt(s), !!spell)));

  const stop = () => {
    const next = pause(state.current, performance.now());
    if (next === state.current) return;
    state.current = next;
    setNote(S.play.paused);
    redraw(0);
  };
  const carryOn = () => {
    state.current = resume(state.current, performance.now());
    setNote('');
    redraw(0);
    field.current?.focus();
    sayLine(state.current);
  };
  const restart = () => {
    state.current = createExercise(prompts);
    setNote('');
    redraw(0);
    field.current?.focus();
    sayLine(state.current);
  };

  // Before the first paint, so not even the quickest first key is missed.
  useLayoutEffect(() => {
    setBusy(true);
    const el = field.current as HTMLTextAreaElement;
    const detach = attachInput(el, {
      onChar(c) {
        const before = state.current;
        const now = performance.now();
        const after = commit(before, c, now);
        if (after === before) return;
        state.current = after;
        const { sound, volume, showFingers } = latest.current.settings;
        if (after.mistake) {
          const how = howTo(after.mistake.expected, showFingers);
          const text = S.play.wrong(charName(after.mistake.typed), charName(after.mistake.expected), how && ` (${how})`);
          setNote(text);
          setSaid(text);
        } else {
          setNote('');
          if (after.status !== 'complete' && after.promptIndex !== before.promptIndex) sayLine(after);
        }
        if (sound) play(after.status === 'complete' ? 'done' : after.mistake ? 'wrong' : 'right', volume);
        redraw(0);
        if (after.status === 'complete') latest.current.onFinish(after, activeSeconds(after, now));
      },
      onPaste() { setNote(S.play.paste); setSaid(S.play.paste); },
      onComposing(on) { setNote(on ? S.play.composing : ''); },
    });
    // Leaving the typing area for any reason pauses: a button, a tab or another app.
    const blur = () => stop();
    el.addEventListener('blur', blur);
    el.focus();
    sayLine(state.current);
    return () => { detach(); el.removeEventListener('blur', blur); setBusy(false); };
  }, []);

  const running = x.runningSince !== null;
  useEffect(() => {
    if (settings.untimed || !running) return;
    const t = setInterval(() => redraw(0), 500);
    return () => clearInterval(t);
  }, [running, settings.untimed]);

  const paused = x.status === 'paused';
  const line = currentPrompt(x);
  const next = expectedChar(x);
  const seconds = activeSeconds(x, performance.now());
  const wpm = grossWpm(x.correct, x.errors, seconds);
  const need = next ? findKey(next) : undefined;

  return (
    <section class={`exercise${paused ? ' is-paused' : ''}`} aria-labelledby="ex-title">
      <div class="bar">
        <h1 id="ex-title">{title}</h1>
        {!settings.untimed && (
          <p class="clock"><span>{S.play.clock} <b>{clock(seconds)}</b></span> <span>{S.play.live} <b>{wpm === null || seconds < 2 ? '—' : Math.round(wpm)}</b></span></p>
        )}
        <div class="actions">
          <button ref={toggle} onClick={() => (paused ? carryOn() : (stop(), toggle.current?.focus()))}>{paused ? S.play.resume : S.play.pause}</button>
          <button onClick={restart}>{S.play.restart}</button>
          <button onClick={onExit}>{S.play.exit}</button>
        </div>
      </div>
      <div class="meter"><progress max={total} value={x.correct} aria-label={S.play.progress} /><span>{S.play.of(Math.min(x.promptIndex + 1, x.prompts.length), x.prompts.length)}</span></div>

      {!hideKeyboard && scene?.(x)}

      <div class="stagebox">
        <div class="prompt" onMouseDown={(e) => { if (!paused) { e.preventDefault(); field.current?.focus(); } }}>
          <div class="line" aria-hidden="true">
            {line.split(/(?<= )/).reduce<{ at: number; out: ComponentChildren[] }>((acc, word) => {
              const from = acc.at;
              acc.out.push(
                <span class="word" key={from}>
                  {[...word].map((c, i) => {
                    const at = from + i;
                    const cls = at < x.charIndex ? 'was' : at === x.charIndex ? `now${x.mistake ? ' miss' : ''}` : '';
                    return <span key={at} class={`ch ${cls}${c === ' ' ? ' gap' : ''}`}>{c === ' ' ? '␣' : c}</span>;
                  })}
                </span>,
              );
              acc.at += word.length;
              return acc;
            }, { at: 0, out: [] }).out}
          </div>
          <p class="upnext" aria-hidden="true">{x.prompts[x.promptIndex + 1] ?? '\u00a0'}</p>
          <textarea
            ref={field} class="field" rows={1} aria-label={S.play.field} aria-describedby="ex-help"
            autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck={false}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); stop(); toggle.current?.focus(); }
            }}
          />
        </div>
        <p class={`note${x.mistake ? ' miss' : ''}`}>
          {note || (next && !paused ? <>{S.play.next}: <b>{charName(next)}</b>{(settings.showFingers || need?.shift) && <span>, {howTo(next, settings.showFingers)}</span>}</> : '\u00a0')}
        </p>
        <p class="sr" role="status">{said}</p>
        <p class="sr" id="ex-help">{S.play.fieldHelp}</p>
      </div>

      {hideKeyboard && scene?.(x)}

      {(settings.showKeyboard && !hideKeyboard || settings.showFingers) && (
        <div class="guides">
          {settings.showKeyboard && !hideKeyboard && <Keyboard next={paused ? null : next} known={known} />}
          {settings.showFingers && <Hands next={paused ? null : next} />}
        </div>
      )}
      <p class="small quiet">{S.play.pauseHint} {(settings.showKeyboard || settings.showFingers) && S.play.keyboardNote}</p>
    </section>
  );
}
