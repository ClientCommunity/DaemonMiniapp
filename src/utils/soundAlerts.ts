/**
 * Web Audio API sound alerts for Server 3 & Server 4 purchases and OTP arrivals.
 * Call `unlockAudio()` inside a direct user click/tap handler so mobile WebViews
 * (including Telegram Mini App) allow subsequent async sound playback.
 */

let sharedAudioCtx: AudioContext | null = null;
let audioUnlocked = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctx();
    audioUnlocked = false;
  }
  return sharedAudioCtx;
}

export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (audioUnlocked && ctx.state === 'running') {
      return;
    }
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    // Play an inaudible 1-sample buffer to unlock iOS/Android WebViews
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    audioUnlocked = true;
  } catch {
    // Ignore audio unlock errors on restricted devices
  }
}

function playToneSequence(
  notes: Array<{ freq: number; delay: number; duration: number; type?: OscillatorType; gain?: number }>
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = note.type ?? 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);

      const peak = note.gain ?? 0.18;
      gainNode.gain.setValueAtTime(0.0001, now + note.delay);
      gainNode.gain.exponentialRampToValueAtTime(peak, now + note.delay + 0.015);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.duration + 0.02);
    }
  } catch {
    // Ignore audio playback errors
  }
}

const playedOtpOrderIds = new Set<string>();

let lastClickSoundAt = 0;

/** Crisp subtle mouse-click / tactile key-tap sound for buttons, cards, and interactive controls. */
export function playClickSound(): void {
  try {
    const nowMs = Date.now();
    if (nowMs - lastClickSoundAt < 35) return;
    lastClickSoundAt = nowMs;

    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;

    // 1. Short crisp noise snap (mouse switch / keycap transient)
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * 0.012));
    const noiseBuffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const decay = 1 - i / sampleCount;
      data[i] = (Math.random() * 2 - 1) * decay * decay;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.08, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Tiny tactile body thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1500, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.016);

    oscGain.gain.setValueAtTime(0.04, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  } catch {
    // Ignore audio playback errors
  }
}

/** Crisp two-tone chime when a virtual number is successfully allocated. */
export function playNumberPurchasedSound(): void {
  playToneSequence([
    { freq: 523.25, delay: 0, duration: 0.14, type: 'triangle', gain: 0.2 },
    { freq: 659.25, delay: 0.11, duration: 0.22, type: 'triangle', gain: 0.22 },
  ]);
}

/** Distinct triple-note bell when the SMS OTP code arrives. */
export function playOtpArrivedSound(): void {
  playToneSequence([
    { freq: 783.99, delay: 0, duration: 0.13, type: 'sine', gain: 0.22 },
    { freq: 987.77, delay: 0.11, duration: 0.13, type: 'sine', gain: 0.22 },
    { freq: 1174.66, delay: 0.22, duration: 0.28, type: 'sine', gain: 0.25 },
  ]);
}

/** Play OTP arrived chime at most once per orderId across AppContext & ActiveOtpCard. */
export function playOtpArrivedSoundOnce(orderId?: string): void {
  const key = String(orderId || '').trim();
  if (key) {
    if (playedOtpOrderIds.has(key)) return;
    playedOtpOrderIds.add(key);
    if (playedOtpOrderIds.size > 100) {
      const oldest = playedOtpOrderIds.values().next().value;
      if (oldest) playedOtpOrderIds.delete(oldest);
    }
  }
  playOtpArrivedSound();
}

/** Warm ascending celebratory arpeggio when an automatic payment completes. */
export function playPaymentCompletedSound(): void {
  playToneSequence([
    { freq: 523.25, delay: 0, duration: 0.12, type: 'triangle', gain: 0.18 },
    { freq: 659.25, delay: 0.09, duration: 0.12, type: 'triangle', gain: 0.2 },
    { freq: 783.99, delay: 0.18, duration: 0.14, type: 'sine', gain: 0.22 },
    { freq: 1046.5, delay: 0.28, duration: 0.32, type: 'sine', gain: 0.25 },
  ]);
}
