/**
 * Turns browser text events into committed characters. It listens to text
 * input, not key presses, so other layouts, dead keys and dictation can work.
 */
const STRAIGHT: Record<string, string> = { '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u00a0': ' ', '\u2013': '-' };
export const normalizeInput = (data: string): string[] => [...data.normalize('NFC')].map((c) => STRAIGHT[c] ?? c);

interface Handlers { onChar(c: string): void; onPaste(): void; onComposing(active: boolean): void }

export function attachInput(field: HTMLTextAreaElement, h: Handlers): () => void {
  let composing = false;
  const send = (data: string | null) => { for (const c of normalizeInput(data ?? '')) h.onChar(c); };

  const keydown = (e: KeyboardEvent) => {
    // A held key is one press, so automatic repeats are not counted.
    if (e.repeat && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
  };
  const before = (e: InputEvent) => {
    // Composed text is counted once, when the composition ends.
    if (composing || e.isComposing || /composition/i.test(e.inputType)) return;
    e.preventDefault();
    if (e.inputType === 'insertText') send(e.data);
    else if (/paste|drop|yank|replacement/i.test(e.inputType)) h.onPaste();
  };
  const start = () => { composing = true; h.onComposing(true); };
  const end = (e: CompositionEvent) => {
    composing = false;
    h.onComposing(false);
    send(e.data);
    queueMicrotask(() => { field.value = ''; });
  };
  const input = () => { if (!composing) field.value = ''; };

  field.addEventListener('keydown', keydown);
  field.addEventListener('beforeinput', before);
  field.addEventListener('compositionstart', start);
  field.addEventListener('compositionend', end);
  field.addEventListener('input', input);
  return () => {
    field.removeEventListener('keydown', keydown);
    field.removeEventListener('beforeinput', before);
    field.removeEventListener('compositionstart', start);
    field.removeEventListener('compositionend', end);
    field.removeEventListener('input', input);
  };
}
