export type SoundEffectKind = 'click' | 'stamp' | 'pageTurn' | 'beat';

export interface SoundRecipe {
  kind: SoundEffectKind;
  durationSec: number;
  baseFreqHz: number;
  endFreqHz: number;
  noiseBandHz?: number;
  gainPeak: number;
}

export const SOUND_RECIPES: Record<SoundEffectKind, SoundRecipe> = {
  click: {
    kind: 'click',
    durationSec: 0.045,
    baseFreqHz: 1150,
    endFreqHz: 360,
    noiseBandHz: 2800,
    gainPeak: 0.08,
  },
  stamp: {
    kind: 'stamp',
    durationSec: 0.14,
    baseFreqHz: 175,
    endFreqHz: 46,
    noiseBandHz: 850,
    gainPeak: 0.22,
  },
  pageTurn: {
    kind: 'pageTurn',
    durationSec: 0.24,
    baseFreqHz: 620,
    endFreqHz: 2200,
    noiseBandHz: 1400,
    gainPeak: 0.12,
  },
  beat: {
    kind: 'beat',
    durationSec: 0.26,
    baseFreqHz: 392,
    endFreqHz: 587.33,
    gainPeak: 0.05,
  },
};

export function getSoundRecipe(kind: SoundEffectKind): SoundRecipe {
  return SOUND_RECIPES[kind];
}

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
let lastPlayedEvent: { kind: SoundEffectKind; timestamp: number } | null = null;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    sharedAudioCtx = new AudioContextClass();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export function synthesizeSoundOnContext(
  ctx: AudioContext,
  kind: SoundEffectKind,
): void {
  const now = ctx.currentTime;
  const recipe = getSoundRecipe(kind);

  if (kind === 'click') {
    // Crisp tactile switch transient: short pitched pop + high-pass micro-tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(recipe.baseFreqHz, now);
    osc.frequency.exponentialRampToValueAtTime(recipe.endFreqHz, now + 0.028);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(recipe.gainPeak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + recipe.durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + recipe.durationSec + 0.01);

    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(recipe.noiseBandHz || 2800, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.045, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    noise.connect(hp);
    hp.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.022);
    return;
  }

  if (kind === 'stamp') {
    // Physical rubber stamp thud: low-end impact + cardstock slap + wood harmonic
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(recipe.baseFreqHz, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(recipe.endFreqHz, now + 0.095);

    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.linearRampToValueAtTime(recipe.gainPeak, now + 0.006);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + recipe.durationSec);

    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + recipe.durationSec + 0.01);

    const slapNoise = ctx.createBufferSource();
    slapNoise.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(recipe.noiseBandHz || 850, now);
    bp.Q.setValueAtTime(1.4, now);

    const slapGain = ctx.createGain();
    slapGain.gain.setValueAtTime(0.0001, now);
    slapGain.gain.linearRampToValueAtTime(0.14, now + 0.004);
    slapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    slapNoise.connect(bp);
    bp.connect(slapGain);
    slapGain.connect(ctx.destination);
    slapNoise.start(now);
    slapNoise.stop(now + 0.07);

    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(320, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    bodyGain.gain.setValueAtTime(0.055, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.065);
    return;
  }

  if (kind === 'pageTurn') {
    // Sweeping paper page-turn rustle + soft cardstock settle
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, now);
    filter.frequency.setValueAtTime(recipe.baseFreqHz, now);
    filter.frequency.exponentialRampToValueAtTime(recipe.endFreqHz, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(1050, now + recipe.durationSec);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(recipe.gainPeak, now + 0.045);
    gain.gain.linearRampToValueAtTime(recipe.gainPeak * 0.72, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + recipe.durationSec);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + recipe.durationSec + 0.02);

    // Subtle page settle tap near the end of the sweep
    const settleOsc = ctx.createOscillator();
    const settleGain = ctx.createGain();
    settleOsc.type = 'sine';
    settleOsc.frequency.setValueAtTime(145, now + 0.14);
    settleOsc.frequency.exponentialRampToValueAtTime(72, now + 0.21);
    settleGain.gain.setValueAtTime(0.0001, now + 0.14);
    settleGain.gain.linearRampToValueAtTime(0.04, now + 0.155);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    settleOsc.connect(settleGain);
    settleGain.connect(ctx.destination);
    settleOsc.start(now + 0.14);
    settleOsc.stop(now + 0.23);
    return;
  }

  // 'beat': gentle warm glass chime for kinetic stage beats
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(recipe.baseFreqHz, now);
  harmonic.type = 'sine';
  harmonic.frequency.setValueAtTime(recipe.endFreqHz, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(recipe.gainPeak, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + recipe.durationSec);

  osc.connect(gain);
  harmonic.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + recipe.durationSec + 0.02);
  harmonic.stop(now + recipe.durationSec + 0.02);
}

export function playSound(
  kind: SoundEffectKind,
  enabled: boolean,
  options?: { requireUnlocked?: boolean },
): boolean {
  if (!enabled) return false;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return false;
  if (options?.requireUnlocked && ctx.state !== 'running') {
    return false;
  }

  synthesizeSoundOnContext(ctx, kind);
  lastPlayedEvent = { kind, timestamp: Date.now() };
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.lastSound = kind;
  }
  return true;
}

export function getLastPlayedSound(): { kind: SoundEffectKind; timestamp: number } | null {
  return lastPlayedEvent;
}
