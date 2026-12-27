import { ROWS, findKey, shiftSide } from '../domain/keyboard';
import type { Finger, Key } from '../domain/keyboard';
import { FINGER_NAMES } from '../content/strings';

const PETALS = ['#ff6b57', '#ffffff', '#b18cff', '#ff9ecb', '#ffe07a'];

/** Every key has its own plant, so the same letter always grows the same flower. */
export function Plant({ char, level }: { char: string; level: number }) {
  const n = char.charCodeAt(0);
  const petal = PETALS[n % PETALS.length];
  const count = 5 + (n % 3);
  const round = n % 2 === 0;
  const top = [0, 46, 34, 24, 17][level] ?? 17;
  if (level <= 0) return null;
  return (
    <svg class="plant" viewBox="0 0 48 64" aria-hidden="true" focusable="false">
      <path d={`M24 64Q${22 + (n % 5)} 48 24 ${top}`} fill="none" stroke="#1d6b36" stroke-width="3.5" stroke-linecap="round" />
      <path d="M24 58Q12 58 9 47q13-1 15 11z" fill="#2f9e4f" />
      {level > 1 && <path d="M24 52q12 0 15-11-13-1-15 11z" fill="#43b45f" />}
      {level === 3 && <ellipse cx="24" cy="22" rx="6" ry="9" fill={petal} stroke="#35204a" stroke-width="1.2" />}
      {level > 3 && (
        <g transform="translate(24 17)">
          {Array.from({ length: count }, (_, i) => (
            <ellipse key={i} transform={`rotate(${(360 / count) * i})`} cx="0" cy="-9" rx={round ? 5.5 : 4} ry={round ? 6.5 : 8.5} fill={petal} stroke="#35204a" stroke-width="1.2" />
          ))}
          <circle r="5" fill={petal === '#ffe07a' ? '#c4601c' : '#ffc62e'} stroke="#35204a" stroke-width="1.2" />
        </g>
      )}
    </svg>
  );
}

interface Props {
  /** The character to point out. */
  next?: string | null;
  /** Keys that belong to this exercise. Others are dimmed. */
  known?: ReadonlySet<string>;
  /** Plant growth by base key, from 0 to 4. */
  plants?: Readonly<Record<string, number>>;
  garden?: boolean;
}

const SIDE_KEYS: [string, string][] = [['', 'Delete'], ['Tab', ''], ['Caps', 'Enter'], ['Shift', 'Shift'], ['', '']];

/** A picture only. The same information is given as text beside it. */
export function Keyboard({ next, known, plants, garden }: Props) {
  const target = next ? findKey(next) : undefined;
  const side = target?.shift ? shiftSide(target.key) : null;
  const cap = (k: Key) => {
    const letter = /[a-z]/.test(k.base);
    const on = target?.key === k;
    const dim = known && !known.has(k.base) && !known.has(k.shifted);
    return (
      <span key={k.base} class={`key ${k.finger}${on ? ' on' : ''}${dim ? ' dim' : ''}${k.base === ' ' ? ' space' : ''}`} data-key={k.base}>
        {plants && <Plant char={k.base} level={plants[k.base] ?? 0} />}
        {letter ? <b>{k.base.toUpperCase()}</b> : k.base === ' ' ? <b>space</b> : <><i>{k.shifted}</i><b>{k.base}</b></>}
        {(k.base === 'f' || k.base === 'j') && <em class="bump" />}
      </span>
    );
  };
  return (
    <div class={`keyboard${garden ? ' in-garden' : ''}`} aria-hidden="true">
      {ROWS.map((row, r) => {
        const [left, right] = SIDE_KEYS[r] as [string, string];
        return (
          <div class={`krow r${r}`} key={r}>
            {left && <span class={`key side${r === 3 && side === 'left' ? ' on' : ''}`}><b>{left}</b></span>}
            {row.map(cap)}
            {right && <span class={`key side${r === 3 && side === 'right' ? ' on' : ''}`}><b>{right}</b></span>}
          </div>
        );
      })}
    </div>
  );
}

const LEFT: [Finger, number, number][] = [['left-pinky', 6, 34], ['left-ring', 25, 16], ['left-middle', 44, 8], ['left-index', 63, 18]];
const RIGHT: [Finger, number, number][] = [['right-index', 22, 18], ['right-middle', 41, 8], ['right-ring', 60, 16], ['right-pinky', 79, 34]];

/** Two simple hands with the suggested finger filled in and marked with a dot. */
export function Hands({ next }: { next: string | null }) {
  const target = next ? findKey(next) : undefined;
  const finger = target?.key.finger;
  const shift = target?.shift ? (shiftSide(target.key) === 'left' ? 'left-pinky' : 'right-pinky') : null;
  const hand = (list: [Finger, number, number][], thumbX: number, angle: number) => (
    <svg viewBox="0 0 100 110" class="hand" focusable="false">
      <rect x={6} y={56} width={88} height={52} rx={22} class="palm" transform={thumbX > 50 ? 'translate(-3 0)' : 'translate(3 0)'} />
      <rect x={thumbX} y={52} width={16} height={44} rx={8} class={finger === 'thumb' ? 'on' : ''} transform={`rotate(${angle} ${thumbX + 8} 90)`} />
      {list.map(([f, x, y]) => {
        const on = f === finger || f === shift;
        return <g key={f}><rect x={x} y={y} width={16} height={72 - y + 8} rx={8} class={on ? 'on' : ''} />{on && <circle cx={x + 8} cy={y + 9} r={3.6} class="dot" />}</g>;
      })}
    </svg>
  );
  return <div class="hands" aria-hidden="true">{hand(LEFT, 78, 38)}{hand(RIGHT, 6, -38)}</div>;
}

/** How to press a character, in words. */
export function howTo(char: string, fingers: boolean): string {
  const t = findKey(char);
  if (!t) return '';
  const parts: string[] = [];
  if (fingers) parts.push(FINGER_NAMES[t.key.finger]);
  if (t.shift) parts.push(`hold ${shiftSide(t.key)} Shift`);
  return parts.join(', ');
}
