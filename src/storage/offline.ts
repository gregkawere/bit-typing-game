/** Registers the service worker and reports when offline play or an update is ready. */
export type OfflineState = 'unsupported' | 'preparing' | 'ready' | 'failed';
interface Hooks { onState(s: OfflineState): void; onUpdate(apply: () => void): void }

export async function setUpOffline({ onState, onUpdate }: Hooks): Promise<void> {
  if (!import.meta.env.PROD || import.meta.env.MODE === 'preview' || !('serviceWorker' in navigator)) {
    onState('unsupported');
    return;
  }
  const sw = navigator.serviceWorker;
  onState(sw.controller ? 'ready' : 'preparing');
  let asked = false;
  // Only the tab that asked reloads. Other tabs may be in the middle of a lesson.
  sw.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  const offer = (w: ServiceWorker) => onUpdate(() => { asked = true; w.postMessage('use-new-version'); });
  try {
    const reg = await sw.register('./sw.js', { updateViaCache: 'none' });
    if (reg.waiting && sw.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => {
        if (w.state === 'installed' && sw.controller) offer(w);
        // A first install that fails means offline play is not available yet.
        if (w.state === 'redundant' && !reg.active) onState('failed');
      });
    });
    await sw.ready;
    onState('ready');
  } catch {
    // Without a network, an app that is already installed keeps working.
    if (!sw.controller) onState('failed');
  }
}
