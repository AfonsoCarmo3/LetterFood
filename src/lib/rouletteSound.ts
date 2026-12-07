/**
 * Tiny synthesized sounds for the "Roleta do apetite" (no audio files):
 * a soft wooden click each time a dish passes the window and a gentle chime on landing.
 * Everything is very quiet on purpose; the AudioContext is created on the first click.
 */

type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

/** Call from the click handler so browsers allow sound. */
export function unlockAudio(): void {
  const ctx = getContext();
  if (ctx?.state === "suspended") void ctx.resume();
}

/** One click of the reel; `speed` 0–1 makes faster ticks slightly brighter. */
export function playTick(speed = 1): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(420 + speed * 380, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
  filter.type = "lowpass";
  filter.frequency.value = 2200;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.05, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

/** Soft two-note chime when the roulette lands. */
export function playWin(): void {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [
    { freq: 784, at: 0 },
    { freq: 1175, at: 0.11 },
    { freq: 1568, at: 0.22 },
  ].forEach(({ freq, at }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, now + at);
    gain.gain.exponentialRampToValueAtTime(0.045, now + at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now + at);
    osc.stop(now + at + 0.6);
  });
}
