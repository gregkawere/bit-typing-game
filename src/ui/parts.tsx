import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** Moves focus to the heading on arrival, so screen readers announce the page. */
export function Title({ children, focus = true }: { children: ComponentChildren; focus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (focus) ref.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); }, []);
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>;
}

interface ConfirmProps { title: string; body: string; yes: string; no: string; onYes(): void; onClose(): void }
export function Confirm({ title, body, yes, no, onYes, onClose }: ConfirmProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    ref.current?.showModal();
    return () => back?.isConnected ? back.focus() : undefined;
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="confirm-t" aria-describedby="confirm-b" onClose={onClose}>
      <h2 id="confirm-t">{title}</h2>
      <p id="confirm-b">{body}</p>
      <div class="actions">
        <button autofocus onClick={() => ref.current?.close()}>{no}</button>
        <button class="danger" onClick={() => { ref.current?.close(); onYes(); }}>{yes}</button>
      </div>
    </dialog>
  );
}
