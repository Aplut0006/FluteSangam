import type {
  BolKey,
  MatraDef,
  PitchNote,
  PitchNoteOption,
  RiyazPreset,
  RiyazSettings,
  SampleRouteLayer,
  TablaSampleKey,
  TaalDef,
  TaalId,
} from './types';

export const ANCHOR_NOTE_INDEX = 1; // C#
export const ANCHOR_MIDI = 61; // C#4
export const ANCHOR_FREQ_HZ = 440 * Math.pow(2, (ANCHOR_MIDI - 69) / 12); // ~277.18 Hz

export const TABLA_SAMPLE_KEYS: TablaSampleKey[] = [
  'na',
  'ta',
  'tin',
  'tun',
  'ti',
  'te',
  'ge',
  'ge_short',
  'ke',
];

export const TABLA_SAMPLE_BASE_URL = '/audio/tabla/';

const RAW_NOTES: { note: PitchNote; bansuriHint: string; shortLabel: string }[] = [
  { note: 'C', bansuriHint: 'C Middle', shortLabel: 'C Middle' },
  { note: 'C#', bansuriHint: 'C# Middle (Native)', shortLabel: 'C# Mid' },
  { note: 'D', bansuriHint: 'D Middle', shortLabel: 'D Middle' },
  { note: 'D#', bansuriHint: 'D# Middle', shortLabel: 'D# Mid' },
  { note: 'E', bansuriHint: 'E Bass / E Middle', shortLabel: 'E Bass' },
  { note: 'F', bansuriHint: 'F Bass', shortLabel: 'F Bass' },
  { note: 'F#', bansuriHint: 'F# Bass', shortLabel: 'F# Bass' },
  { note: 'G', bansuriHint: 'G Bass', shortLabel: 'G Bass' },
  { note: 'G#', bansuriHint: 'G# Bass', shortLabel: 'G# Bass' },
  { note: 'A', bansuriHint: 'A Bass', shortLabel: 'A Bass' },
  { note: 'A#', bansuriHint: 'A# Bass', shortLabel: 'A# Bass' },
  { note: 'B', bansuriHint: 'B Bass', shortLabel: 'B Bass' },
];

/**
 * Maps any 12-tone Sa to the nearest semitone offset within -6..+5 relative to C#4 (MIDI 61).
 * Range spans G3 (-6) through F#4 (+5), keeping playbackRate naturally between ~0.70 and ~1.42.
 */
export function computeSemitoneOffsetFromAnchor(noteIndex: number): number {
  let diff = (noteIndex - ANCHOR_NOTE_INDEX + 12) % 12;
  if (diff > 5) diff -= 12;
  return diff;
}

export const PITCH_NOTE_OPTIONS: PitchNoteOption[] = RAW_NOTES.map((item, index) => {
  const semitoneOffset = computeSemitoneOffsetFromAnchor(index);
  return {
    note: item.note,
    index,
    semitoneOffset,
    anchorFreqHz: ANCHOR_FREQ_HZ * Math.pow(2, semitoneOffset / 12),
    bansuriHint: item.bansuriHint,
    shortLabel: item.shortLabel,
  };
});

export function getPitchOption(sa: PitchNote): PitchNoteOption {
  return PITCH_NOTE_OPTIONS.find((opt) => opt.note === sa) ?? PITCH_NOTE_OPTIONS[0];
}

export function getSaFrequencyHz(sa: PitchNote, cents: number): number {
  const opt = getPitchOption(sa);
  return ANCHOR_FREQ_HZ * Math.pow(2, (opt.semitoneOffset + cents / 100) / 12);
}

/**
 * Exact Dayan + Bayan sample routing table.
 * Dayan pitched strokes follow Sa + cents; dry strokes shift lightly (25%); Bayan stays unshifted (1.0).
 */
export const BOL_ROUTING: Record<BolKey, SampleRouteLayer[]> = {
  dha: [
    { sample: 'na', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 },
    { sample: 'ge', drum: 'bayan', pitchMode: 'unshifted', gain: 1.0 },
  ],
  dhin: [
    { sample: 'tin', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 },
    { sample: 'ge', drum: 'bayan', pitchMode: 'unshifted', gain: 1.0 },
  ],
  dhi: [
    { sample: 'tin', drum: 'dayan', pitchMode: 'pitched', gain: 0.92 },
    { sample: 'ge_short', drum: 'bayan', pitchMode: 'unshifted', gain: 1.0 },
  ],
  na: [{ sample: 'na', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 }],
  ta: [{ sample: 'ta', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 }],
  tin: [{ sample: 'tin', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 }],
  tun: [{ sample: 'tun', drum: 'dayan', pitchMode: 'pitched', gain: 1.0 }],
  ti: [{ sample: 'ti', drum: 'dayan', pitchMode: 'dry', gain: 0.95 }],
  ra: [{ sample: 'te', drum: 'dayan', pitchMode: 'dry', gain: 0.92 }],
  ge: [{ sample: 'ge', drum: 'bayan', pitchMode: 'unshifted', gain: 1.0 }],
  ka: [{ sample: 'ke', drum: 'bayan', pitchMode: 'unshifted', gain: 0.9 }],
  ki: [{ sample: 'ke', drum: 'bayan', pitchMode: 'unshifted', gain: 0.75 }],
  kat: [{ sample: 'ke', drum: 'bayan', pitchMode: 'unshifted', gain: 1.15 }],
};

function single(
  number: number,
  bol: BolKey,
  label: string,
  devanagari: string,
  accent = 0.86
): MatraDef {
  return {
    number,
    displayLabel: label,
    displayDevanagari: devanagari,
    events: [{ bol, label, devanagari, offset: 0, accent }],
  };
}

const DHA_GE = (number: number): MatraDef => ({
  number,
  displayLabel: 'DhaGe',
  displayDevanagari: 'धागे',
  events: [
    { bol: 'dha', label: 'Dha', devanagari: 'धा', offset: 0, accent: 0.98 },
    { bol: 'ge', label: 'Ge', devanagari: 'गे', offset: 0.5, accent: 0.82 },
  ],
});

const TI_RA_KI_TA = (number: number): MatraDef => ({
  number,
  displayLabel: 'TiRaKiTa',
  displayDevanagari: 'तिरकिट',
  events: [
    { bol: 'ti', label: 'Ti', devanagari: 'ति', offset: 0, accent: 0.9 },
    { bol: 'ra', label: 'Ra', devanagari: 'र', offset: 0.25, accent: 0.72 },
    { bol: 'ki', label: 'Ki', devanagari: 'कि', offset: 0.5, accent: 0.82 },
    { bol: 'ta', label: 'Ta', devanagari: 'ट', offset: 0.75, accent: 0.8 },
  ],
});

const NA_DHIN = (number: number): MatraDef => ({
  number,
  displayLabel: 'NaDhin',
  displayDevanagari: 'नाधिं',
  events: [
    { bol: 'na', label: 'Na', devanagari: 'ना', offset: 0, accent: 0.84 },
    { bol: 'dhin', label: 'Dhin', devanagari: 'धिं', offset: 0.5, accent: 0.9 },
  ],
});

const NA_TIN = (number: number): MatraDef => ({
  number,
  displayLabel: 'NaTin',
  displayDevanagari: 'नातिं',
  events: [
    { bol: 'na', label: 'Na', devanagari: 'ना', offset: 0, accent: 0.82 },
    { bol: 'tin', label: 'Tin', devanagari: 'तिं', offset: 0.5, accent: 0.86 },
  ],
});

const NA_GE = (number: number): MatraDef => ({
  number,
  displayLabel: 'NaGe',
  displayDevanagari: 'नागे',
  events: [
    { bol: 'na', label: 'Na', devanagari: 'ना', offset: 0, accent: 0.84 },
    { bol: 'ge', label: 'Ge', devanagari: 'गे', offset: 0.5, accent: 0.86 },
  ],
});

const restMatra = (number: number): MatraDef => ({
  number,
  displayLabel: '-',
  displayDevanagari: '-',
  events: [],
});

export const TAALS: TaalDef[] = [
  {
    id: 'teentaal',
    name: 'Teentaal',
    devanagariName: 'तीनताल',
    matrasCount: 16,
    vibhags: [4, 4, 4, 4],
    signs: { 1: 'X', 5: '2', 9: '0', 13: '3' },
    defaultBpm: 120,
    character: 'Balanced 16-beat king of Hindustani classical taals',
    matras: [
      single(1, 'dha', 'Dha', 'धा', 1.15),
      single(2, 'dhin', 'Dhin', 'धिं', 0.86),
      single(3, 'dhin', 'Dhin', 'धिं', 0.82),
      single(4, 'dha', 'Dha', 'धा', 0.9),
      single(5, 'dha', 'Dha', 'धा', 1.0),
      single(6, 'dhin', 'Dhin', 'धिं', 0.85),
      single(7, 'dhin', 'Dhin', 'धिं', 0.82),
      single(8, 'dha', 'Dha', 'धा', 0.9),
      single(9, 'dha', 'Dha', 'धा', 0.76),
      single(10, 'tin', 'Tin', 'तिं', 0.82),
      single(11, 'tin', 'Tin', 'तिं', 0.78),
      single(12, 'ta', 'Ta', 'ता', 0.84),
      single(13, 'ta', 'Ta', 'ता', 0.98),
      single(14, 'dhin', 'Dhin', 'धिं', 0.86),
      single(15, 'dhin', 'Dhin', 'धिं', 0.84),
      single(16, 'dha', 'Dha', 'धा', 0.92),
    ],
  },
  {
    id: 'keherwa',
    name: 'Keherwa',
    devanagariName: 'कहरवा',
    matrasCount: 8,
    vibhags: [4, 4],
    signs: { 1: 'X', 5: '0' },
    defaultBpm: 95,
    character: 'Light 8-beat groove ideal for bhajans, geet, and Bollywood songs',
    matras: [
      single(1, 'dha', 'Dha', 'धा', 1.12),
      single(2, 'ge', 'Ge', 'गे', 0.84),
      single(3, 'na', 'Na', 'ना', 0.82),
      single(4, 'ti', 'Ti', 'ति', 0.78),
      single(5, 'na', 'Na', 'ना', 0.76),
      single(6, 'ka', 'Ka', 'क', 0.74),
      single(7, 'dhi', 'Dhi', 'धि', 0.86),
      single(8, 'na', 'Na', 'ना', 0.84),
    ],
  },
  {
    id: 'dadra',
    name: 'Dadra',
    devanagariName: 'दादरा',
    matrasCount: 6,
    vibhags: [3, 3],
    signs: { 1: 'X', 4: '0' },
    defaultBpm: 100,
    character: 'Lilting 6-beat waltz-like cycle for semi-classical and folk tunes',
    matras: [
      single(1, 'dha', 'Dha', 'धा', 1.12),
      single(2, 'dhin', 'Dhin', 'धिं', 0.86),
      single(3, 'na', 'Na', 'ना', 0.8),
      single(4, 'dha', 'Dha', 'धा', 0.76),
      single(5, 'tin', 'Tin', 'तिं', 0.8),
      single(6, 'na', 'Na', 'ना', 0.82),
    ],
  },
  {
    id: 'rupak',
    name: 'Rupak',
    devanagariName: 'रूपक',
    matrasCount: 7,
    vibhags: [3, 2, 2],
    signs: { 1: '0', 4: '2', 6: '3' },
    samIsKhali: true,
    defaultBpm: 80,
    character: 'Asymmetric 7-beat cycle with a distinctive open opening phrase',
    specialNote:
      'Convention note: In Rupak Taal, beat 1 is traditionally marked Khali (0, wave) while simultaneously serving as Sam (the start and resolution point of the cycle). Listen for the bright open "Tin" rather than a heavy bass strike on beat 1.',
    matras: [
      single(1, 'tin', 'Tin', 'तिं', 1.08),
      single(2, 'tin', 'Tin', 'तिं', 0.82),
      single(3, 'na', 'Na', 'ना', 0.8),
      single(4, 'dhin', 'Dhin', 'धिं', 0.98),
      single(5, 'na', 'Na', 'ना', 0.82),
      single(6, 'dhin', 'Dhin', 'धिं', 0.96),
      single(7, 'na', 'Na', 'ना', 0.84),
    ],
  },
  {
    id: 'jhaptal',
    name: 'Jhaptal',
    devanagariName: 'झपताल',
    matrasCount: 10,
    vibhags: [2, 3, 2, 3],
    signs: { 1: 'X', 3: '2', 6: '0', 8: '3' },
    defaultBpm: 85,
    character: 'Poised 10-beat classical taal with a 2+3+2+3 sway',
    matras: [
      single(1, 'dhi', 'Dhi', 'धि', 1.12),
      single(2, 'na', 'Na', 'ना', 0.8),
      single(3, 'dhi', 'Dhi', 'धि', 0.98),
      single(4, 'dhi', 'Dhi', 'धि', 0.84),
      single(5, 'na', 'Na', 'ना', 0.82),
      single(6, 'ti', 'Ti', 'ति', 0.76),
      single(7, 'na', 'Na', 'ना', 0.78),
      single(8, 'dhi', 'Dhi', 'धि', 0.98),
      single(9, 'dhi', 'Dhi', 'धि', 0.86),
      single(10, 'na', 'Na', 'ना', 0.82),
    ],
  },
  {
    id: 'ektaal',
    name: 'Ektaal',
    devanagariName: 'एकताल',
    matrasCount: 12,
    vibhags: [2, 2, 2, 2, 2, 2],
    signs: { 1: 'X', 3: '0', 5: '2', 7: '0', 9: '3', 11: '4' },
    defaultBpm: 72,
    character: 'Grand 12-beat khayal taal featuring crisp DhaGe and TiRaKiTa bols',
    matras: [
      single(1, 'dhin', 'Dhin', 'धिं', 1.14),
      single(2, 'dhin', 'Dhin', 'धिं', 0.84),
      DHA_GE(3),
      TI_RA_KI_TA(4),
      single(5, 'tun', 'Tu', 'तु', 0.98),
      single(6, 'na', 'Na', 'ना', 0.82),
      single(7, 'kat', 'Kat', 'कत', 0.9),
      single(8, 'ta', 'Ta', 'ता', 0.86),
      DHA_GE(9),
      TI_RA_KI_TA(10),
      single(11, 'dhin', 'Dhin', 'धिं', 0.98),
      single(12, 'na', 'Na', 'ना', 0.84),
    ],
  },
  {
    id: 'bhajani',
    name: 'Bhajani',
    devanagariName: 'भजनी',
    matrasCount: 8,
    vibhags: [4, 4],
    signs: { 1: 'X', 5: '0' },
    defaultBpm: 96,
    character: 'Devotional 8-beat theka with flowing sustains and upbeat NaGe swings',
    matras: [
      single(1, 'dhin', 'Dhin', 'धिं', 1.12),
      NA_DHIN(2),
      restMatra(3),
      NA_GE(4),
      single(5, 'dhin', 'Dhin', 'धिं', 0.78),
      NA_TIN(6),
      restMatra(7),
      NA_GE(8),
    ],
  },
  {
    id: 'deepchandi',
    name: 'Deepchandi',
    devanagariName: 'दीपचन्दी',
    matrasCount: 14,
    vibhags: [3, 4, 3, 4],
    signs: { 1: 'X', 4: '2', 8: '0', 11: '3' },
    defaultBpm: 90,
    character: 'Graceful 14-beat semi-classical taal with open sustains for thumri and bhajans',
    matras: [
      single(1, 'dha', 'Dha', 'धा', 1.14),
      single(2, 'dhin', 'Dhin', 'धिं', 0.86),
      restMatra(3),
      single(4, 'dha', 'Dha', 'धा', 0.98),
      single(5, 'dha', 'Dha', 'धा', 0.86),
      single(6, 'tin', 'Tin', 'तिं', 0.84),
      restMatra(7),
      single(8, 'ta', 'Ta', 'ता', 0.76),
      single(9, 'tin', 'Tin', 'तिं', 0.82),
      restMatra(10),
      single(11, 'dha', 'Dha', 'धा', 0.98),
      single(12, 'dha', 'Dha', 'धा', 0.86),
      single(13, 'dhin', 'Dhin', 'धिं', 0.88),
      restMatra(14),
    ],
  },
];

export const TAAL_BY_ID: Record<TaalId, TaalDef> = TAALS.reduce(
  (acc, taal) => {
    acc[taal.id] = taal;
    return acc;
  },
  {} as Record<TaalId, TaalDef>
);

export function getVibhagGroups(taal: TaalDef): {
  index: number;
  startMatra: number;
  sign: string;
  matras: MatraDef[];
}[] {
  const groups: {
    index: number;
    startMatra: number;
    sign: string;
    matras: MatraDef[];
  }[] = [];
  let cursor = 0;
  taal.vibhags.forEach((size, index) => {
    const slice = taal.matras.slice(cursor, cursor + size);
    const startMatra = cursor + 1;
    groups.push({
      index,
      startMatra,
      sign: taal.signs[startMatra] ?? '',
      matras: slice,
    });
    cursor += size;
  });
  return groups;
}

export const DEFAULT_RIYAZ_SETTINGS: RiyazSettings = {
  taalId: 'teentaal',
  sa: 'C',
  cents: 0,
  bpm: 120,
  layakari: 1,
  countIn: false,
  audioMode: 'auto',
  bolScript: 'both',
  tanpuraEnabled: false,
  tanpuraString: 'Pa',
  wakeLockEnabled: true,
  autoRise: {
    enabled: false,
    incrementBpm: 5,
    everyAvartans: 4,
    targetBpm: 160,
  },
  mixer: {
    master: 0.85,
    dayan: 0.9,
    bayan: 0.88,
    tanpura: 0.45,
    samEmphasis: true,
  },
};

export const STARTER_PRESETS: RiyazPreset[] = [
  {
    id: 'starter-teentaal-120',
    name: 'C Middle · Teentaal 120',
    createdAt: 1700000000001,
    isStarter: true,
    settings: {
      taalId: 'teentaal',
      sa: 'C',
      bpm: 120,
      cents: 0,
      layakari: 1,
      tanpuraEnabled: false,
    },
  },
  {
    id: 'starter-rupak-80',
    name: 'G Bass · Rupak 80',
    createdAt: 1700000000002,
    isStarter: true,
    settings: {
      taalId: 'rupak',
      sa: 'G',
      bpm: 80,
      cents: 0,
      layakari: 1,
      tanpuraEnabled: false,
    },
  },
  {
    id: 'starter-keherwa-95',
    name: 'C Middle · Keherwa 95',
    createdAt: 1700000000003,
    isStarter: true,
    settings: {
      taalId: 'keherwa',
      sa: 'C',
      bpm: 95,
      cents: 0,
      layakari: 1,
      tanpuraEnabled: false,
    },
  },
];
