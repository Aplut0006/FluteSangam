import type { TablaSampleKey, TanpuraString } from './types';

let sharedNoiseBuffer: AudioBuffer | null = null;
let sharedNoiseCtx: AudioContext | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseCtx === ctx) {
    return sharedNoiseBuffer;
  }
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 0.6);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  sharedNoiseBuffer = buffer;
  sharedNoiseCtx = ctx;
  return buffer;
}

/**
 * Physical/modal Web Audio synthesizer for all 9 tabla strokes.
 * Used automatically whenever a corresponding .m4a file is unavailable or Synth mode is selected.
 */
export function playSynthTablaSample(
  ctx: AudioContext,
  destination: AudioNode,
  sample: TablaSampleKey,
  time: number,
  saFreqHz: number,
  velocity: number
): void {
  const safeVel = Math.max(0.05, Math.min(1.4, velocity));

  switch (sample) {
    case 'na':
    case 'ta': {
      // Crisp rim-struck Dayan stroke with bright harmonic overtones and tight syahi ring
      const isNa = sample === 'na';
      const baseFreq = saFreqHz;
      const partials: { ratio: number; gain: number; decay: number; type: OscillatorType }[] = [
        { ratio: 1.0, gain: isNa ? 0.56 : 0.48, decay: isNa ? 0.34 : 0.25, type: 'sine' },
        { ratio: 1.99, gain: isNa ? 0.28 : 0.24, decay: isNa ? 0.26 : 0.19, type: 'triangle' },
        { ratio: 2.98, gain: isNa ? 0.14 : 0.16, decay: isNa ? 0.16 : 0.12, type: 'sine' },
        { ratio: 3.92, gain: isNa ? 0.08 : 0.09, decay: 0.09, type: 'sine' },
      ];
      const strokeBus = ctx.createGain();
      strokeBus.gain.setValueAtTime(safeVel * 0.72, time);
      strokeBus.connect(destination);

      for (const p of partials) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = p.type;
        osc.frequency.setValueAtTime(baseFreq * p.ratio * 1.012, time);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * p.ratio, time + 0.035);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(p.gain, time + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, time + p.decay);
        osc.connect(g);
        g.connect(strokeBus);
        osc.start(time);
        osc.stop(time + p.decay + 0.02);
      }

      // Skin slap transient
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(4800, baseFreq * 8.5), time);
      bp.Q.setValueAtTime(1.8, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, time);
      ng.gain.linearRampToValueAtTime(isNa ? 0.34 : 0.4, time + 0.0015);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.028);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(strokeBus);
      noise.start(time);
      noise.stop(time + 0.035);
      return;
    }

    case 'tin':
    case 'tun': {
      // Resonant open center/maidan Dayan strokes with warm bell-like sustain
      const isTun = sample === 'tun';
      const baseFreq = isTun ? saFreqHz : saFreqHz;
      const decayScale = isTun ? 1.35 : 1.05;
      const partials: { ratio: number; gain: number; decay: number }[] = [
        { ratio: 1.0, gain: 0.62, decay: 0.42 * decayScale },
        { ratio: 1.5, gain: isTun ? 0.06 : 0.09, decay: 0.14 },
        { ratio: 2.0, gain: isTun ? 0.2 : 0.26, decay: 0.28 * decayScale },
        { ratio: 3.01, gain: isTun ? 0.08 : 0.12, decay: 0.18 },
      ];
      const strokeBus = ctx.createGain();
      strokeBus.gain.setValueAtTime(safeVel * 0.7, time);
      strokeBus.connect(destination);

      for (const p of partials) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * p.ratio * 1.008, time);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * p.ratio, time + 0.04);
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(p.gain, time + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, time + p.decay);
        osc.connect(g);
        g.connect(strokeBus);
        osc.start(time);
        osc.stop(time + p.decay + 0.02);
      }

      // Gentle finger attack transient
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(3600, baseFreq * 6.2), time);
      bp.Q.setValueAtTime(1.4, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, time);
      ng.gain.linearRampToValueAtTime(isTun ? 0.2 : 0.26, time + 0.002);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(strokeBus);
      noise.start(time);
      noise.stop(time + 0.04);
      return;
    }

    case 'ti':
    case 'te': {
      // Short damped syahi finger strokes (kept dry & distinct for TiRaKiTa)
      const isTi = sample === 'ti';
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(safeVel * 0.62, time);
      bus.connect(destination);

      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isTi ? 1950 : 1380, time);
      bp.Q.setValueAtTime(isTi ? 2.4 : 2.1, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, time);
      ng.gain.linearRampToValueAtTime(0.55, time + 0.0015);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + (isTi ? 0.048 : 0.056));
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(bus);
      noise.start(time);
      noise.stop(time + 0.068);

      // Subtle dry woody body knock
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      const knockFreq = isTi ? 420 : 330;
      osc.frequency.setValueAtTime(knockFreq * 1.15, time);
      osc.frequency.exponentialRampToValueAtTime(knockFreq * 0.72, time + 0.035);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.28, time + 0.0015);
      og.gain.exponentialRampToValueAtTime(0.0001, time + 0.042);
      osc.connect(og);
      og.connect(bus);
      osc.start(time);
      osc.stop(time + 0.05);
      return;
    }

    case 'ge':
    case 'ge_short': {
      // Resonant low Bayan bass stroke with warm upward meend pitch bend
      const isShort = sample === 'ge_short';
      const dur = isShort ? 0.24 : 0.44;
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(safeVel * 0.85, time);
      bus.connect(destination);

      const mainOsc = ctx.createOscillator();
      const mainGain = ctx.createGain();
      mainOsc.type = 'sine';
      mainOsc.frequency.setValueAtTime(86, time);
      mainOsc.frequency.exponentialRampToValueAtTime(106, time + 0.065);
      mainOsc.frequency.exponentialRampToValueAtTime(92, time + dur * 0.85);

      mainGain.gain.setValueAtTime(0.0001, time);
      mainGain.gain.linearRampToValueAtTime(0.88, time + 0.008);
      mainGain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      mainOsc.connect(mainGain);
      mainGain.connect(bus);
      mainOsc.start(time);
      mainOsc.stop(time + dur + 0.03);

      // Subtle second harmonic triangle for woody drum warmth
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(172, time);
      bodyOsc.frequency.exponentialRampToValueAtTime(208, time + 0.06);
      bodyOsc.frequency.exponentialRampToValueAtTime(182, time + dur * 0.7);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, time);
      bodyGain.gain.setValueAtTime(0.0001, time);
      bodyGain.gain.linearRampToValueAtTime(0.22, time + 0.006);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.65);
      bodyOsc.connect(lp);
      lp.connect(bodyGain);
      bodyGain.connect(bus);
      bodyOsc.start(time);
      bodyOsc.stop(time + dur + 0.02);

      // Soft palm heel thump
      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const nlp = ctx.createBiquadFilter();
      nlp.type = 'lowpass';
      nlp.frequency.setValueAtTime(620, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, time);
      ng.gain.linearRampToValueAtTime(0.26, time + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);
      noise.connect(nlp);
      nlp.connect(ng);
      ng.connect(bus);
      noise.start(time);
      noise.stop(time + 0.055);
      return;
    }

    case 'ke': {
      // Crisp muted Bayan slap ("Ka", "Ki", "Kat")
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(safeVel * 0.68, time);
      bus.connect(destination);

      const noise = ctx.createBufferSource();
      noise.buffer = getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1020, time);
      bp.Q.setValueAtTime(1.2, time);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, time);
      ng.gain.linearRampToValueAtTime(0.68, time + 0.0015);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.062);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(bus);
      noise.start(time);
      noise.stop(time + 0.075);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, time);
      osc.frequency.exponentialRampToValueAtTime(125, time + 0.048);
      og.gain.setValueAtTime(0.0001, time);
      og.gain.linearRampToValueAtTime(0.35, time + 0.002);
      og.gain.exponentialRampToValueAtTime(0.0001, time + 0.052);
      osc.connect(og);
      og.connect(bus);
      osc.start(time);
      osc.stop(time + 0.06);
      return;
    }
  }
}

/**
 * Optional count-in pulse (clean wooden click, clearly distinct from the main theka).
 */
export function playCountInClick(
  ctx: AudioContext,
  destination: AudioNode,
  time: number,
  isFirstBeat: boolean
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  const freq = isFirstBeat ? 1120 : 820;
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.65, time + 0.04);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(isFirstBeat ? 0.36 : 0.24, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(time);
  osc.stop(time + 0.065);
}

/**
 * Warm plucked Web Audio Tanpura synthesizer (strictly optional — OFF by default).
 * Cycles through the 4 classical drone strings: [Pa/Ma/Ni (low), Sa, Sa, Sa (low)].
 */
export class TanpuraDroneSynth {
  private ctx: AudioContext | null = null;
  private destination: AudioNode | null = null;
  private timer: number | null = null;
  private isRunning = false;
  private stringIndex = 0;
  private saFreqHz = 261.63;
  private firstString: TanpuraString = 'Pa';
  private nextPluckTime = 0;
  private activeNodes: Set<AudioNode> = new Set();

  public start(
    ctx: AudioContext,
    destination: AudioNode,
    saFreqHz: number,
    firstString: TanpuraString
  ): void {
    this.ctx = ctx;
    this.destination = destination;
    this.saFreqHz = saFreqHz;
    this.firstString = firstString;

    if (this.isRunning) return;
    this.isRunning = true;
    this.stringIndex = 0;
    this.nextPluckTime = ctx.currentTime + 0.05;

    this.timer = window.setInterval(() => {
      this.scheduleAhead();
    }, 100);
  }

  public updateTuning(saFreqHz: number, firstString: TanpuraString): void {
    this.saFreqHz = saFreqHz;
    this.firstString = firstString;
  }

  public stop(): void {
    this.isRunning = false;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.activeNodes.clear();
  }

  private getStringFreq(idx: number): number {
    // Low octave Sa anchored comfortably in the vocal/bansuri drone range (130–220 Hz)
    let lowSa = this.saFreqHz / 2;
    while (lowSa > 205) lowSa /= 2;
    while (lowSa < 110) lowSa *= 2;
    const midSa = lowSa * 2;

    if (idx === 0) {
      if (this.firstString === 'Pa') return lowSa * 1.5; // Just fifth (Pa)
      if (this.firstString === 'Ma') return lowSa * (4 / 3); // Just fourth (Ma)
      return lowSa * (15 / 8); // Shuddha Ni
    }
    if (idx === 1 || idx === 2) return midSa;
    return lowSa;
  }

  private scheduleAhead(): void {
    if (!this.isRunning || !this.ctx || !this.destination) return;
    const lookahead = 0.25;
    while (this.nextPluckTime < this.ctx.currentTime + lookahead) {
      const idx = this.stringIndex % 4;
      const freq = this.getStringFreq(idx);
      this.pluckString(this.ctx, this.destination, freq, this.nextPluckTime, idx === 3 ? 0.28 : 0.22);

      // Traditional asymmetric pluck rhythm: Pa/Ma/Ni -> pause -> Sa -> Sa -> Kharaj Sa
      const spacing = idx === 3 ? 1.55 : idx === 0 ? 1.35 : 0.98;
      this.nextPluckTime += spacing;
      this.stringIndex = (this.stringIndex + 1) % 4;
    }
  }

  private pluckString(
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    time: number,
    level: number
  ): void {
    const duration = 4.2;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc3.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.0022, time); // Gentle jawari beating shimmer
    osc3.frequency.setValueAtTime(freq * 2.0, time);

    const osc1Mix = ctx.createGain();
    const osc2Mix = ctx.createGain();
    const osc3Mix = ctx.createGain();
    osc1Mix.gain.setValueAtTime(0.32, time);
    osc2Mix.gain.setValueAtTime(0.45, time);
    osc3Mix.gain.setValueAtTime(0.18, time);

    // Jawari resonant filter bloom (characteristic tanpura overtone sweep)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2, time);
    filter.frequency.setValueAtTime(freq * 1.6, time);
    filter.frequency.exponentialRampToValueAtTime(Math.min(2800, freq * 8.5), time + 0.42);
    filter.frequency.exponentialRampToValueAtTime(freq * 2.1, time + duration);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.linearRampToValueAtTime(level, time + 0.09);
    amp.gain.exponentialRampToValueAtTime(level * 0.55, time + 1.2);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc1.connect(osc1Mix);
    osc2.connect(osc2Mix);
    osc3.connect(osc3Mix);
    osc1Mix.connect(filter);
    osc2Mix.connect(filter);
    osc3Mix.connect(filter);
    filter.connect(amp);
    amp.connect(destination);

    this.activeNodes.add(amp);
    osc1.start(time);
    osc2.start(time);
    osc3.start(time);
    osc1.stop(time + duration + 0.05);
    osc2.stop(time + duration + 0.05);
    osc3.stop(time + duration + 0.05);

    osc1.onended = () => {
      this.activeNodes.delete(amp);
    };
  }
}
