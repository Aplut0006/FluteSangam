import { fluteEngine } from './fluteEngine';

/**
 * All 23 Raga page SWARA_FREQS tables use C4 (261.63 Hz = MIDI 60) as Sa,
 * while the recorded G Bass bansuri samples in /public/audio/flute/
 * are tuned to G4 (392.00 Hz = MIDI 67) as Sa (+7 semitones).
 */
const C4_TO_G_BASS_SEMITONES = 7;

export function cScaleFreqToGBassMidi(freqHz: number): number {
  const cScaleMidi = Math.round(69 + 12 * Math.log2(Math.max(20, freqHz) / 440));
  return cScaleMidi + C4_TO_G_BASS_SEMITONES;
}

export function getBlowingForMidi(midi: number): 'soft' | 'medium' | 'strong' {
  if (midi <= 66) return 'soft';
  if (midi >= 79) return 'strong';
  return 'medium';
}

let activeRunId = 0;

export function cancelActiveFluteSequence(): void {
  activeRunId += 1;
}

export async function ensureFluteSamplesLoaded(): Promise<void> {
  await fluteEngine.resume();
  const status = fluteEngine.getStatus();
  if (status.loadedCount < status.totalCount && status.mode !== 'real') {
    await fluteEngine.preload();
  }
}

export function exactFreqToMidi(freqHz: number): number {
  return 69 + 12 * Math.log2(Math.max(20, freqHz) / 440);
}

export function playFluteFreqNow(freqHz: number, durationSec = 0.85, exactPitch = false): void {
  const midi = exactPitch ? exactFreqToMidi(freqHz) : cScaleFreqToGBassMidi(freqHz);
  fluteEngine.playNote(midi, durationSec, getBlowingForMidi(Math.round(midi)));
}

export async function playFluteFreq(
  freqHz: number,
  durationSec = 0.85,
  onStart?: () => void,
  onEnd?: () => void,
  registerTimeout?: (id: number) => void
): Promise<void> {
  const myRun = ++activeRunId;
  fluteEngine.stopAll(0.05);
  await ensureFluteSamplesLoaded();
  if (activeRunId !== myRun) return;

  playFluteFreqNow(freqHz, durationSec, false);
  onStart?.();
  if (onEnd) {
    const tId = window.setTimeout(() => {
      if (activeRunId !== myRun) return;
      onEnd();
    }, Math.max(80, durationSec * 1000));
    registerTimeout?.(tId);
  }
}

export async function playFluteExactFreq(
  freqHz: number,
  durationSec = 0.85,
  onStart?: () => void,
  onEnd?: () => void,
  registerTimeout?: (id: number) => void
): Promise<void> {
  const myRun = ++activeRunId;
  fluteEngine.stopAll(0.05);
  await ensureFluteSamplesLoaded();
  if (activeRunId !== myRun) return;

  playFluteFreqNow(freqHz, durationSec, true);
  onStart?.();
  if (onEnd) {
    const tId = window.setTimeout(() => {
      if (activeRunId !== myRun) return;
      onEnd();
    }, Math.max(80, durationSec * 1000));
    registerTimeout?.(tId);
  }
}

export async function playFluteSustainedExactFreq(
  freqHz: number,
  maxDurationSec = 120,
  onStart?: () => void
): Promise<boolean> {
  const myRun = ++activeRunId;
  fluteEngine.stopAll(0.05);
  await ensureFluteSamplesLoaded();
  if (activeRunId !== myRun) return false;

  playFluteFreqNow(freqHz, maxDurationSec, true);
  onStart?.();
  return true;
}

export function stopFlutePlayback(releaseSec = 0.055): void {
  activeRunId += 1;
  fluteEngine.stopAll(releaseSec);
}

export interface FluteSequenceStep {
  freqHz: number | null;
  durationSec: number;
  stepSec: number;
  onStart?: () => void;
}

export async function playFluteSequence(
  steps: FluteSequenceStep[],
  options?: {
    leadInMs?: number;
    tailMs?: number;
    exactPitch?: boolean;
    onComplete?: () => void;
    registerTimeout?: (id: number) => void;
  }
): Promise<void> {
  const myRun = ++activeRunId;
  const exactPitch = options?.exactPitch ?? false;
  fluteEngine.stopAll(0.05);
  await ensureFluteSamplesLoaded();
  if (activeRunId !== myRun) return;

  let elapsedMs = options?.leadInMs ?? 40;
  for (const step of steps) {
    const startDelay = elapsedMs;
    const tId = window.setTimeout(() => {
      if (activeRunId !== myRun) return;
      if (step.freqHz !== null) {
        playFluteFreqNow(step.freqHz, step.durationSec, exactPitch);
      } else {
        fluteEngine.stopAll(0.05);
      }
      step.onStart?.();
    }, startDelay);
    options?.registerTimeout?.(tId);
    elapsedMs += Math.max(0.05, step.stepSec) * 1000;
  }

  const endId = window.setTimeout(() => {
    if (activeRunId !== myRun) return;
    options?.onComplete?.();
  }, elapsedMs + (options?.tailMs ?? 120));
  options?.registerTimeout?.(endId);
}

export async function playFluteExactSequence(
  steps: FluteSequenceStep[],
  options?: {
    leadInMs?: number;
    tailMs?: number;
    onComplete?: () => void;
    registerTimeout?: (id: number) => void;
  }
): Promise<void> {
  return playFluteSequence(steps, { ...options, exactPitch: true });
}
