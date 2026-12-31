export interface AnchorSampleSpec {
  id: string;
  filename: string;
  url: string;
  swara: string;
  label: string;
  western: string;
  midi: number;
  frequency: number;
}

export const ANCHOR_SAMPLES: AnchorSampleSpec[] = [
  { id: 'pa_mandhra', filename: 'pa_mandhra.mp3', url: '/audio/flute/pa_mandhra.mp3', swara: '.P', label: 'Mandra Pa', western: 'D4', midi: 62, frequency: 293.66 },
  { id: 'dha_mandhra', filename: 'dha_mandhra.mp3', url: '/audio/flute/dha_mandhra.mp3', swara: '.D', label: 'Mandra Dha', western: 'E4', midi: 64, frequency: 329.63 },
  { id: 'sa', filename: 'sa.mp3', url: '/audio/flute/sa.mp3', swara: 'S', label: 'Madhya Sa', western: 'G4', midi: 67, frequency: 392.0 },
  { id: 'ga', filename: 'ga.mp3', url: '/audio/flute/ga.mp3', swara: 'G', label: 'Madhya Ga', western: 'B4', midi: 71, frequency: 493.88 },
  { id: 'pa', filename: 'pa.mp3', url: '/audio/flute/pa.mp3', swara: 'P', label: 'Madhya Pa', western: 'D5', midi: 74, frequency: 587.33 },
  { id: 'dha', filename: 'dha.mp3', url: '/audio/flute/dha.mp3', swara: 'D', label: 'Madhya Dha', western: 'E5', midi: 76, frequency: 659.26 },
  { id: 'sa_taar', filename: 'sa_taar.mp3', url: '/audio/flute/sa_taar.mp3', swara: "S'", label: 'Taar Sa', western: 'G5', midi: 79, frequency: 783.99 },
  { id: 'ga_taar', filename: 'ga_taar.mp3', url: '/audio/flute/ga_taar.mp3', swara: "G'", label: 'Taar Ga', western: 'B5', midi: 83, frequency: 987.77 },
  { id: 'pa_taar', filename: 'pa_taar.mp3', url: '/audio/flute/pa_taar.mp3', swara: "P'", label: 'Taar Pa', western: 'D6', midi: 86, frequency: 1174.66 },
];

export type AudioEngineMode = 'loading' | 'real' | 'partial' | 'synth';

export interface FluteEngineStatus {
  mode: AudioEngineMode;
  loadedCount: number;
  totalCount: number;
  loadedFilenames: string[];
  missingFilenames: string[];
  isLocalOverride: boolean;
}

interface ActiveVoice {
  stop: (releaseSec?: number) => void;
}

interface PreparedSample {
  spec: AnchorSampleSpec;
  buffer: AudioBuffer;
  loopBuffer: AudioBuffer;
  loopStartSec: number;
  loopEndSec: number;
  isLocal: boolean;
}

const DEFAULT_REVERB_WET = 0.15;
const DEFAULT_VOLUME = 0.8;

/**
 * Generates a subtle, warm room impulse response entirely client-side
 * so we have zero external audio asset dependencies for reverb.
 */
function createImpulseResponse(ctx: AudioContext, durationSec = 1.6, decay = 2.8): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      // Gentle one-pole lowpass noise so tails sound woody/warm rather than metallic
      const white = Math.random() * 2 - 1;
      last = last * 0.62 + white * 0.38;
      channelData[i] = last * env * 0.55;
    }
  }
  return impulse;
}

/**
 * Builds a copy of an AudioBuffer with an equal-power crossfade baked across
 * the loop seam (20% to 80% of buffer duration) so sustained notes loop seamlessly.
 */
function createSeamlessLoopBuffer(ctx: AudioContext, raw: AudioBuffer): {
  loopBuffer: AudioBuffer;
  loopStartSec: number;
  loopEndSec: number;
} {
  const totalLen = raw.length;
  const sampleRate = raw.sampleRate;
  const loopStart = Math.floor(totalLen * 0.2);
  const loopEnd = Math.floor(totalLen * 0.8);
  const loopSpan = loopEnd - loopStart;

  if (loopSpan < Math.floor(sampleRate * 0.12)) {
    return {
      loopBuffer: raw,
      loopStartSec: Math.max(0, loopStart / sampleRate),
      loopEndSec: Math.max(0.05, loopEnd / sampleRate),
    };
  }

  const fadeLen = Math.min(Math.floor(sampleRate * 0.09), Math.floor(loopSpan * 0.25));
  const out = ctx.createBuffer(raw.numberOfChannels, raw.length, sampleRate);

  for (let ch = 0; ch < raw.numberOfChannels; ch++) {
    const src = raw.getChannelData(ch);
    const dst = out.getChannelData(ch);
    dst.set(src);

    // Equal-power crossfade blending audio approaching loopEnd with audio preceding loopStart
    for (let i = 0; i < fadeLen; i++) {
      const progress = i / fadeLen;
      const gainOut = Math.cos(progress * Math.PI * 0.5);
      const gainIn = Math.sin(progress * Math.PI * 0.5);
      const endIdx = loopEnd - fadeLen + i;
      const preStartIdx = Math.max(0, loopStart - fadeLen + i);
      dst[endIdx] = src[endIdx] * gainOut + src[preStartIdx] * gainIn;
    }
  }

  return {
    loopBuffer: out,
    loopStartSec: loopStart / sampleRate,
    loopEndSec: loopEnd / sampleRate,
  };
}

function createNoiseBuffer(ctx: AudioContext, durationSec = 2): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const buf = ctx.createBuffer(1, length, sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

class BansuriAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private breathNoiseBuffer: AudioBuffer | null = null;

  private samples = new Map<string, PreparedSample>();
  private activeVoices = new Set<ActiveVoice>();
  private preloadPromise: Promise<FluteEngineStatus> | null = null;
  private hasAttemptedPreload = false;

  private volume = DEFAULT_VOLUME;
  private reverbWet = DEFAULT_REVERB_WET;

  private listeners = new Set<(status: FluteEngineStatus) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.volume;

      const dry = ctx.createGain();
      const wet = ctx.createGain();
      dry.gain.value = 1 - this.reverbWet * 0.45;
      wet.gain.value = this.reverbWet;

      const convolver = ctx.createConvolver();
      convolver.buffer = createImpulseResponse(ctx);

      dry.connect(master);
      convolver.connect(wet);
      wet.connect(master);
      master.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.dryGain = dry;
      this.wetGain = wet;
      this.convolver = convolver;
      this.breathNoiseBuffer = createNoiseBuffer(ctx, 2.0);
    }
    return this.ctx;
  }

  public async resume(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejections if triggered without gesture
      }
    }
  }

  public getStatus(): FluteEngineStatus {
    const loadedFilenames: string[] = [];
    const missingFilenames: string[] = [];
    let isLocalOverride = false;

    for (const spec of ANCHOR_SAMPLES) {
      const loaded = this.samples.get(spec.id);
      if (loaded) {
        loadedFilenames.push(spec.filename);
        if (loaded.isLocal) isLocalOverride = true;
      } else {
        missingFilenames.push(spec.filename);
      }
    }

    let mode: AudioEngineMode = 'synth';
    if (!this.hasAttemptedPreload && this.preloadPromise) {
      mode = 'loading';
    } else if (loadedFilenames.length === ANCHOR_SAMPLES.length) {
      mode = 'real';
    } else if (loadedFilenames.length > 0) {
      mode = 'partial';
    } else {
      mode = 'synth';
    }

    return {
      mode,
      loadedCount: loadedFilenames.length,
      totalCount: ANCHOR_SAMPLES.length,
      loadedFilenames,
      missingFilenames,
      isLocalOverride,
    };
  }

  public subscribe(listener: (status: FluteEngineStatus) => void): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitStatus() {
    const snapshot = this.getStatus();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public setVolume(next: number) {
    const clamped = Math.max(0, Math.min(1, next));
    this.volume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.02);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setReverbWet(next: number) {
    const clamped = Math.max(0, Math.min(0.65, next));
    this.reverbWet = clamped;
    if (this.wetGain && this.dryGain && this.ctx) {
      this.wetGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
      this.dryGain.gain.setTargetAtTime(1 - clamped * 0.45, this.ctx.currentTime, 0.03);
    }
  }

  public getReverbWet(): number {
    return this.reverbWet;
  }

  public async preload(): Promise<FluteEngineStatus> {
    if (this.preloadPromise) return this.preloadPromise;

    const ctx = this.ensureContext();
    if (!ctx) {
      this.hasAttemptedPreload = true;
      this.emitStatus();
      return this.getStatus();
    }

    this.preloadPromise = (async () => {
      this.emitStatus();
      await Promise.all(
        ANCHOR_SAMPLES.map(async (spec) => {
          // Do not overwrite user-loaded local file overrides
          if (this.samples.get(spec.id)?.isLocal) return;
          try {
            const response = await fetch(spec.url);
            if (!response.ok) return;
            const contentType = response.headers.get('content-type') || '';
            // Guard against SPA HTML fallback returning 200 OK for missing mp3s
            if (contentType.includes('text/html')) return;

            const arrayBuffer = await response.arrayBuffer();
            if (arrayBuffer.byteLength < 512) return;

            const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
            const loopInfo = createSeamlessLoopBuffer(ctx, decoded);
            this.samples.set(spec.id, {
              spec,
              buffer: decoded,
              loopBuffer: loopInfo.loopBuffer,
              loopStartSec: loopInfo.loopStartSec,
              loopEndSec: loopInfo.loopEndSec,
              isLocal: false,
            });
          } catch {
            // Gracefully fall back to preview synth for any unavailable file
          }
        })
      );

      this.hasAttemptedPreload = true;
      this.emitStatus();
      return this.getStatus();
    })();

    return this.preloadPromise;
  }

  public async loadLocalFiles(files: FileList | File[]): Promise<{
    matched: string[];
    unmatched: string[];
  }> {
    const ctx = this.ensureContext();
    if (!ctx) return { matched: [], unmatched: [] };
    await this.resume();

    const matched: string[] = [];
    const unmatched: string[] = [];

    for (const file of Array.from(files)) {
      const lower = file.name.toLowerCase().trim();
      const spec = ANCHOR_SAMPLES.find((s) => s.filename.toLowerCase() === lower);
      if (!spec) {
        unmatched.push(file.name);
        continue;
      }

      try {
        const arrayBuffer = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        const loopInfo = createSeamlessLoopBuffer(ctx, decoded);
        this.samples.set(spec.id, {
          spec,
          buffer: decoded,
          loopBuffer: loopInfo.loopBuffer,
          loopStartSec: loopInfo.loopStartSec,
          loopEndSec: loopInfo.loopEndSec,
          isLocal: true,
        });
        matched.push(spec.filename);
      } catch {
        unmatched.push(file.name);
      }
    }

    this.hasAttemptedPreload = true;
    this.emitStatus();
    return { matched, unmatched };
  }

  public clearLocalOverrides() {
    for (const [key, val] of this.samples.entries()) {
      if (val.isLocal) {
        this.samples.delete(key);
      }
    }
    this.preloadPromise = null;
    this.hasAttemptedPreload = false;
    void this.preload();
  }

  private pickNearestSample(targetMidi: number): PreparedSample | null {
    let best: PreparedSample | null = null;
    let bestDist = Infinity;

    this.samples.forEach((sample) => {
      const dist = Math.abs(targetMidi - sample.spec.midi);
      if (dist < bestDist) {
        bestDist = dist;
        best = sample;
      }
    });

    return best;
  }

  private connectOutput(node: AudioNode) {
    if (this.dryGain) node.connect(this.dryGain);
    if (this.convolver) node.connect(this.convolver);
  }

  /**
   * Triggers a single note at the target MIDI pitch for durationSec seconds.
   * Uses the nearest recorded G Bass sample with pitch shifting and seamless loop sustain,
   * or falls back seamlessly to a warm breathy Web Audio bansuri synthesizer.
   */
  public playNote(targetMidi: number, durationSec: number, blowing: 'soft' | 'medium' | 'strong' = 'medium'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    // Gently release overlapping voices to mimic monophonic bansuri phrasing
    this.stopAll(0.055);

    const now = ctx.currentTime;
    const attack = blowing === 'soft' ? 0.024 : 0.018;
    const release = blowing === 'soft' ? 0.078 : 0.062;
    const safeDuration = Math.max(0.08, durationSec);
    const sample = this.pickNearestSample(targetMidi);

    if (sample) {
      const rate = Math.pow(2, (targetMidi - sample.spec.midi) / 12);
      const effectiveDur = sample.buffer.duration / rate;
      const needsLoop = safeDuration + release > effectiveDur * 0.92;

      const source = ctx.createBufferSource();
      source.buffer = needsLoop ? sample.loopBuffer : sample.buffer;
      source.playbackRate.value = rate;

      if (needsLoop) {
        source.loop = true;
        source.loopStart = sample.loopStartSec;
        source.loopEnd = sample.loopEndSec;
      }

      // Subtle brightness shading based on breath octave
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = blowing === 'soft' ? 2800 : blowing === 'strong' ? 6800 : 4800;

      const env = ctx.createGain();
      const peakGain = blowing === 'soft' ? 0.85 : blowing === 'strong' ? 0.98 : 0.92;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peakGain, now + attack);
      env.gain.setValueAtTime(peakGain, now + safeDuration);
      env.gain.linearRampToValueAtTime(0.0001, now + safeDuration + release);

      source.connect(filter);
      filter.connect(env);
      this.connectOutput(env);

      source.start(now);
      source.stop(now + safeDuration + release + 0.04);

      const voice: ActiveVoice = {
        stop: (rel = 0.055) => {
          const t = ctx.currentTime;
          try {
            env.gain.cancelScheduledValues(t);
            env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
            env.gain.linearRampToValueAtTime(0.0001, t + rel);
            source.stop(t + rel + 0.02);
          } catch {
            // Source already stopped
          }
          this.activeVoices.delete(voice);
        },
      };

      this.activeVoices.add(voice);
      source.onended = () => {
        this.activeVoices.delete(voice);
      };
      return;
    }

    // Fallback: warm breathy Web Audio bamboo flute synthesizer
    this.playSynthFlute(ctx, targetMidi, safeDuration, attack, release, blowing);
  }

  private playSynthFlute(
    ctx: AudioContext,
    targetMidi: number,
    durationSec: number,
    attack: number,
    release: number,
    blowing: 'soft' | 'medium' | 'strong'
  ) {
    const now = ctx.currentTime;
    const freq = 440 * Math.pow(2, (targetMidi - 69) / 12);

    // Primary flute body (pure fundamental + soft 2nd & 3rd woody harmonics)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = blowing === 'strong' ? 0.16 : blowing === 'medium' ? 0.11 : 0.06;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, now);

    const osc3Gain = ctx.createGain();
    osc3Gain.gain.value = blowing === 'strong' ? 0.05 : 0.02;

    // Gentle expressive vibrato arriving after initial breath onset
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 4.6;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.setValueAtTime(0, now);
    lfoDepth.gain.linearRampToValueAtTime(freq * 0.0045, now + Math.min(0.28, durationSec * 0.45));
    lfo.connect(lfoDepth);
    lfoDepth.connect(osc1.frequency);
    lfoDepth.connect(osc2.frequency);

    // Subtle filtered bamboo breath air noise
    let noiseSrc: AudioBufferSourceNode | null = null;
    const noiseGain = ctx.createGain();
    if (this.breathNoiseBuffer) {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.breathNoiseBuffer;
      noiseSrc.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = Math.min(4200, freq * 1.45);
      noiseFilter.Q.value = 2.6;

      const breathLevel = blowing === 'strong' ? 0.08 : blowing === 'medium' ? 0.055 : 0.04;
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.linearRampToValueAtTime(breathLevel * 1.4, now + attack * 0.9);
      noiseGain.gain.linearRampToValueAtTime(breathLevel, now + attack + 0.06);
      noiseGain.gain.setValueAtTime(breathLevel, now + durationSec);
      noiseGain.gain.linearRampToValueAtTime(0.0001, now + durationSec + release);

      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      this.connectOutput(noiseGain);
      noiseSrc.start(now);
      noiseSrc.stop(now + durationSec + release + 0.05);
    }

    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = blowing === 'soft' ? Math.max(900, freq * 3) : Math.min(5800, freq * 5.2);

    const env = ctx.createGain();
    const peakGain = blowing === 'soft' ? 0.28 : blowing === 'strong' ? 0.34 : 0.31;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + attack);
    env.gain.setValueAtTime(peakGain * 0.94, now + durationSec);
    env.gain.linearRampToValueAtTime(0.0001, now + durationSec + release);

    osc1.connect(warmFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(warmFilter);
    osc3.connect(osc3Gain);
    osc3Gain.connect(warmFilter);
    warmFilter.connect(env);
    this.connectOutput(env);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    lfo.start(now);

    const endTime = now + durationSec + release + 0.05;
    osc1.stop(endTime);
    osc2.stop(endTime);
    osc3.stop(endTime);
    lfo.stop(endTime);

    const voice: ActiveVoice = {
      stop: (rel = 0.055) => {
        const t = ctx.currentTime;
        try {
          env.gain.cancelScheduledValues(t);
          env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
          env.gain.linearRampToValueAtTime(0.0001, t + rel);
          noiseGain.gain.cancelScheduledValues(t);
          noiseGain.gain.setValueAtTime(Math.max(0.0001, noiseGain.gain.value), t);
          noiseGain.gain.linearRampToValueAtTime(0.0001, t + rel);
          osc1.stop(t + rel + 0.02);
          osc2.stop(t + rel + 0.02);
          osc3.stop(t + rel + 0.02);
          lfo.stop(t + rel + 0.02);
          noiseSrc?.stop(t + rel + 0.02);
        } catch {
          // Already stopped
        }
        this.activeVoices.delete(voice);
      },
    };

    this.activeVoices.add(voice);
    osc1.onended = () => {
      this.activeVoices.delete(voice);
    };
  }

  public stopAll(releaseSec = 0.055) {
    Array.from(this.activeVoices).forEach((v) => v.stop(releaseSec));
  }
}

export const fluteEngine = new BansuriAudioEngine();
