import {
  BOL_ROUTING,
  TABLA_SAMPLE_BASE_URL,
  TABLA_SAMPLE_KEYS,
  TAAL_BY_ID,
  getPitchOption,
  getSaFrequencyHz,
} from './taals';
import {
  TanpuraDroneSynth,
  playCountInClick,
  playSynthTablaSample,
} from './tablaSynth';
import type {
  BolEvent,
  EngineCallbacks,
  RiyazSettings,
  SampleLoadState,
  SampleRouteLayer,
  ScheduledBeatEvent,
  TablaSampleKey,
  TaalDef,
} from './types';

interface ScheduledCursorEvent {
  time: number;
  matraIndex: number;
  subIndex: number;
  subCount: number;
  avartan: number;
  passIndex: number;
  bpm: number;
  isCountIn: boolean;
  isSam: boolean;
  isKhali: boolean;
  nextRiseInAvartans: number | null;
}

const LOOKAHEAD_INTERVAL_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.11;
const MAX_BPM = 300;
const MIN_BPM = 30;

export class RiyazAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dayanGain: GainNode | null = null;
  private bayanGain: GainNode | null = null;
  private tanpuraGain: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;

  private buffers = new Map<TablaSampleKey, AudioBuffer>();
  private failedKeys = new Set<TablaSampleKey>();
  private loadPromise: Promise<void> | null = null;
  private isLoadingSamples = false;

  private settings: RiyazSettings;
  private callbacks: EngineCallbacks;
  private tanpura = new TanpuraDroneSynth();

  private isPlaying = false;
  private startGeneration = 0;
  private schedulerTimer: number | null = null;
  private rafId: number | null = null;
  private uiQueue: ScheduledCursorEvent[] = [];

  // Scheduler musical state
  private nextMatraTime = 0;
  private countInRemaining = 0;
  private countInTotal = 0;
  private currentMatraIndex = 0;
  private currentPassIndex = 0; // 0 or 1 in Dugun
  private currentAvartan = 1;
  private avartansSinceRise = 0;
  private currentBpm = 120;
  private activeTaalId: RiyazSettings['taalId'];

  constructor(initialSettings: RiyazSettings, callbacks: EngineCallbacks = {}) {
    this.settings = this.cloneSettings(initialSettings);
    this.activeTaalId = initialSettings.taalId;
    this.currentBpm = this.clampBpm(initialSettings.bpm);
    this.callbacks = callbacks;
  }

  private cloneSettings(s: RiyazSettings): RiyazSettings {
    return {
      ...s,
      autoRise: { ...s.autoRise },
      mixer: { ...s.mixer },
    };
  }

  private clampBpm(bpm: number): number {
    if (!Number.isFinite(bpm)) return 120;
    return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm)));
  }

  private getSampleState(): SampleLoadState {
    const loadedKeys = TABLA_SAMPLE_KEYS.filter((k) => this.buffers.has(k));
    return {
      loaded: loadedKeys.length,
      total: TABLA_SAMPLE_KEYS.length,
      loadedKeys,
      failedKeys: Array.from(this.failedKeys),
      isLoading: this.isLoadingSamples,
    };
  }

  private emitSampleState(): void {
    this.callbacks.onSampleStateChange?.(this.getSampleState());
  }

  private configureAudioSession(): void {
    if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
      try {
        (navigator as unknown as { audioSession: { type: string } }).audioSession.type =
          'playback';
      } catch {
        // Ignore on browsers where audioSession.type is read-only or unsupported
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      this.configureAudioSession();
      const ctx = new AudioCtx({ latencyHint: 'interactive' });

      // Master safety limiter prevents clipping when Dayan, Bayan, and Tanpura combine
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-3.0, ctx.currentTime);
      limiter.knee.setValueAtTime(10, ctx.currentTime);
      limiter.ratio.setValueAtTime(12, ctx.currentTime);
      limiter.attack.setValueAtTime(0.003, ctx.currentTime);
      limiter.release.setValueAtTime(0.12, ctx.currentTime);

      const masterGain = ctx.createGain();
      const dayanGain = ctx.createGain();
      const bayanGain = ctx.createGain();
      const tanpuraGain = ctx.createGain();

      dayanGain.connect(masterGain);
      bayanGain.connect(masterGain);
      tanpuraGain.connect(masterGain);
      masterGain.connect(limiter);
      limiter.connect(ctx.destination);

      this.ctx = ctx;
      this.limiter = limiter;
      this.masterGain = masterGain;
      this.dayanGain = dayanGain;
      this.bayanGain = bayanGain;
      this.tanpuraGain = tanpuraGain;

      this.applyMixerGains(true);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Resume may require direct user gesture
      });
    }

    return this.ctx;
  }

  private applyMixerGains(immediate = false): void {
    if (!this.ctx || !this.masterGain || !this.dayanGain || !this.bayanGain || !this.tanpuraGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const ramp = immediate ? 0.005 : 0.03;
    const { master, dayan, bayan, tanpura } = this.settings.mixer;

    const setSmooth = (param: AudioParam, value: number) => {
      const clamped = Math.max(0, Math.min(1.5, value));
      param.cancelScheduledValues(now);
      param.setValueAtTime(param.value, now);
      param.linearRampToValueAtTime(clamped, now + ramp);
    };

    setSmooth(this.masterGain.gain, master);
    setSmooth(this.dayanGain.gain, dayan);
    setSmooth(this.bayanGain.gain, bayan);
    setSmooth(this.tanpuraGain.gain, this.settings.tanpuraEnabled ? tanpura : 0);
  }

  /**
   * Lazily fetches and decodes the 9 static tabla .m4a samples from /audio/tabla/.
   * Missing or unreadable files are tracked silently so per-file synth fallback engages with zero errors.
   */
  public preloadSamples(): Promise<void> {
    if (this.loadPromise) return this.loadPromise;

    const ctx = this.ensureContext();
    if (!ctx) return Promise.resolve();

    this.isLoadingSamples = true;
    this.emitSampleState();

    this.loadPromise = (async () => {
      await Promise.all(
        TABLA_SAMPLE_KEYS.map(async (key) => {
          const url = `${TABLA_SAMPLE_BASE_URL}${key}.m4a`;
          try {
            const response = await fetch(url, { cache: 'default' });
            if (!response.ok) {
              this.failedKeys.add(key);
              return;
            }
            const arrayBuffer = await response.arrayBuffer();
            // Reject HTML SPA fallback responses returned with 200 status
            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('text/html') || arrayBuffer.byteLength < 128) {
              this.failedKeys.add(key);
              return;
            }
            const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
            this.buffers.set(key, decoded);
            this.failedKeys.delete(key);
          } catch {
            this.failedKeys.add(key);
          }
        })
      );

      this.isLoadingSamples = false;
      this.emitSampleState();
    })();

    return this.loadPromise;
  }

  public updateSettings(next: RiyazSettings): void {
    const prev = this.settings;
    this.settings = this.cloneSettings(next);
    this.currentBpm = this.clampBpm(next.bpm);

    // Handle taal change while running without crashing cursor index
    if (next.taalId !== this.activeTaalId) {
      this.activeTaalId = next.taalId;
      this.currentMatraIndex = 0;
      this.currentPassIndex = 0;
      this.avartansSinceRise = 0;
      this.currentAvartan = 1;
    }

    // Reset rise countdown if auto-rise was toggled ON or interval/target changed
    if (
      next.autoRise.enabled &&
      (!prev.autoRise.enabled ||
        next.autoRise.everyAvartans !== prev.autoRise.everyAvartans)
    ) {
      this.avartansSinceRise = 0;
    }

    this.applyMixerGains(false);

    // Sync optional Tanpura drone cleanly
    if (this.isPlaying && this.ctx && this.tanpuraGain) {
      const saFreq = getSaFrequencyHz(next.sa, next.cents);
      if (next.tanpuraEnabled) {
        this.tanpura.start(this.ctx, this.tanpuraGain, saFreq, next.tanpuraString);
        this.tanpura.updateTuning(saFreq, next.tanpuraString);
      } else {
        this.tanpura.stop();
      }
    } else if (!next.tanpuraEnabled) {
      this.tanpura.stop();
    }
  }

  public setCallbacks(callbacks: EngineCallbacks): void {
    this.callbacks = callbacks;
  }

  public async start(): Promise<boolean> {
    if (this.isPlaying) return true;

    this.configureAudioSession();
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Proceed gracefully; Web Audio queues until unlocked
      }
    }

    const token = ++this.startGeneration;

    // Begin loading samples; briefly wait (up to 600ms) on first start so Sam plays the real recording
    const preload = this.preloadSamples();
    if (
      this.settings.audioMode !== 'synth' &&
      this.buffers.size === 0 &&
      this.failedKeys.size < TABLA_SAMPLE_KEYS.length
    ) {
      await Promise.race([
        preload,
        new Promise<void>((resolve) => window.setTimeout(resolve, 600)),
      ]);
      if (token !== this.startGeneration) return false;
    }

    const taal = TAAL_BY_ID[this.settings.taalId];
    this.activeTaalId = taal.id;
    this.currentBpm = this.clampBpm(this.settings.bpm);
    this.currentMatraIndex = 0;
    this.currentPassIndex = 0;
    this.currentAvartan = 1;
    this.avartansSinceRise = 0;
    this.uiQueue = [];

    if (this.settings.countIn) {
      const firstVibhag = taal.vibhags[0] ?? 4;
      this.countInTotal = firstVibhag;
      this.countInRemaining = firstVibhag;
    } else {
      this.countInTotal = 0;
      this.countInRemaining = 0;
    }

    this.nextMatraTime = ctx.currentTime + 0.06;
    this.isPlaying = true;
    this.applyMixerGains(true);

    // Optional Tanpura drone starts ONLY when user explicitly toggled tanpuraEnabled ON
    if (this.settings.tanpuraEnabled && this.tanpuraGain) {
      const saFreq = getSaFrequencyHz(this.settings.sa, this.settings.cents);
      this.tanpura.start(ctx, this.tanpuraGain, saFreq, this.settings.tanpuraString);
    }

    this.schedulerTimer = window.setInterval(() => {
      this.schedulerTick();
    }, LOOKAHEAD_INTERVAL_MS);

    this.startUiLoop();
    return true;
  }

  public stop(): void {
    this.startGeneration += 1;
    this.isPlaying = false;

    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.tanpura.stop();
    this.uiQueue = [];
  }

  /**
   * Allows updating Tanpura live even when the tabla loop is stopped (optional preview).
   */
  public syncStandaloneTanpura(): void {
    if (!this.isPlaying) {
      this.tanpura.stop();
    }
  }

  public getPlaybackRateForLayer(layer: SampleRouteLayer): number {
    if (layer.pitchMode === 'unshifted') return 1.0;

    const pitchOption = getPitchOption(this.settings.sa);
    const totalSemitones =
      layer.pitchMode === 'dry'
        ? pitchOption.semitoneOffset * 0.25 + this.settings.cents / 100
        : pitchOption.semitoneOffset + this.settings.cents / 100;

    return Math.pow(2, totalSemitones / 12);
  }

  private getNextRiseCountdown(): number | null {
    const { autoRise } = this.settings;
    if (!autoRise.enabled) return null;
    if (this.currentBpm >= autoRise.targetBpm) return null;
    const interval = Math.max(1, Math.round(autoRise.everyAvartans));
    const remaining = interval - this.avartansSinceRise;
    return remaining > 0 ? remaining : interval;
  }

  private triggerLayer(
    ctx: AudioContext,
    layer: SampleRouteLayer,
    time: number,
    velocity: number
  ): void {
    const bus = layer.drum === 'dayan' ? this.dayanGain : this.bayanGain;
    if (!bus) return;

    const finalGain = Math.max(0.02, Math.min(1.5, layer.gain * velocity));
    const mode = this.settings.audioMode;
    const buffer = this.buffers.get(layer.sample);

    const shouldUseSample =
      mode === 'samples' ? Boolean(buffer) : mode === 'auto' ? Boolean(buffer) : false;

    if (shouldUseSample && buffer) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(this.getPlaybackRateForLayer(layer), time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(finalGain, time);
      source.connect(g);
      g.connect(bus);
      source.start(time);
      return;
    }

    if (mode === 'samples') {
      // Explicit Samples-only mode: do not substitute synth if file is missing
      return;
    }

    const saFreq = getSaFrequencyHz(this.settings.sa, this.settings.cents);
    playSynthTablaSample(ctx, bus, layer.sample, time, saFreq, finalGain);
  }

  private triggerBolEvent(
    ctx: AudioContext,
    ev: BolEvent,
    time: number,
    isSam: boolean,
    isKhali: boolean
  ): void {
    const layers = BOL_ROUTING[ev.bol];
    if (!layers) return;

    let velocity = ev.accent;
    if (isSam && this.settings.mixer.samEmphasis) {
      velocity *= 1.18;
    } else if (isKhali) {
      velocity *= 0.94;
    }

    for (const layer of layers) {
      this.triggerLayer(ctx, layer, time, velocity);
    }
  }

  private schedulerTick(): void {
    if (!this.isPlaying || !this.ctx) return;

    const ctx = this.ctx;
    const taal = TAAL_BY_ID[this.activeTaalId];

    // If tab was suspended/backgrounded and clock jumped far ahead, snap safely
    if (this.nextMatraTime < ctx.currentTime - 0.25) {
      this.nextMatraTime = ctx.currentTime + 0.04;
    }

    while (this.nextMatraTime < ctx.currentTime + SCHEDULE_AHEAD_SEC) {
      const matraDurationSec = 60 / this.currentBpm;

      if (this.countInRemaining > 0) {
        const beatNumber = this.countInTotal - this.countInRemaining;
        if (this.masterGain) {
          playCountInClick(ctx, this.masterGain, this.nextMatraTime, beatNumber === 0);
        }

        this.uiQueue.push({
          time: this.nextMatraTime,
          matraIndex: beatNumber,
          subIndex: 0,
          subCount: 1,
          avartan: 0,
          passIndex: 0,
          bpm: this.currentBpm,
          isCountIn: true,
          isSam: beatNumber === 0,
          isKhali: false,
          nextRiseInAvartans: this.getNextRiseCountdown(),
        });

        this.countInRemaining -= 1;
        this.nextMatraTime += matraDurationSec;
        continue;
      }

      const layakari = this.settings.layakari;
      const stepDurationSec = matraDurationSec / layakari;
      const matraIdx = this.currentMatraIndex % taal.matrasCount;
      const matraDef = taal.matras[matraIdx];
      const matraNum = matraDef.number;
      const sign = taal.signs[matraNum];
      const isSam = matraNum === 1;
      const isKhali = sign === '0';
      const subCount = matraDef.events.length;
      const nextRiseCountdown = this.getNextRiseCountdown();

      if (subCount === 0) {
        // Sustained rest matra (-): emit a silent UI highlight event locked to audio time
        this.uiQueue.push({
          time: this.nextMatraTime,
          matraIndex: matraIdx,
          subIndex: 0,
          subCount: 0,
          avartan: this.currentAvartan,
          passIndex: this.currentPassIndex,
          bpm: this.currentBpm,
          isCountIn: false,
          isSam: isSam && this.currentPassIndex === 0,
          isKhali,
          nextRiseInAvartans: nextRiseCountdown,
        });
      } else {
        matraDef.events.forEach((bolEv, subIndex) => {
          const eventTime = this.nextMatraTime + bolEv.offset * stepDurationSec;
          this.triggerBolEvent(
            ctx,
            bolEv,
            eventTime,
            isSam && subIndex === 0 && this.currentPassIndex === 0,
            isKhali && subIndex === 0
          );

          this.uiQueue.push({
            time: eventTime,
            matraIndex: matraIdx,
            subIndex,
            subCount,
            avartan: this.currentAvartan,
            passIndex: this.currentPassIndex,
            bpm: this.currentBpm,
            isCountIn: false,
            isSam: isSam && this.currentPassIndex === 0,
            isKhali,
            nextRiseInAvartans: nextRiseCountdown,
          });
        });
      }

      this.nextMatraTime += stepDurationSec;
      this.advanceCursor(taal);
    }
  }

  private advanceCursor(taal: TaalDef): void {
    this.currentMatraIndex += 1;

    if (this.currentMatraIndex >= taal.matrasCount) {
      this.currentMatraIndex = 0;

      if (this.settings.layakari === 2 && this.currentPassIndex === 0) {
        this.currentPassIndex = 1;
        return;
      }

      // Completed a full avartan
      this.currentPassIndex = 0;
      this.currentAvartan += 1;
      this.maybeAutoRiseTempo();
    }
  }

  private maybeAutoRiseTempo(): void {
    const { autoRise } = this.settings;
    if (!autoRise.enabled) return;

    const target = this.clampBpm(autoRise.targetBpm);
    if (this.currentBpm >= target) return;

    this.avartansSinceRise += 1;
    const interval = Math.max(1, Math.round(autoRise.everyAvartans));

    if (this.avartansSinceRise >= interval) {
      this.avartansSinceRise = 0;
      const nextBpm = Math.min(target, this.clampBpm(this.currentBpm + autoRise.incrementBpm));
      if (nextBpm !== this.currentBpm) {
        this.currentBpm = nextBpm;
        this.settings.bpm = nextBpm;
        this.callbacks.onTempoChange?.(nextBpm);
      }
    }
  }

  private startUiLoop(): void {
    const tick = () => {
      if (!this.isPlaying || !this.ctx) return;

      const now = this.ctx.currentTime + 0.012;
      let latest: ScheduledBeatEvent | null = null;

      while (this.uiQueue.length > 0 && this.uiQueue[0].time <= now) {
        latest = this.uiQueue.shift() ?? null;
      }

      if (latest) {
        this.callbacks.onBeat?.(latest);
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      const ctxToClose = this.ctx;
      this.ctx = null;
      this.masterGain = null;
      this.dayanGain = null;
      this.bayanGain = null;
      this.tanpuraGain = null;
      this.limiter = null;
      void ctxToClose.close().catch(() => {
        // Ignore close errors
      });
    }
  }
}
