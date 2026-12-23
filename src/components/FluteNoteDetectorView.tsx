import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Copy,
  Check,
  Trash2,
  Pause,
  Play,
  Radio,
  Music,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  Volume2,
} from 'lucide-react';
import { AppView } from '../types';

interface FluteNoteDetectorViewProps {
  onViewChange?: (view: AppView) => void;
}

interface FluteScaleOption {
  id: string;
  label: string;
  shortLabel: string;
  westernKey: string;
  rootMidi: number;
  octave: number;
  category: 'Deep Bass' | 'Bass' | 'Medium' | 'High';
  saFreq: number;
}

// True acoustic Madhya Sa pitches for Hindustani bansuris (A4 = 440 Hz)
// e.g. a 19" C Natural Medium bansuri sounds Madhya Sa at C5 (523.3 Hz), lowest note .P = G4 (392.0 Hz).
const FLUTE_SCALES: FluteScaleOption[] = [
  { id: 'C4', label: 'C Bass (Sa = C4)', shortLabel: 'C Bass', westernKey: 'C', rootMidi: 60, octave: 4, category: 'Deep Bass', saFreq: 261.63 },
  { id: 'C#4', label: 'C# Bass (Sa = C#4)', shortLabel: 'C# Bass', westernKey: 'C#', rootMidi: 61, octave: 4, category: 'Deep Bass', saFreq: 277.18 },
  { id: 'D4', label: 'D Bass (Sa = D4)', shortLabel: 'D Bass', westernKey: 'D', rootMidi: 62, octave: 4, category: 'Deep Bass', saFreq: 293.66 },
  { id: 'D#4', label: 'D# Bass (Sa = D#4)', shortLabel: 'D# Bass', westernKey: 'D#', rootMidi: 63, octave: 4, category: 'Deep Bass', saFreq: 311.13 },
  { id: 'E4', label: 'E Bass (Sa = E4)', shortLabel: 'E Bass', westernKey: 'E', rootMidi: 64, octave: 4, category: 'Bass', saFreq: 329.63 },
  { id: 'F4', label: 'F Bass (Sa = F4)', shortLabel: 'F Bass', westernKey: 'F', rootMidi: 65, octave: 4, category: 'Bass', saFreq: 349.23 },
  { id: 'F#4', label: 'F# Bass (Sa = F#4)', shortLabel: 'F# Bass', westernKey: 'F#', rootMidi: 66, octave: 4, category: 'Bass', saFreq: 369.99 },
  { id: 'G4', label: 'G Bass (Sa = G4)', shortLabel: 'G Bass', westernKey: 'G', rootMidi: 67, octave: 4, category: 'Bass', saFreq: 392.00 },
  { id: 'G#4', label: 'G# Bass (Sa = G#4)', shortLabel: 'G# Bass', westernKey: 'G#', rootMidi: 68, octave: 4, category: 'Bass', saFreq: 415.30 },
  { id: 'A4', label: 'A Bass (Sa = A4)', shortLabel: 'A Bass', westernKey: 'A', rootMidi: 69, octave: 4, category: 'Bass', saFreq: 440.00 },
  { id: 'A#4', label: 'A# Bass (Sa = A#4)', shortLabel: 'A# Bass', westernKey: 'A#', rootMidi: 70, octave: 4, category: 'Bass', saFreq: 466.16 },
  { id: 'B4', label: 'B Medium (Sa = B4)', shortLabel: 'B Med', westernKey: 'B', rootMidi: 71, octave: 4, category: 'Medium', saFreq: 493.88 },
  { id: 'C5', label: 'C Middle (Sa = C5)', shortLabel: 'C Mid', westernKey: 'C', rootMidi: 72, octave: 5, category: 'Medium', saFreq: 523.25 },
  { id: 'C#5', label: 'C# Middle (Sa = C#5)', shortLabel: 'C# Mid', westernKey: 'C#', rootMidi: 73, octave: 5, category: 'Medium', saFreq: 554.37 },
  { id: 'D5', label: 'D Middle (Sa = D5)', shortLabel: 'D Mid', westernKey: 'D', rootMidi: 74, octave: 5, category: 'Medium', saFreq: 587.33 },
  { id: 'D#5', label: 'D# Middle (Sa = D#5)', shortLabel: 'D# Mid', westernKey: 'D#', rootMidi: 75, octave: 5, category: 'Medium', saFreq: 622.25 },
  { id: 'E5', label: 'E High (Sa = E5)', shortLabel: 'E High', westernKey: 'E', rootMidi: 76, octave: 5, category: 'High', saFreq: 659.25 },
  { id: 'F5', label: 'F High (Sa = F5)', shortLabel: 'F High', westernKey: 'F', rootMidi: 77, octave: 5, category: 'High', saFreq: 698.46 },
  { id: 'G5', label: 'G High (Sa = G5)', shortLabel: 'G High', westernKey: 'G', rootMidi: 79, octave: 5, category: 'High', saFreq: 783.99 },
];

const WESTERN_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface SwaraMeta {
  symbol: string;
  shortLabel: string;
  fullName: string;
  type: 'Shuddha' | 'Komal' | 'Teevra' | 'Achala';
}

const SWARA_MAP: SwaraMeta[] = [
  { symbol: 'S', shortLabel: 'Sa', fullName: 'Shaddja (Tonic)', type: 'Achala' },
  { symbol: 'r', shortLabel: 're', fullName: 'Komal Rishabh', type: 'Komal' },
  { symbol: 'R', shortLabel: 'Re', fullName: 'Shuddha Rishabh', type: 'Shuddha' },
  { symbol: 'g', shortLabel: 'ga', fullName: 'Komal Gandhar', type: 'Komal' },
  { symbol: 'G', shortLabel: 'Ga', fullName: 'Shuddha Gandhar', type: 'Shuddha' },
  { symbol: 'M', shortLabel: 'Ma', fullName: 'Shuddha Madhyam', type: 'Shuddha' },
  { symbol: 'M^', shortLabel: 'Ma#', fullName: 'Teevra Madhyam', type: 'Teevra' },
  { symbol: 'P', shortLabel: 'Pa', fullName: 'Pancham', type: 'Achala' },
  { symbol: 'd', shortLabel: 'dha', fullName: 'Komal Dhaivat', type: 'Komal' },
  { symbol: 'D', shortLabel: 'Dha', fullName: 'Shuddha Dhaivat', type: 'Shuddha' },
  { symbol: 'n', shortLabel: 'ni', fullName: 'Komal Nishad', type: 'Komal' },
  { symbol: 'N', shortLabel: 'Ni', fullName: 'Shuddha Nishad', type: 'Shuddha' },
];

type SensitivityLevel = 'quiet' | 'normal' | 'noisy';

const SENSITIVITY_PRESETS: Record<SensitivityLevel, { label: string; rmsThreshold: number; clarityThreshold: number; hint: string }> = {
  quiet: { label: 'Quiet Room', rmsThreshold: 0.018, clarityThreshold: 0.80, hint: 'For soft playing in a very quiet room.' },
  normal: { label: 'Normal', rmsThreshold: 0.030, clarityThreshold: 0.84, hint: 'Ignores faint breath tails and room hum.' },
  noisy: { label: 'Noisy Room', rmsThreshold: 0.052, clarityThreshold: 0.88, hint: 'Strong filter for fan, AC, or noisy rooms.' },
};

interface DetectedNote {
  midi: number;
  freq: number;
  cents: number;
  clarity: number;
  westernNote: string;
  westernOctave: number;
  westernFull: string;
  sargamSymbol: string;
  sargamDisplay: string;
  swaraShort: string;
  swaraFullName: string;
  swaraIndex: number;
  saptakOffset: number;
  saptakName: string;
  saptakSubtitle: string;
}

type DisplayMode = 'both' | 'sargam' | 'western';

interface HistoryEntry {
  id: number;
  sargam: string;
  western: string;
  westernNote: string;
  saptakOffset: number;
  saptakName: string;
  midi: number;
}

const MAX_HISTORY_ITEMS = 100;
const HOLD_DURATION_MS = 65; // Snappy switch to the next main note
const PASSING_BLIP_MAX_MS = 115; // Replace brief adjacent/weaker transition glitches when landing on the main note
const SILENCE_UNLOCK_MS = 55;
const REATTACK_COOLDOWN_MS = 110;
const CLARITY_BREAK_MS = 20; // Tongue puff interrupting pure flute tone arms repeat detection even in echoey rooms
const SEMITONE_HYSTERESIS_SEMITONES = 0.08;
const SHORT_RMS_WINDOW = 256; // ~5.8ms at 44.1kHz to catch crisp tonguing dips between fast repeated notes

function computeTailRms(buf: Float32Array, windowSize: number): number {
  const len = buf.length;
  const start = Math.max(0, len - windowSize);
  let sumSq = 0;
  for (let i = start; i < len; i++) {
    sumSq += buf[i] * buf[i];
  }
  return Math.sqrt(sumSq / Math.max(1, len - start));
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function formatSargamWithOctave(symbol: string, saptakOffset: number): string {
  if (saptakOffset <= -2) return `..${symbol}`;
  if (saptakOffset === -1) return `.${symbol}`;
  if (saptakOffset === 0) return symbol;
  if (saptakOffset === 1) return `${symbol}'`;
  return `${symbol}''`;
}

function getOctaveLabel(offset: number, mode: DisplayMode): string {
  if (mode === 'sargam') {
    if (offset <= -2) return 'Ati-Mandra';
    if (offset === -1) return 'Mandra';
    if (offset === 0) return 'Madhya';
    if (offset === 1) return 'Taar';
    return 'Ati-Taar';
  }
  if (offset <= -2) return 'Very Low';
  if (offset === -1) return 'Lower';
  if (offset === 0) return 'Middle';
  if (offset === 1) return 'Higher';
  return 'Very High';
}

function getSaptakMeta(offset: number): {
  name: string;
  shortLabel: string;
  subtitle: string;
  darkBadgeClass: string;
  classicCardClass: string;
  liveBorderClass: string;
  liveAccentBar: string;
  liveOctaveText: string;
  dotClass: string;
  activeCellClass: string;
} {
  if (offset <= -2) {
    return {
      name: 'Ati-Mandra Saptak',
      shortLabel: 'Ati-Mandra',
      subtitle: 'Very Low',
      darkBadgeClass: 'bg-slate-800 text-slate-100 border-slate-500',
      classicCardClass: 'bg-[#edf0f5] border-slate-400 border-t-[4px] border-t-slate-700 text-slate-950',
      liveBorderClass: 'border-slate-400/70',
      liveAccentBar: 'bg-slate-400',
      liveOctaveText: 'text-slate-200',
      dotClass: 'bg-slate-600',
      activeCellClass: 'bg-slate-700 text-white shadow-sm',
    };
  }
  if (offset === -1) {
    return {
      name: 'Mandra Saptak',
      shortLabel: 'Mandra',
      subtitle: 'Lower',
      darkBadgeClass: 'bg-indigo-950 text-indigo-100 border-indigo-400/70',
      classicCardClass: 'bg-[#eef2ff] border-indigo-300 border-t-[4px] border-t-indigo-700 text-indigo-950',
      liveBorderClass: 'border-indigo-400/80',
      liveAccentBar: 'bg-indigo-400',
      liveOctaveText: 'text-indigo-200',
      dotClass: 'bg-indigo-700',
      activeCellClass: 'bg-indigo-700 text-white shadow-sm',
    };
  }
  if (offset === 0) {
    return {
      name: 'Madhya Saptak',
      shortLabel: 'Madhya',
      subtitle: 'Middle',
      darkBadgeClass: 'bg-emerald-950 text-emerald-100 border-emerald-400/70',
      classicCardClass: 'bg-[#ecfdf5] border-emerald-300 border-t-[4px] border-t-emerald-700 text-emerald-950',
      liveBorderClass: 'border-emerald-400/80',
      liveAccentBar: 'bg-emerald-400',
      liveOctaveText: 'text-emerald-200',
      dotClass: 'bg-emerald-700',
      activeCellClass: 'bg-emerald-700 text-white shadow-sm',
    };
  }
  if (offset === 1) {
    return {
      name: 'Taar Saptak',
      shortLabel: 'Taar',
      subtitle: 'Higher',
      darkBadgeClass: 'bg-amber-950 text-amber-100 border-amber-400/80',
      classicCardClass: 'bg-[#fffbeb] border-amber-400 border-t-[4px] border-t-amber-600 text-amber-950',
      liveBorderClass: 'border-amber-400/90',
      liveAccentBar: 'bg-amber-400',
      liveOctaveText: 'text-amber-200',
      dotClass: 'bg-amber-600',
      activeCellClass: 'bg-amber-600 text-white shadow-sm',
    };
  }
  return {
    name: 'Ati-Taar Saptak',
    shortLabel: 'Ati-Taar',
    subtitle: 'Very High',
    darkBadgeClass: 'bg-rose-950 text-rose-100 border-rose-400/80',
    classicCardClass: 'bg-[#fff1f2] border-rose-300 border-t-[4px] border-t-rose-700 text-rose-950',
    liveBorderClass: 'border-rose-400/80',
    liveAccentBar: 'bg-rose-400',
    liveOctaveText: 'text-rose-200',
    dotClass: 'bg-rose-700',
    activeCellClass: 'bg-rose-700 text-white shadow-sm',
  };
}

function buildDetectedNote(freq: number, clarity: number, scale: FluteScaleOption): DetectedNote {
  const midiFloat = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(midiFloat);
  const exactFreq = 440 * Math.pow(2, (midi - 69) / 12);
  const cents = Math.max(-50, Math.min(50, Math.round(1200 * Math.log2(freq / exactFreq))));

  const noteIndex = ((midi % 12) + 12) % 12;
  const westernNote = WESTERN_NOTES[noteIndex];
  const westernOctave = Math.floor(midi / 12) - 1;
  const westernFull = `${westernNote}${westernOctave}`;

  const diff = midi - scale.rootMidi;
  const saptakOffset = Math.floor(diff / 12);
  const swaraIndex = ((diff % 12) + 12) % 12;
  const swara = SWARA_MAP[swaraIndex];
  const saptakMeta = getSaptakMeta(saptakOffset);

  return {
    midi,
    freq,
    cents,
    clarity,
    westernNote,
    westernOctave,
    westernFull,
    sargamSymbol: swara.symbol,
    sargamDisplay: formatSargamWithOctave(swara.symbol, saptakOffset),
    swaraShort: swara.shortLabel,
    swaraFullName: swara.fullName,
    swaraIndex,
    saptakOffset,
    saptakName: saptakMeta.name,
    saptakSubtitle: saptakMeta.subtitle,
  };
}

/**
 * Measures the spectral power at a single exact frequency using a Hann-windowed Goertzel filter.
 * Used to verify whether a bansuri tone's true dominant energy sits at f, 2f (Taar), or f/2 (Madhya).
 */
function goertzelPower(buf: Float32Array, sampleRate: number, targetFreq: number): number {
  const n = buf.length;
  const omega = (2 * Math.PI * targetFreq) / sampleRate;
  const coeff = 2 * Math.cos(omega);
  let s1 = 0;
  let s2 = 0;
  const denom = Math.max(1, n - 1);
  for (let i = 0; i < n; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / denom));
    const s0 = buf[i] * hann + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return s1 * s1 + s2 * s2 - coeff * s1 * s2;
}

/**
 * Normalized autocorrelation pitch detector inspired by the McLeod Pitch Method,
 * paired with Hann-windowed Goertzel octave verification so overblown Taar notes
 * (R', G', M', P', D', N') never collapse down into Madhya.
 */
function detectPitch(
  buf: Float32Array,
  sampleRate: number,
  rmsThreshold: number,
  clarityThreshold: number,
  minFreq: number,
  maxFreq: number
): { freq: number; clarity: number; rms: number } | null {
  const size = buf.length;
  let sumSq = 0;
  for (let i = 0; i < size; i++) {
    sumSq += buf[i] * buf[i];
  }
  const rms = Math.sqrt(sumSq / size);
  if (rms < rmsThreshold) return null;

  // Restrict scan to the selected flute's real playable range to eliminate rumble & sub-octave glitches
  const minLag = Math.max(6, Math.floor(sampleRate / maxFreq));
  const maxLag = Math.min(Math.floor(size / 2), Math.floor(sampleRate / minFreq));
  if (maxLag <= minLag) return null;

  // Start slightly earlier than minLag so high Taar peaks are never skipped by the initial zero-crossing walk
  const scanStart = Math.max(2, Math.floor(minLag * 0.45));
  const nsdf = new Float32Array(maxLag + 1);
  let bestOverall = 0;

  for (let lag = scanStart; lag <= maxLag; lag++) {
    let acf = 0;
    let energy = 0;
    const limit = size - lag;
    for (let i = 0; i < limit; i++) {
      const a = buf[i];
      const b = buf[i + lag];
      acf += a * b;
      energy += a * a + b * b;
    }
    const val = energy > 0 ? (2 * acf) / energy : 0;
    nsdf[lag] = val;
    if (lag >= minLag && val > bestOverall) bestOverall = val;
  }

  if (bestOverall < clarityThreshold) return null;

  // Find the first negative zero-crossing after lag=0 so we never skip a true high Taar peak near minLag
  let start = scanStart;
  while (start < maxLag && nsdf[start] > 0) {
    start++;
  }
  if (start >= maxLag - 2) {
    start = minLag;
  }
  if (start < minLag) start = minLag;

  const peakCutoff = bestOverall * 0.78;
  let chosenLag = -1;
  let inPeak = false;
  let localBestLag = -1;
  let localBestVal = -Infinity;

  for (let lag = start; lag < maxLag; lag++) {
    const val = nsdf[lag];
    if (val > 0 && !inPeak) {
      inPeak = true;
      localBestLag = lag;
      localBestVal = val;
    } else if (val > 0 && inPeak) {
      if (val > localBestVal) {
        localBestVal = val;
        localBestLag = lag;
      }
    } else if (val <= 0 && inPeak) {
      if (localBestVal >= peakCutoff) {
        chosenLag = localBestLag;
        break;
      }
      inPeak = false;
    }
  }

  if (chosenLag === -1 && inPeak && localBestVal >= peakCutoff) {
    chosenLag = localBestLag;
  }
  if (chosenLag <= 1 || chosenLag >= maxLag) return null;

  // Parabolic interpolation for sub-sample accuracy
  const y1 = nsdf[chosenLag - 1];
  const y2 = nsdf[chosenLag];
  const y3 = nsdf[chosenLag + 1];
  const denom = y1 - 2 * y2 + y3;
  let shift = 0;
  if (Math.abs(denom) > 1e-6) {
    shift = (y1 - y3) / (2 * denom);
    shift = Math.max(-0.5, Math.min(0.5, shift));
  }

  const refinedLag = chosenLag + shift;
  let freq = sampleRate / refinedLag;
  if (!Number.isFinite(freq) || freq < minFreq || freq > maxFreq) return null;

  // Goertzel octave verification: fix sub-octave locks on overblown bansuri Taar notes (R', G', M', P', etc.)
  let fundPower = goertzelPower(buf, sampleRate, freq);
  while (freq * 2 <= maxFreq) {
    const upPower = goertzelPower(buf, sampleRate, freq * 2);
    if (upPower > fundPower * 1.35) {
      freq *= 2;
      fundPower = upPower;
    } else {
      break;
    }
  }
  // Safety check in the opposite direction if autocorrelation ever jumped up an octave
  while (freq / 2 >= minFreq) {
    const downPower = goertzelPower(buf, sampleRate, freq / 2);
    if (downPower > fundPower * 1.35) {
      freq /= 2;
      fundPower = downPower;
    } else {
      break;
    }
  }

  if (!Number.isFinite(freq) || freq < minFreq || freq > maxFreq) return null;

  return { freq, clarity: y2, rms };
}

const FAQ_ITEMS = [
  {
    q: 'Why do I need to pick my flute scale (Sa) first?',
    a: 'Every bansuri has a different tonic (Sa). On a standard C Natural Middle flute (~19 inches), Madhya Sa sounds at C5 (523.3 Hz) and Mandra Pa is G4 (392.0 Hz). On a G Bass flute (~25.5 inches), Madhya Sa sounds at G4 (392.0 Hz). Choosing your flute scale lets the detector map your pitch to the exact Sargam note and octave (Mandra, Madhya, or Taar).',
  },
  {
    q: 'What do the dots and apostrophes in the Sargam display mean?',
    a: 'Following standard Hindustani notation used across FluteSangam, a dot before a note (.P, .D, .N) marks the Mandra Saptak (lower octave). Plain letters (S, R, G, M, P, D, N) mark the Madhya Saptak (middle octave). An apostrophe after a note (S\', R\', G\') marks the Taar Saptak (higher octave).',
  },
  {
    q: 'Does Flute Note Detector record or upload my microphone audio?',
    a: 'No. All pitch analysis happens 100% locally inside your web browser using the Web Audio API. Your audio is never recorded, stored, or sent to any server.',
  },
  {
    q: 'How can I get the most accurate note detection on bansuri?',
    a: 'Sit in a quiet room (switch sensitivity to Noisy Room if a fan is running), hold your device 1 to 2 feet away from the flute, and blow clean steady notes. Breathy air sounds or playing along with loud music can make pitch detection jump.',
  },
];

const OCTAVE_ROWS = [
  { offset: -1, label: 'Mandra', sublabel: 'Lower', prefix: '.', suffix: '' },
  { offset: 0, label: 'Madhya', sublabel: 'Middle', prefix: '', suffix: '' },
  { offset: 1, label: 'Taar', sublabel: 'Higher', prefix: '', suffix: "'" },
];

export const FluteNoteDetectorView: React.FC<FluteNoteDetectorViewProps> = ({ onViewChange }) => {
  const [selectedScaleId, setSelectedScaleId] = useState<string>('C5');
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('normal');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('both');
  const [isListening, setIsListening] = useState(false);
  const [isLoggingPaused, setIsLoggingPaused] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [detected, setDetected] = useState<DetectedNote | null>(null);
  const [inputLevel, setInputLevel] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedMode, setCopiedMode] = useState<'sargam' | 'western' | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const selectedScale = FLUTE_SCALES.find(s => s.id === selectedScaleId) || FLUTE_SCALES.find(s => s.id === 'C5') || FLUTE_SCALES[0];

  // Refs for real-time audio loop without stale closures
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const bufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);
  const scaleRef = useRef<FluteScaleOption>(selectedScale);
  const sensitivityRef = useRef<SensitivityLevel>(sensitivity);
  const isLoggingPausedRef = useRef(false);

  const freqWindowRef = useRef<number[]>([]);
  const lastPitchTimeRef = useRef<number>(0);
  const candidateMidiRef = useRef<number | null>(null);
  const candidateSinceRef = useRef<number>(0);
  const activeMidiRef = useRef<number | null>(null);
  const lastLoggedMidiRef = useRef<number | null>(null);
  const lastLoggedAtRef = useRef<number>(0);
  const lastLoggedPeakRmsRef = useRef<number>(0);
  const notePeakRmsRef = useRef<number>(0);
  const sessionPeakRmsRef = useRef<number>(0);
  const reattackArmedRef = useRef<boolean>(false);
  const reattackByClarityRef = useRef<boolean>(false);
  const clarityBreakSinceRef = useRef<number | null>(null);
  const dipMinRmsRef = useRef<number>(Infinity);
  const lastFrameTimeRef = useRef<number>(0);
  const historyIdRef = useRef<number>(1);
  const lastUiUpdateRef = useRef<number>(0);

  const resetTrackingRefs = useCallback(() => {
    freqWindowRef.current = [];
    candidateMidiRef.current = null;
    activeMidiRef.current = null;
    lastLoggedMidiRef.current = null;
    lastLoggedPeakRmsRef.current = 0;
    notePeakRmsRef.current = 0;
    sessionPeakRmsRef.current = 0;
    reattackArmedRef.current = false;
    reattackByClarityRef.current = false;
    clarityBreakSinceRef.current = null;
    dipMinRmsRef.current = Infinity;
  }, []);

  useEffect(() => {
    scaleRef.current = selectedScale;
    resetTrackingRefs();
    setDetected(prev => (prev ? buildDetectedNote(prev.freq, prev.clarity, selectedScale) : null));
  }, [selectedScale, resetTrackingRefs]);

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  useEffect(() => {
    isLoggingPausedRef.current = isLoggingPaused;
  }, [isLoggingPaused]);

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    setInputLevel(0);
    resetTrackingRefs();

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    bufferRef.current = null;
  }, [resetTrackingRefs]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  const processFrame = useCallback(() => {
    if (!isListeningRef.current || !analyserRef.current || !audioCtxRef.current || !bufferRef.current) {
      return;
    }

    const analyser = analyserRef.current;
    const buffer = bufferRef.current;
    analyser.getFloatTimeDomainData(buffer);

    const now = performance.now();
    const dt = lastFrameTimeRef.current > 0 ? Math.min(80, Math.max(1, now - lastFrameTimeRef.current)) : 16.7;
    lastFrameTimeRef.current = now;

    const scale = scaleRef.current;
    const preset = SENSITIVITY_PRESETS[sensitivityRef.current];
    // Constrain to playable bansuri range: Mandra Ma (-7) up to Ati-Taar Sa'' (+24) with small tuning margin
    const minPlayableFreq = midiToFreq(scale.rootMidi - 7) * 0.94;
    const maxPlayableFreq = midiToFreq(scale.rootMidi + 24) * 1.06;

    // Fast ~5.8ms tail RMS catches sharp tonguing dips that a smeared full-window RMS hides
    const shortRms = computeTailRms(buffer, SHORT_RMS_WINDOW);

    const result = detectPitch(
      buffer,
      audioCtxRef.current.sampleRate,
      preset.rmsThreshold * 0.85,
      preset.clarityThreshold,
      minPlayableFreq,
      maxPlayableFreq
    );

    // Quick live level meter from recent tail energy so bar feels crisp
    const meterLevel = Math.min(100, Math.round(shortRms * 360));

    // Frame-rate-independent decay factors
    const sessionDecay = Math.pow(0.55, dt / 1000);
    const notePeakDecay = Math.pow(0.86, dt / 1000);

    if (result) {
      const activeRms = Math.max(result.rms, shortRms);
      if (activeRms > sessionPeakRmsRef.current) {
        sessionPeakRmsRef.current = activeRms;
      } else {
        sessionPeakRmsRef.current = sessionPeakRmsRef.current * sessionDecay;
      }

      // Main-note volume floor ignores quiet breath tails and faint distant sounds
      const mainNoteFloor = Math.max(preset.rmsThreshold, sessionPeakRmsRef.current * 0.26);
      const isStrongEnough = result.rms >= mainNoteFloor || shortRms >= mainNoteFloor;

      if (isStrongEnough) {
        clarityBreakSinceRef.current = null;
        lastPitchTimeRef.current = now;
        const win = freqWindowRef.current;
        win.push(result.freq);
        if (win.length > 3) win.shift();

        // 3-frame median kills 1-frame blips while staying snappy for fast runs
        const sorted = [...win].sort((a, b) => a - b);
        const smoothFreq = sorted[Math.floor(sorted.length / 2)];
        const midiFloat = 69 + 12 * Math.log2(smoothFreq / 440);

        // Mild semitone hysteresis stops boundary flicker without delaying genuine half-step notes
        const prevMidi = activeMidiRef.current;
        let stableMidi = Math.round(midiFloat);
        if (prevMidi !== null && Math.abs(midiFloat - prevMidi) < 0.5 + SEMITONE_HYSTERESIS_SEMITONES) {
          stableMidi = prevMidi;
        }

        // Track tail RMS peak & dip envelope to catch fast repeated tonguing while ignoring smooth fade-outs
        if (prevMidi === stableMidi) {
          if (!reattackArmedRef.current) {
            if (shortRms > notePeakRmsRef.current) {
              notePeakRmsRef.current = shortRms;
            } else {
              notePeakRmsRef.current = notePeakRmsRef.current * notePeakDecay;
            }
            if (notePeakRmsRef.current > 0 && shortRms < notePeakRmsRef.current * 0.62) {
              reattackArmedRef.current = true;
              dipMinRmsRef.current = shortRms;
            }
          } else if (shortRms < dipMinRmsRef.current) {
            dipMinRmsRef.current = shortRms;
          }
        }

        // Two reliable ways to catch repeated same notes (e.g. Sa Sa Sa Sa):
        // 1) A crisp clarity break from tongue articulation (works even in echoey rooms!)
        // 2) A clear short-window volume dip followed by an upward attack rise
        const isRepeatByClarity =
          lastLoggedMidiRef.current === stableMidi &&
          reattackByClarityRef.current &&
          now - lastLoggedAtRef.current >= REATTACK_COOLDOWN_MS &&
          shortRms >= preset.rmsThreshold;

        const isRepeatByVolume =
          lastLoggedMidiRef.current === stableMidi &&
          reattackArmedRef.current &&
          now - lastLoggedAtRef.current >= REATTACK_COOLDOWN_MS &&
          shortRms >= preset.rmsThreshold &&
          shortRms >= Math.max(dipMinRmsRef.current * 1.32, notePeakRmsRef.current * 0.50);

        const isSameNoteReattack = isRepeatByClarity || isRepeatByVolume;

        // Suppress only genuinely weak fading tails when pitch drifts to a different note
        const isFadingTail =
          lastLoggedMidiRef.current !== null &&
          stableMidi !== lastLoggedMidiRef.current &&
          shortRms < notePeakRmsRef.current * 0.44 &&
          result.rms < notePeakRmsRef.current * 0.48;

        if (!isFadingTail) {
          const switchedNow = activeMidiRef.current !== stableMidi;
          activeMidiRef.current = stableMidi;
          const note = buildDetectedNote(smoothFreq, result.clarity, scale);
          const adjustedNote: DetectedNote =
            note.midi === stableMidi
              ? note
              : {
                  ...note,
                  midi: stableMidi,
                  westernNote: WESTERN_NOTES[((stableMidi % 12) + 12) % 12],
                  westernOctave: Math.floor(stableMidi / 12) - 1,
                  westernFull: `${WESTERN_NOTES[((stableMidi % 12) + 12) % 12]}${Math.floor(stableMidi / 12) - 1}`,
                  sargamSymbol: SWARA_MAP[((stableMidi - scale.rootMidi) % 12 + 12) % 12].symbol,
                  sargamDisplay: formatSargamWithOctave(
                    SWARA_MAP[((stableMidi - scale.rootMidi) % 12 + 12) % 12].symbol,
                    Math.floor((stableMidi - scale.rootMidi) / 12)
                  ),
                  swaraShort: SWARA_MAP[((stableMidi - scale.rootMidi) % 12 + 12) % 12].shortLabel,
                  swaraFullName: SWARA_MAP[((stableMidi - scale.rootMidi) % 12 + 12) % 12].fullName,
                  swaraIndex: ((stableMidi - scale.rootMidi) % 12 + 12) % 12,
                  saptakOffset: Math.floor((stableMidi - scale.rootMidi) / 12),
                  saptakName: getSaptakMeta(Math.floor((stableMidi - scale.rootMidi) / 12)).name,
                  saptakSubtitle: getSaptakMeta(Math.floor((stableMidi - scale.rootMidi) / 12)).subtitle,
                };

          // Update big display immediately on a real note switch; throttle only continuous cents updates
          if (switchedNow || now - lastUiUpdateRef.current > 35) {
            setDetected(adjustedNote);
            setInputLevel(meterLevel);
            lastUiUpdateRef.current = now;
          }

          if (candidateMidiRef.current !== stableMidi) {
            candidateMidiRef.current = stableMidi;
            candidateSinceRef.current = now;
          } else if (!isLoggingPausedRef.current) {
            const shouldLogNew =
              lastLoggedMidiRef.current !== stableMidi &&
              now - candidateSinceRef.current >= HOLD_DURATION_MS;
            if (shouldLogNew || isSameNoteReattack) {
              const prevLoggedMidi = lastLoggedMidiRef.current;
              const prevLoggedDuration = now - lastLoggedAtRef.current;
              const prevLoggedPeak = lastLoggedPeakRmsRef.current;
              const currentEnergy = Math.max(shortRms, result.rms);

              // Auto-replace brief passing/finger-transition blips (e.g. M -> brief M^ -> P becomes M -> P)
              const shouldReplacePrevBlip =
                !isSameNoteReattack &&
                prevLoggedMidi !== null &&
                prevLoggedMidi !== stableMidi &&
                prevLoggedDuration < PASSING_BLIP_MAX_MS &&
                (Math.abs(stableMidi - prevLoggedMidi) <= 1 || prevLoggedPeak < currentEnergy * 0.78);

              lastLoggedMidiRef.current = stableMidi;
              lastLoggedAtRef.current = now;
              lastLoggedPeakRmsRef.current = currentEnergy;
              notePeakRmsRef.current = currentEnergy;
              reattackArmedRef.current = false;
              reattackByClarityRef.current = false;
              dipMinRmsRef.current = Infinity;

              const entry: HistoryEntry = {
                id: historyIdRef.current++,
                sargam: adjustedNote.sargamDisplay,
                western: adjustedNote.westernFull,
                westernNote: adjustedNote.westernNote,
                saptakOffset: adjustedNote.saptakOffset,
                saptakName: adjustedNote.saptakName,
                midi: adjustedNote.midi,
              };

              setHistory(prev => {
                if (shouldReplacePrevBlip && prev.length > 0) {
                  return [...prev.slice(0, -1), entry];
                }
                return [...prev.slice(-(MAX_HISTORY_ITEMS - 1)), entry];
              });
            }
          }
        } else {
          if (now - lastUiUpdateRef.current > 50) {
            setInputLevel(meterLevel);
            lastUiUpdateRef.current = now;
          }
        }
      } else {
        // Quiet gap (breath stop / tongue tap) arms repeat detection right away
        if (notePeakRmsRef.current > 0 && shortRms < notePeakRmsRef.current * 0.62) {
          reattackArmedRef.current = true;
          if (shortRms < dipMinRmsRef.current) dipMinRmsRef.current = shortRms;
        }
        if (clarityBreakSinceRef.current === null) {
          clarityBreakSinceRef.current = now;
        } else if (now - clarityBreakSinceRef.current >= CLARITY_BREAK_MS) {
          reattackByClarityRef.current = true;
        }
        if (now - lastUiUpdateRef.current > 50) {
          setInputLevel(meterLevel);
          lastUiUpdateRef.current = now;
        }
        if (now - lastPitchTimeRef.current > SILENCE_UNLOCK_MS) {
          freqWindowRef.current = [];
          candidateMidiRef.current = null;
          activeMidiRef.current = null;
          lastLoggedMidiRef.current = null;
          notePeakRmsRef.current = 0;
          reattackArmedRef.current = false;
          reattackByClarityRef.current = false;
          dipMinRmsRef.current = Infinity;
        }
      }
    } else {
      sessionPeakRmsRef.current = sessionPeakRmsRef.current * Math.pow(0.35, dt / 1000);
      // Track clarity breaks caused by crisp tongue puffs (even if room reverb keeps RMS elevated!)
      if (lastLoggedMidiRef.current !== null) {
        if (clarityBreakSinceRef.current === null) {
          clarityBreakSinceRef.current = now;
        } else if (now - clarityBreakSinceRef.current >= CLARITY_BREAK_MS) {
          reattackByClarityRef.current = true;
        }
      }
      if (notePeakRmsRef.current > 0) {
        reattackArmedRef.current = true;
        dipMinRmsRef.current = Math.min(dipMinRmsRef.current, shortRms);
      }
      if (now - lastUiUpdateRef.current > 50) {
        setInputLevel(meterLevel);
        lastUiUpdateRef.current = now;
      }
      if (now - lastPitchTimeRef.current > SILENCE_UNLOCK_MS) {
        freqWindowRef.current = [];
        candidateMidiRef.current = null;
        activeMidiRef.current = null;
        lastLoggedMidiRef.current = null;
        notePeakRmsRef.current = 0;
        reattackArmedRef.current = false;
        reattackByClarityRef.current = false;
        dipMinRmsRef.current = Infinity;
      }
    }

    rafRef.current = requestAnimationFrame(processFrame);
  }, []);

  const startListening = useCallback(async () => {
    setMicError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError('Your browser does not support live microphone access. Please try Chrome, Safari, Edge, or Firefox.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      bufferRef.current = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
      isListeningRef.current = true;
      lastPitchTimeRef.current = performance.now();
      lastFrameTimeRef.current = performance.now();
      lastUiUpdateRef.current = 0;

      setIsListening(true);
      rafRef.current = requestAnimationFrame(processFrame);
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicError('Microphone permission was blocked. Please allow microphone access in your browser address bar and try again.');
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setMicError('No microphone was found on this device. Connect a mic or switch to a phone/laptop with a built-in microphone.');
      } else {
        setMicError('Could not start microphone detection. Please check your browser audio permissions and try again.');
      }
      stopListening();
    }
  }, [processFrame, stopListening]);

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleCopySequence = (mode: 'sargam' | 'western') => {
    if (history.length === 0) return;
    const text = history.map(item => (mode === 'sargam' ? item.sargam : item.westernNote)).join(' ');
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        setCopiedMode(mode);
        setTimeout(() => setCopiedMode(null), 1800);
      }).catch(() => {});
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    resetTrackingRefs();
  };

  const saptakStyle = detected ? getSaptakMeta(detected.saptakOffset) : null;
  const detectedOctaveLabel = detected ? getOctaveLabel(detected.saptakOffset, displayMode) : null;
  const isInTune = detected ? Math.abs(detected.cents) <= 10 : false;
  const centsPercent = detected ? Math.max(0, Math.min(100, ((detected.cents + 50) / 100) * 100)) : 50;

  const showSargam = displayMode === 'both' || displayMode === 'sargam';
  const showWestern = displayMode === 'both' || displayMode === 'western';

  const legendItems =
    displayMode === 'sargam'
      ? [
          { label: 'Mandra', dotClass: 'bg-indigo-700' },
          { label: 'Madhya', dotClass: 'bg-emerald-700' },
          { label: 'Taar', dotClass: 'bg-amber-600' },
        ]
      : [
          { label: 'Lower', dotClass: 'bg-indigo-700' },
          { label: 'Middle', dotClass: 'bg-emerald-700' },
          { label: 'Higher', dotClass: 'bg-amber-600' },
        ];

  return (
    <div className="max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8 py-3 sm:py-9 space-y-4 sm:space-y-8">
      {/* Classic Minimal Header */}
      <header className="text-center space-y-1 sm:space-y-2 max-w-2xl mx-auto px-1">
        <div className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold tracking-wider text-[#8a3a0f]">
          <Mic className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>Live Flute Tool</span>
        </div>
        <h1 className="text-xl sm:text-4xl font-display font-extrabold text-[#23110a] tracking-tight leading-tight text-balance">
          Flute Note Detector
        </h1>
        <p className="text-[11.5px] sm:text-base text-stone-700 leading-snug sm:leading-relaxed">
          Play notes on your flute or bansuri and watch every note appear clearly in Sargam or Western notation.
        </p>
      </header>

      {/* Main Classic Mahogany & Parchment Console */}
      <section
        aria-label="Live Flute Note Detector"
        className="rounded-xl sm:rounded-3xl border-2 border-[#3b2116]/40 shadow-[0_14px_38px_-18px_rgba(35,17,10,0.45)] overflow-hidden bg-[#e8dcc8]"
      >
        {/* Top Polished Mahogany Control Bar */}
        <div className="bg-[#23110a] text-stone-100 p-2.5 sm:px-6 sm:py-4 flex flex-col lg:flex-row lg:items-end justify-between gap-2 sm:gap-3.5 border-b border-amber-500/35">
          <div className="grid grid-cols-1 sm:flex sm:flex-row sm:items-end gap-2 sm:gap-3.5 flex-1">
            {/* Flute Scale Selector */}
            <div className="flex-1 sm:max-w-[245px]">
              <label htmlFor="flute-scale-select" className="block text-[10px] sm:text-[11px] font-semibold tracking-wide text-amber-300 mb-1">
                Flute Scale (Sa)
              </label>
              <select
                id="flute-scale-select"
                value={selectedScaleId}
                onChange={e => setSelectedScaleId(e.target.value)}
                className="w-full h-[36px] sm:h-[40px] bg-[#361c12] border border-amber-400/35 rounded-lg sm:rounded-xl px-2.5 sm:px-3 text-xs sm:text-sm font-semibold text-stone-50 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                <optgroup label="Medium Flutes (Most Common)" className="text-[#23110a] bg-white">
                  {FLUTE_SCALES.filter(s => s.category === 'Medium').map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </optgroup>
                <optgroup label="Bass Flutes (Standard)" className="text-[#23110a] bg-white">
                  {FLUTE_SCALES.filter(s => s.category === 'Bass').map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </optgroup>
                <optgroup label="High Flutes" className="text-[#23110a] bg-white">
                  {FLUTE_SCALES.filter(s => s.category === 'High').map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </optgroup>
                <optgroup label="Deep / Extra-Long Bass Flutes" className="text-[#23110a] bg-white">
                  {FLUTE_SCALES.filter(s => s.category === 'Deep Bass').map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Room Sensitivity Selector + Mic Button row on mobile */}
            <div className="flex items-end gap-2 sm:flex-1 sm:max-w-[245px]">
              <div className="flex-1">
                <span className="block text-[10px] sm:text-[11px] font-semibold tracking-wide text-amber-300 mb-1">
                  Room Sensitivity
                </span>
                <div className="grid grid-cols-3 bg-[#361c12] border border-amber-400/30 rounded-lg sm:rounded-xl p-0.5 sm:p-1 gap-0.5 sm:gap-1">
                  {(['quiet', 'normal', 'noisy'] as SensitivityLevel[]).map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSensitivity(level)}
                      className={`py-1.5 px-1.5 sm:px-2 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                        sensitivity === level
                          ? 'bg-amber-400 text-[#1e0d07] shadow-xs'
                          : 'text-stone-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {level === 'quiet' ? 'Quiet' : level === 'normal' ? 'Normal' : 'Noisy'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact inline Mic button on smartphones */}
              <button
                type="button"
                onClick={handleToggleListening}
                className={`sm:hidden h-[34px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-xs font-extrabold transition shadow-md whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-amber-400 hover:bg-amber-300 text-[#1e0d07]'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    <span>Start Mic</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Desktop Mic Button */}
          <button
            type="button"
            onClick={handleToggleListening}
            className={`hidden sm:inline-flex w-auto min-h-[40px] items-center justify-center gap-2 px-6 py-2 rounded-xl text-sm font-extrabold transition shadow-md whitespace-nowrap shrink-0 cursor-pointer ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-amber-400 hover:bg-amber-300 text-[#1e0d07]'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4" />
                <span>Stop Listening</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Start Mic</span>
              </>
            )}
          </button>
        </div>

        {/* Error Alert */}
        {micError && (
          <div className="mx-2.5 sm:mx-6 mt-2.5 sm:mt-4 p-2.5 sm:p-3.5 rounded-lg sm:rounded-xl bg-rose-50 border border-rose-400 text-rose-950 text-[11px] sm:text-sm font-medium leading-relaxed">
            {micError}
          </div>
        )}

        {/* Stage Header Bar: Live note first (compact) on mobile; dead-center on desktop */}
        <div className="bg-[#f4ecdd] border-b border-[#bfa988] px-2.5 py-2.5 sm:px-6 sm:py-4">
          <div className="flex flex-col md:grid md:grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-3.5">
            {/* Compact Center Live Main Note */}
            <div
              aria-live="polite"
              aria-label="Current main note being played"
              className={`w-full md:w-auto md:order-2 mx-auto rounded-xl sm:rounded-2xl bg-[#23110a] border-2 px-3.5 py-1.5 sm:px-5 sm:py-2.5 md:min-w-[205px] text-center shadow-sm sm:shadow-md transition-colors relative overflow-hidden ${
                saptakStyle ? saptakStyle.liveBorderClass : 'border-[#7a5b3e]'
              }`}
            >
              {saptakStyle && (
                <div className={`absolute inset-x-0 top-0 h-1 ${saptakStyle.liveAccentBar}`} />
              )}
              {detected && detectedOctaveLabel && saptakStyle ? (
                <div className="flex items-center justify-center gap-2.5 md:flex-col md:gap-0">
                  <div className="flex items-baseline justify-center gap-2">
                    {showSargam && (
                      <span className="text-2xl sm:text-4xl font-display font-black text-amber-50 leading-none tracking-tight tabular-nums">
                        {detected.sargamDisplay}
                      </span>
                    )}
                    {displayMode === 'both' && (
                      <span className="text-sm sm:text-xl font-light text-amber-300/60 leading-none" aria-hidden="true">·</span>
                    )}
                    {showWestern && (
                      <span
                        className={`font-display font-black leading-none tracking-tight tabular-nums ${
                          displayMode === 'western'
                            ? 'text-2xl sm:text-4xl text-emerald-300'
                            : 'text-lg sm:text-2xl text-emerald-300'
                        }`}
                      >
                        {detected.westernNote}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-center gap-1 md:mt-1.5 leading-none">
                    <span className={`text-[10px] sm:text-[11px] font-bold tracking-wide ${saptakStyle.liveOctaveText}`}>
                      {detectedOctaveLabel}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-stone-400" aria-hidden="true">·</span>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-stone-200 tabular-nums">
                      {detected.freq.toFixed(0)} Hz
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2 md:flex-col md:gap-0 py-0.5">
                  <span className="text-xl sm:text-3xl font-display font-extrabold text-amber-200/70 leading-none">
                    —
                  </span>
                  <span className="text-[10.5px] sm:text-[11px] font-medium text-stone-300 md:mt-1 leading-none whitespace-nowrap">
                    {isListening ? 'Play a note' : 'Mic is off'}
                  </span>
                </div>
              )}
            </div>

            {/* Mobile combined row: Title/count on left + Mode toggle on right; split on desktop */}
            <div className="w-full md:contents flex items-center justify-between gap-2">
              {/* Heading + unboxed count */}
              <div className="md:order-1 flex items-center justify-start gap-1.5 sm:gap-2 min-w-0">
                <h2 className="text-xs sm:text-xl font-display font-extrabold text-[#23110a] tracking-tight whitespace-nowrap">
                  All Notes Played
                </h2>
                <span className="text-stone-400 text-xs" aria-hidden="true">·</span>
                <span className="text-[11px] sm:text-sm font-semibold text-stone-700 tabular-nums whitespace-nowrap">
                  {history.length} {history.length === 1 ? 'note' : 'notes'}
                </span>
              </div>

              {/* Right: Both / Sargam / Western View Switcher */}
              <div className="md:order-3 flex items-center justify-end shrink-0">
                <div
                  role="tablist"
                  aria-label="Notation Display Mode"
                  className="inline-flex items-center bg-[#ddd0b8] border border-[#b59d7a] rounded-lg sm:rounded-xl p-0.5 sm:p-1 gap-0.5"
                >
                  {([
                    { id: 'both', label: 'Both' },
                    { id: 'sargam', label: 'Sargam' },
                    { id: 'western', label: 'Western' },
                  ] as { id: DisplayMode; label: string }[]).map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={displayMode === opt.id}
                      onClick={() => setDisplayMode(opt.id)}
                      className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                        displayMode === opt.id
                          ? 'bg-[#23110a] text-amber-200 shadow-xs'
                          : 'text-[#3b2116] hover:bg-[#efe6d6]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* HERO STAGE: Warm Parchment Playing Desk */}
        <div className="p-2.5 sm:p-6 space-y-2.5 sm:space-y-4 bg-[#e8dcc8]">
          {/* Compact Action & Octave Legend Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
            <div className="flex items-center justify-center sm:justify-start gap-3 sm:gap-4 text-[10.5px] sm:text-xs font-bold text-[#3b2116]">
              {legendItems.map(item => (
                <span key={item.label} className="inline-flex items-center gap-1 whitespace-nowrap">
                  <span className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-xs ${item.dotClass}`} />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>

            <div className="flex items-center justify-center sm:justify-end gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setIsLoggingPaused(p => !p)}
                className={`inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold border transition whitespace-nowrap cursor-pointer ${
                  isLoggingPaused
                    ? 'bg-amber-200 text-[#23110a] border-amber-500 hover:bg-amber-300'
                    : 'bg-[#f9f4eb] text-[#23110a] border-[#b59d7a] hover:bg-white'
                }`}
              >
                {isLoggingPaused ? <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                <span>{isLoggingPaused ? 'Resume' : 'Pause'}</span>
              </button>
              {showSargam && (
                <button
                  type="button"
                  disabled={history.length === 0}
                  onClick={() => handleCopySequence('sargam')}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold bg-[#23110a] text-amber-100 hover:bg-[#3b1d12] disabled:opacity-40 disabled:cursor-not-allowed transition whitespace-nowrap cursor-pointer"
                >
                  {copiedMode === 'sargam' ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300" /> : <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                  <span>{copiedMode === 'sargam' ? 'Copied' : (<><span className="hidden sm:inline">Copy </span>Sargam</>)}</span>
                </button>
              )}
              {showWestern && (
                <button
                  type="button"
                  disabled={history.length === 0}
                  onClick={() => handleCopySequence('western')}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold bg-[#065f46] text-white hover:bg-[#047857] disabled:opacity-40 disabled:cursor-not-allowed transition whitespace-nowrap cursor-pointer"
                >
                  {copiedMode === 'western' ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                  <span>{copiedMode === 'western' ? 'Copied' : (<><span className="hidden sm:inline">Copy </span>Western</>)}</span>
                </button>
              )}
              <button
                type="button"
                disabled={history.length === 0}
                onClick={handleClearHistory}
                className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg text-[10.5px] sm:text-xs font-bold bg-[#f9f4eb] text-rose-800 border border-rose-300 hover:bg-rose-50 disabled:opacity-40 disabled:cursor-not-allowed transition whitespace-nowrap cursor-pointer"
                aria-label="Clear played notes"
              >
                <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Compact Note Tiles Grid (4-col Both / 5-col single on mobile; spacious wrap on desktop) */}
          {history.length === 0 ? (
            <div className="rounded-xl sm:rounded-2xl border-2 border-dashed border-[#a68f6d] bg-[#f4ecdd] min-h-[126px] sm:min-h-[190px] flex flex-col items-center justify-center p-4 sm:p-6 text-center space-y-1.5 sm:space-y-2.5">
              <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#23110a] text-amber-300 flex items-center justify-center shadow-xs">
                <Music className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <p className="text-sm sm:text-lg font-display font-extrabold text-[#23110a]">
                Your played notes will appear here
              </p>
              <p className="text-[11px] sm:text-sm text-stone-700 max-w-md leading-snug sm:leading-relaxed">
                Press <strong className="text-[#23110a]">Start Mic</strong> and play notes on your flute—each main note logs in order.
              </p>
            </div>
          ) : (
            <div className="min-h-[126px] sm:min-h-[190px] rounded-xl sm:rounded-2xl bg-[#d9cbb3]/70 border border-[#b59d7a] p-2 sm:p-5">
              <div
                className={`grid ${
                  displayMode === 'both' ? 'grid-cols-4' : 'grid-cols-5'
                } sm:flex sm:flex-wrap gap-1.5 sm:gap-3`}
              >
                {history.map((item, idx) => {
                  const style = getSaptakMeta(item.saptakOffset);
                  const octaveWord = getOctaveLabel(item.saptakOffset, displayMode);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg sm:rounded-xl border border-t-[3px] sm:border-t-[4px] px-1 py-1.5 sm:px-4 sm:py-3 text-center transition shadow-xs sm:shadow-sm ${style.classicCardClass} ${
                        displayMode === 'both' ? 'sm:min-w-[92px]' : 'sm:min-w-[84px]'
                      }`}
                      title={
                        displayMode === 'western'
                          ? `#${idx + 1}: ${item.westernNote} (${octaveWord})`
                          : displayMode === 'sargam'
                            ? `#${idx + 1}: ${item.sargam} — ${octaveWord}`
                            : `#${idx + 1}: ${item.sargam} / ${item.westernNote} (${octaveWord})`
                      }
                    >
                      <div className="text-[8.5px] sm:text-[10px] font-bold text-stone-600 tabular-nums leading-none mb-1 sm:mb-1.5">
                        #{idx + 1}
                      </div>

                      {displayMode === 'both' && (
                        <>
                          <div className="text-lg sm:text-3xl font-display font-black leading-none text-[#1c0e08]">
                            {item.sargam}
                          </div>
                          <div className="text-[10px] sm:text-sm font-extrabold text-emerald-900 leading-tight mt-0.5 sm:mt-1.5">
                            {item.westernNote}
                          </div>
                          <div className="text-[8.5px] sm:text-[10px] font-bold text-stone-700 leading-none mt-0.5 truncate">
                            {octaveWord}
                          </div>
                        </>
                      )}

                      {displayMode === 'sargam' && (
                        <>
                          <div className="text-lg sm:text-4xl font-display font-black leading-none text-[#1c0e08]">
                            {item.sargam}
                          </div>
                          <div className="text-[8.5px] sm:text-[10px] font-bold text-stone-700 leading-none mt-1 sm:mt-1.5 truncate">
                            {octaveWord}
                          </div>
                        </>
                      )}

                      {displayMode === 'western' && (
                        <>
                          <div className="text-lg sm:text-4xl font-display font-black leading-none text-emerald-950">
                            {item.westernNote}
                          </div>
                          <div className="text-[8.5px] sm:text-[10px] font-bold text-stone-700 leading-none mt-1 sm:mt-1.5 truncate">
                            {octaveWord}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Mahogany Secondary Readout & Tuning Strip */}
        <div className="bg-[#2a140d] text-stone-100 border-t border-amber-500/35 px-2.5 py-2.5 sm:px-6 sm:py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
            {/* Smaller Secondary Readouts */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 sm:gap-5">
              {showSargam && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-[11px] font-semibold text-amber-300/90 whitespace-nowrap">
                    Sargam
                  </span>
                  <div className="flex items-baseline gap-1 bg-[#3c1e14] border border-amber-400/30 rounded-md sm:rounded-lg px-2 py-1 sm:px-3 sm:py-1.5 min-w-[46px] sm:min-w-[68px] justify-center">
                    <span className="text-sm sm:text-lg font-display font-extrabold text-amber-50 leading-none">
                      {detected ? detected.sargamDisplay : '—'}
                    </span>
                    {detected && (
                      <span className="hidden sm:inline text-[11px] font-medium text-amber-200/80 leading-none">
                        {detected.swaraShort}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {showWestern && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-300/90 whitespace-nowrap">
                    Western
                  </span>
                  <div className="flex items-baseline gap-1 bg-[#142d25] border border-emerald-400/30 rounded-md sm:rounded-lg px-2 py-1 sm:px-3 sm:py-1.5 min-w-[46px] sm:min-w-[68px] justify-center">
                    <span className="text-sm sm:text-lg font-display font-extrabold text-emerald-100 leading-none">
                      {detected ? detected.westernNote : '—'}
                    </span>
                  </div>
                </div>
              )}

              {detected && detectedOctaveLabel && saptakStyle && (
                <div className="inline-flex items-center gap-1.5 sm:gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border text-[10px] sm:text-[11px] font-bold ${saptakStyle.darkBadgeClass}`}>
                    {detectedOctaveLabel}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-stone-200 tabular-nums whitespace-nowrap">
                    {detected.freq.toFixed(0)} Hz
                  </span>
                </div>
              )}
            </div>

            {/* Subtle Inline Tuning & Signal Meters */}
            <div className="flex items-center gap-3 sm:gap-5 w-full md:w-auto md:min-w-[270px]">
              <div className="flex-1 space-y-0.5 sm:space-y-1">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-stone-300">
                  <span>{detected ? (isInTune ? 'In Tune' : detected.cents < 0 ? 'Flat' : 'Sharp') : 'Tuning'}</span>
                  <span className={`tabular-nums ${detected ? (isInTune ? 'text-emerald-300' : 'text-amber-300') : ''}`}>
                    {detected ? `${detected.cents > 0 ? `+${detected.cents}` : detected.cents}¢` : '0¢'}
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-[#452418] overflow-hidden border border-white/10">
                  <div className="absolute inset-y-0 left-[40%] right-[40%] bg-emerald-400/25" />
                  <div className="absolute inset-y-0 left-1/2 -translate-x-px w-px bg-stone-300/70" />
                  {detected && (
                    <div
                      className={`absolute top-0 bottom-0 w-2 -ml-1 rounded-full transition-all duration-75 ${
                        isInTune ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ left: `${centsPercent}%` }}
                    />
                  )}
                </div>
              </div>

              <div className="w-20 sm:w-24 shrink-0 space-y-0.5 sm:space-y-1">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-stone-300">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-amber-300" />
                    Signal
                  </span>
                  <span className="tabular-nums">{isListening ? `${inputLevel}%` : 'Off'}</span>
                </div>
                <div className="h-2 rounded-full bg-[#452418] overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-75"
                    style={{ width: `${isListening ? inputLevel : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] sm:text-[11px] text-stone-300">
            <span>Flute: <strong className="text-amber-200">{selectedScale.shortLabel}</strong><span className="hidden sm:inline text-stone-300"> ({selectedScale.label})</span></span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0" />
              <span>Private in browser</span>
            </span>
          </div>
        </div>
      </section>

      {/* Classic 3-Octave Reference Strip */}
      <section className="bg-[#f7f1e6] rounded-xl sm:rounded-2xl border border-[#b59d7a] shadow-xs p-3 sm:p-6 space-y-2.5 sm:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h2 className="text-sm sm:text-lg font-display font-extrabold text-[#23110a]">
            Live Scale Map ({selectedScale.shortLabel})
          </h2>
          <span className="text-xs text-stone-700 font-medium hidden sm:inline">
            Highlights each note as you play
          </span>
          <span className="text-[10px] text-stone-600 font-medium sm:hidden">
            Swipe sideways
          </span>
        </div>

        <div className="overflow-x-auto pb-1 -mx-1 px-1">
          <div className="min-w-[540px] sm:min-w-[600px] space-y-1.5 sm:space-y-2">
            {OCTAVE_ROWS.map(row => {
              const rowStyle = getSaptakMeta(row.offset);
              const primaryLabel = getOctaveLabel(row.offset, displayMode);
              const secondaryLabel = displayMode === 'sargam' ? row.sublabel : row.label;
              return (
                <div key={row.offset} className="flex items-center gap-2 sm:gap-2.5">
                  <div className="w-16 sm:w-20 shrink-0">
                    <div className="text-[10.5px] sm:text-xs font-extrabold text-[#23110a] leading-tight">{primaryLabel}</div>
                    {displayMode === 'both' && (
                      <div className="text-[9.5px] sm:text-[10px] font-medium text-stone-600 leading-tight">{secondaryLabel}</div>
                    )}
                  </div>
                  <div className="flex-1 grid grid-cols-12 gap-0.5 sm:gap-1">
                    {SWARA_MAP.map((swara, idx) => {
                      const cellMidi = selectedScale.rootMidi + row.offset * 12 + idx;
                      const cellWestern = WESTERN_NOTES[((cellMidi % 12) + 12) % 12];
                      const isActive = detected?.midi === cellMidi;
                      const displaySymbol = `${row.prefix}${swara.symbol}${row.suffix}`;
                      return (
                        <div
                          key={cellMidi}
                          className={`rounded-md sm:rounded-lg py-1 sm:py-1.5 px-0.5 text-center border transition-all duration-100 ${
                            isActive
                              ? `${rowStyle.activeCellClass} border-transparent scale-105 z-10`
                              : swara.type === 'Komal' || swara.type === 'Teevra'
                                ? 'bg-[#e6dac6] border-[#c4b195] text-stone-700'
                                : 'bg-[#fffdf9] border-[#b59d7a] text-[#23110a]'
                          }`}
                        >
                          {showSargam && (
                            <div className="text-[10px] sm:text-[11px] font-extrabold leading-none">{displaySymbol}</div>
                          )}
                          {showWestern && (
                            <div
                              className={`${
                                showSargam ? 'text-[9px] sm:text-[10px] mt-0.5 sm:mt-1 font-semibold' : 'text-[10px] sm:text-[11px] font-extrabold'
                              } leading-none ${isActive ? 'text-white font-bold' : showSargam ? 'text-stone-600' : ''}`}
                            >
                              {cellWestern}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How to Use Guide */}
      <section aria-labelledby="how-to-use-heading" className="bg-[#f7f1e6] rounded-2xl border border-[#b59d7a] p-4 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 id="how-to-use-heading" className="text-base sm:text-lg font-display font-extrabold text-[#23110a]">
            How to Use the Flute Note Detector
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            Follow these quick steps for the most accurate note and octave detection on any Western flute or bansuri.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              1. Choose the Correct Flute Scale
            </h3>
            <p>
              This is the most important step. Select the exact key written on your flute or bansuri (for example C Middle, G Bass, or E Bass) so every note, octave, and Sargam label matches your instrument.
            </p>
          </li>

          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              2. Pick Room Sensitivity
            </h3>
            <p>
              In a very silent room, choose <strong className="text-[#23110a]">Quiet</strong>. If you have a fan, AC, or background chatter nearby, choose <strong className="text-[#23110a]">Noisy</strong>. Otherwise, leave it on <strong className="text-[#23110a]">Normal</strong>.
            </p>
          </li>

          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              3. Stay Close to the Mic
            </h3>
            <p>
              Place your phone or laptop about 1 to 2 feet away from your flute. Do not stand far away from the microphone, or softer lower notes may not be picked up clearly.
            </p>
          </li>

          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              4. Blow Slowly &amp; Clearly
            </h3>
            <p>
              Start slowly with steady breath and use the right amount of air for the lower, middle, and higher octaves. Clean, focused tones without heavy wind noise lock in fastest.
            </p>
          </li>

          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              5. Read &amp; Copy Your Notes
            </h3>
            <p>
              Tap <strong className="text-[#23110a]">Start Mic</strong> and switch between <strong className="text-[#23110a]">Both</strong>, <strong className="text-[#23110a]">Sargam</strong> (Mandra, Madhya, Taar), or <strong className="text-[#23110a]">Western</strong> (Lower, Middle, Higher). Every played note logs in order and can be copied with one click.
            </p>
          </li>

          <li className="space-y-1">
            <h3 className="font-display font-extrabold text-[#23110a]">
              6. Pause Background Audio
            </h3>
            <p>
              For clean detection, practice without loud backing tracks, tanpura speakers right beside the mic, or another person talking in the room.
            </p>
          </li>
        </ol>
      </section>

      {/* Related Practice Tools */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-display font-extrabold text-[#23110a]">
          More Free Flute Practice Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onViewChange?.('learn_tuner')}
            className="text-left group min-h-[68px] bg-[#f7f1e6] hover:bg-[#efe4d0] active:bg-[#e7d8be] border border-[#b59d7a] hover:border-[#8a6539] rounded-2xl p-4 transition cursor-pointer flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#23110a]">
                <Radio className="w-4 h-4 text-amber-700" />
                <span>Online Flute Tuner</span>
              </div>
              <p className="text-xs text-stone-700">Precision A=440Hz needle tuner for fine-tuning each note.</p>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-[#8a3a0f] shrink-0 mt-0.5 transition" />
          </button>

          <button
            type="button"
            onClick={() => onViewChange?.('tanpura')}
            className="text-left group min-h-[68px] bg-[#f7f1e6] hover:bg-[#efe4d0] active:bg-[#e7d8be] border border-[#b59d7a] hover:border-[#8a6539] rounded-2xl p-4 transition cursor-pointer flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#23110a]">
                <Radio className="w-4 h-4 text-emerald-700" />
                <span>Tanpura Drone</span>
              </div>
              <p className="text-xs text-stone-700">Steady Pa-Sa / Ma-Sa drone to train your ear while practicing.</p>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-[#8a3a0f] shrink-0 mt-0.5 transition" />
          </button>

          <button
            type="button"
            onClick={() => onViewChange?.('note_key_converter')}
            className="text-left group min-h-[68px] bg-[#f7f1e6] hover:bg-[#efe4d0] active:bg-[#e7d8be] border border-[#b59d7a] hover:border-[#8a6539] rounded-2xl p-4 transition cursor-pointer flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-bold text-[#23110a]">
                <Music className="w-4 h-4 text-indigo-700" />
                <span>Note &amp; Key Converter</span>
              </div>
              <p className="text-xs text-stone-700">Convert Sargam notations between any two bansuri scales.</p>
            </div>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:text-[#8a3a0f] shrink-0 mt-0.5 transition" />
          </button>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-[#f7f1e6] rounded-2xl border border-[#b59d7a] p-4 sm:p-6 space-y-3 sm:space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-700" />
          <h2 className="text-base sm:text-lg font-display font-extrabold text-[#23110a]">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="divide-y divide-[#d4c3a7]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q} className="py-1.5 sm:py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full min-h-[44px] sm:min-h-0 flex items-center justify-between gap-3 text-left text-sm font-bold text-[#23110a] hover:text-[#8a3a0f] transition cursor-pointer py-1.5 sm:py-0"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 shrink-0 text-stone-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <p className={`mt-1.5 sm:mt-2 pb-2 sm:pb-0 text-xs sm:text-sm text-stone-700 leading-relaxed pr-4 sm:pr-6 ${isOpen ? 'block' : 'hidden'}`}>
                  {item.a}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default FluteNoteDetectorView;
