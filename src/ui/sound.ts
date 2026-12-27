/** Short tones made in the browser, so there are no audio files to load or license. */
let ctx: AudioContext | null = null;
type Cue = 'right' | 'wrong' | 'done';
const NOTES: Record<Cue, [number, number, OscillatorType][]> = {
  right: [[660, 0, 'sine']], wrong: [[196, 0, 'triangle']], done: [[523, 0, 'sine'], [659, 0.11, 'sine'], [784, 0.22, 'sine']],
};
export function play(cue: Cue, volume: number): void {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    for (const [freq, delay, type] of NOTES[cue]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = ctx.currentTime + delay;
      const length = cue === 'right' ? 0.06 : 0.2;
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(Math.max(0.0001, volume * 0.25), at);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + length);
    }
  } catch { /* Sound is optional. */ }
}
