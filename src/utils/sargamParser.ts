export type BlowingStrength = 'soft' | 'medium' | 'strong';
export type HoleState = 0 | 0.5 | 1;

export interface BansuriScale {
  id: string;
  label: string;
  shortLabel: string;
  saMidi: number;
  octaveName: 'Bass' | 'Middle';
  saNoteName: string;
}

export const BANSURI_SCALES: BansuriScale[] = [
  { id: 'E', label: 'E Bass (E4)', shortLabel: 'E Bass', saMidi: 64, octaveName: 'Bass', saNoteName: 'E4' },
  { id: 'F', label: 'F Bass (F4)', shortLabel: 'F Bass', saMidi: 65, octaveName: 'Bass', saNoteName: 'F4' },
  { id: 'F#', label: 'F# Bass (F#4)', shortLabel: 'F# Bass', saMidi: 66, octaveName: 'Bass', saNoteName: 'F#4' },
  { id: 'G', label: 'G Bass (G4 · Default)', shortLabel: 'G Bass', saMidi: 67, octaveName: 'Bass', saNoteName: 'G4' },
  { id: 'G#', label: 'G# Bass (G#4)', shortLabel: 'G# Bass', saMidi: 68, octaveName: 'Bass', saNoteName: 'G#4' },
  { id: 'A', label: 'A Middle (A4)', shortLabel: 'A Mid', saMidi: 69, octaveName: 'Middle', saNoteName: 'A4' },
  { id: 'A#', label: 'A# Middle (A#4)', shortLabel: 'A# Mid', saMidi: 70, octaveName: 'Middle', saNoteName: 'A#4' },
  { id: 'B', label: 'B Middle (B4)', shortLabel: 'B Mid', saMidi: 71, octaveName: 'Middle', saNoteName: 'B4' },
  { id: 'C', label: 'C Middle (C5)', shortLabel: 'C Mid', saMidi: 72, octaveName: 'Middle', saNoteName: 'C5' },
  { id: 'C#', label: 'C# Middle (C#5)', shortLabel: 'C# Mid', saMidi: 73, octaveName: 'Middle', saNoteName: 'C#5' },
  { id: 'D', label: 'D Middle (D5)', shortLabel: 'D Mid', saMidi: 74, octaveName: 'Middle', saNoteName: 'D5' },
  { id: 'D#', label: 'D# Middle (D#5)', shortLabel: 'D# Mid', saMidi: 75, octaveName: 'Middle', saNoteName: 'D#5' },
  { id: 'E5', label: 'E Middle (E5)', shortLabel: 'E Mid', saMidi: 76, octaveName: 'Middle', saNoteName: 'E5' },
];

export const DEFAULT_SCALE_ID = 'G';

export function getScaleById(scaleId: string): BansuriScale {
  const normalized = scaleId.trim().toUpperCase();
  return (
    BANSURI_SCALES.find((s) => s.id.toUpperCase() === normalized) ||
    BANSURI_SCALES.find((s) => s.id === DEFAULT_SCALE_ID)!
  );
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): string {
  const rounded = Math.round(midi);
  const note = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return `${note}${octave}`;
}

export interface SwaraDefinition {
  swara: string;
  label: string;
  semitoneOffset: number;
  octave: -1 | 0 | 1;
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
  blowing: BlowingStrength;
  description: string;
}

export const SWARA_MAP: Record<string, SwaraDefinition> = {
  '.M': { swara: '.M', label: 'Mandra Ma', semitoneOffset: -7, octave: -1, holes: [1, 1, 1, 1, 1, 1, 1], blowing: 'soft', description: 'All 7 holes closed (including side pinky hole 7), soft breath' },
  '.m': { swara: '.m', label: 'Mandra Teevra Ma', semitoneOffset: -6, octave: -1, holes: [1, 1, 1, 1, 1, 1, 1], blowing: 'soft', description: 'All 7 holes closed (side pinky hole 7), gentle breath' },
  '.P': { swara: '.P', label: 'Mandra Pa', semitoneOffset: -5, octave: -1, holes: [1, 1, 1, 1, 1, 1, 0], blowing: 'soft', description: 'Holes 1–6 closed, side hole 7 open, soft breath' },
  '.d': { swara: '.d', label: 'Mandra Komal Dha', semitoneOffset: -4, octave: -1, holes: [1, 1, 1, 1, 1, 0.5, 0], blowing: 'soft', description: 'Hole 6 half-open, soft breath' },
  '.D': { swara: '.D', label: 'Mandra Dha', semitoneOffset: -3, octave: -1, holes: [1, 1, 1, 1, 1, 0, 0], blowing: 'soft', description: 'Holes 1–5 closed, soft breath' },
  '.n': { swara: '.n', label: 'Mandra Komal Ni', semitoneOffset: -2, octave: -1, holes: [1, 1, 1, 1, 0.5, 0, 0], blowing: 'soft', description: 'Hole 5 half-open, soft breath' },
  '.N': { swara: '.N', label: 'Mandra Ni', semitoneOffset: -1, octave: -1, holes: [1, 1, 1, 1, 0, 0, 0], blowing: 'soft', description: 'Holes 1–4 closed, soft breath' },

  'S': { swara: 'S', label: 'Madhya Sa', semitoneOffset: 0, octave: 0, holes: [1, 1, 1, 0, 0, 0, 0], blowing: 'medium', description: 'Holes 1–3 closed, steady breath' },
  'r': { swara: 'r', label: 'Komal Re', semitoneOffset: 1, octave: 0, holes: [1, 1, 0.5, 0, 0, 0, 0], blowing: 'medium', description: 'Hole 3 half-open, steady breath' },
  'R': { swara: 'R', label: 'Shuddha Re', semitoneOffset: 2, octave: 0, holes: [1, 1, 0, 0, 0, 0, 0], blowing: 'medium', description: 'Holes 1–2 closed, steady breath' },
  'g': { swara: 'g', label: 'Komal Ga', semitoneOffset: 3, octave: 0, holes: [1, 0.5, 0, 0, 0, 0, 0], blowing: 'medium', description: 'Hole 2 half-open, steady breath' },
  'G': { swara: 'G', label: 'Shuddha Ga', semitoneOffset: 4, octave: 0, holes: [1, 0, 0, 0, 0, 0, 0], blowing: 'medium', description: 'Only Hole 1 closed, steady breath' },
  'M': { swara: 'M', label: 'Shuddha Ma', semitoneOffset: 5, octave: 0, holes: [0.5, 0, 0, 0, 0, 0, 0], blowing: 'medium', description: 'Hole 1 half-open vertically, steady breath' },
  'M^': { swara: 'M^', label: 'Teevra Ma', semitoneOffset: 6, octave: 0, holes: [0, 0, 0, 0, 0, 0, 0], blowing: 'medium', description: 'All 7 holes open, steady breath' },
  'm': { swara: 'm', label: 'Teevra Ma', semitoneOffset: 6, octave: 0, holes: [0, 0, 0, 0, 0, 0, 0], blowing: 'medium', description: 'All 7 holes open, steady breath' },
  'P': { swara: 'P', label: 'Madhya Pa', semitoneOffset: 7, octave: 0, holes: [1, 1, 1, 1, 1, 1, 0], blowing: 'medium', description: 'Holes 1–6 closed, side hole 7 open, firm breath' },
  'd': { swara: 'd', label: 'Komal Dha', semitoneOffset: 8, octave: 0, holes: [1, 1, 1, 1, 1, 0.5, 0], blowing: 'medium', description: 'Hole 6 half-open, medium breath' },
  'D': { swara: 'D', label: 'Shuddha Dha', semitoneOffset: 9, octave: 0, holes: [1, 1, 1, 1, 1, 0, 0], blowing: 'medium', description: 'Holes 1–5 closed, medium breath' },
  'n': { swara: 'n', label: 'Komal Ni', semitoneOffset: 10, octave: 0, holes: [1, 1, 1, 1, 0.5, 0, 0], blowing: 'medium', description: 'Hole 5 half-open, medium breath' },
  'N': { swara: 'N', label: 'Shuddha Ni', semitoneOffset: 11, octave: 0, holes: [1, 1, 1, 1, 0, 0, 0], blowing: 'medium', description: 'Holes 1–4 closed, medium breath' },

  "S'": { swara: "S'", label: 'Taar Sa', semitoneOffset: 12, octave: 1, holes: [1, 1, 1, 0, 0, 0, 0], blowing: 'strong', description: 'Holes 1–3 closed, strong focused breath' },
  "r'": { swara: "r'", label: 'Taar Komal Re', semitoneOffset: 13, octave: 1, holes: [1, 1, 0.5, 0, 0, 0, 0], blowing: 'strong', description: 'Hole 3 half-open, strong breath' },
  "R'": { swara: "R'", label: 'Taar Shuddha Re', semitoneOffset: 14, octave: 1, holes: [1, 1, 0, 0, 0, 0, 0], blowing: 'strong', description: 'Holes 1–2 closed, strong breath' },
  "g'": { swara: "g'", label: 'Taar Komal Ga', semitoneOffset: 15, octave: 1, holes: [1, 0.5, 0, 0, 0, 0, 0], blowing: 'strong', description: 'Hole 2 half-open, strong breath' },
  "G'": { swara: "G'", label: 'Taar Shuddha Ga', semitoneOffset: 16, octave: 1, holes: [1, 0, 0, 0, 0, 0, 0], blowing: 'strong', description: 'Only Hole 1 closed, strong breath' },
  "M'": { swara: "M'", label: 'Taar Shuddha Ma', semitoneOffset: 17, octave: 1, holes: [0.5, 0, 0, 0, 0, 0, 0], blowing: 'strong', description: 'Hole 1 half-open, strong breath' },
  "m'": { swara: "m'", label: 'Taar Teevra Ma', semitoneOffset: 18, octave: 1, holes: [0, 0, 0, 0, 0, 0, 0], blowing: 'strong', description: 'All holes open, strong breath' },
  "P'": { swara: "P'", label: 'Taar Pa', semitoneOffset: 19, octave: 1, holes: [0, 1, 1, 1, 1, 1, 0], blowing: 'strong', description: 'Top hole vented, holes 2–6 closed' },
};

export function getEffectiveHoles(
  swara: string,
  baseHoles: number[],
  taarPaVented: boolean
): [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState] {
  if (swara === "P'") {
    return taarPaVented ? [0, 1, 1, 1, 1, 1, 0] : [1, 1, 1, 1, 1, 1, 0];
  }
  const padded: HoleState[] = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 7; i++) {
    const v = baseHoles[i];
    padded[i] = v === 1 ? 1 : v === 0.5 ? 0.5 : 0;
  }
  return padded as [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
}

/**
 * Returns the 0-based hole index where the active note's controlling finger sits,
 * or null when all 7 holes are open (e.g. Teevra Ma M^).
 */
export function getActiveNoteHoleIndex(
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState],
  swara?: string
): number | null {
  if (swara === "P'" && holes[0] === 0) return 0;
  const halfIdx = holes.indexOf(0.5);
  if (halfIdx !== -1) return halfIdx;
  for (let i = holes.length - 1; i >= 0; i--) {
    if (holes[i] === 1) return i;
  }
  return null;
}

export interface ParsedNoteEvent {
  id: string;
  swara: string;
  label: string;
  semitoneOffset: number;
  octave: -1 | 0 | 1;
  holes: number[];
  blowing: BlowingStrength;
  durationBeats: number;
  isRest: boolean;
  rawToken: string;
  barBefore?: boolean;
  subdivided?: boolean;
}

export interface SargamParseResult {
  events: ParsedNoteEvent[];
  warnings: string[];
  barIndices: number[]; // indices where a visual bar line precedes the note
}

export interface PresetMelody {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
  notes: string;
}

export const PRESET_MELODIES: PresetMelody[] = [
  {
    id: 'bhoopali',
    title: 'Raag Bhoopali',
    subtitle: 'Pentatonic evening classic',
    bpm: 88,
    notes: "S R G P D S' - | S' D P G R S -",
  },
  {
    id: 'alankar1',
    title: 'Alankar 1',
    subtitle: 'Pure Shuddha Sargam',
    bpm: 96,
    notes: "S R G M | P D N S' | S' N D P | M G R S",
  },
  {
    id: 'yaman',
    title: 'Raag Yaman',
    subtitle: 'Teevra Ma evening raga',
    bpm: 82,
    notes: ".N R G m D N S' - | S' N D P m G R S",
  },
  {
    id: 'durga',
    title: 'Raag Durga',
    subtitle: 'Serene Shuddha Ma phrase',
    bpm: 86,
    notes: "S R M P D S' - | S' D P M R S .D S -",
  },
];

export const DEFAULT_NOTES_TEXT = "S R G M P D N S'";

export const QUICK_TAP_NOTES: Array<{ token: string; title: string; group: 'mandra' | 'madhya' | 'taar' | 'ctrl' }> = [
  { token: '.P', title: 'Mandra Pa', group: 'mandra' },
  { token: '.d', title: 'Mandra Komal Dha', group: 'mandra' },
  { token: '.D', title: 'Mandra Dha', group: 'mandra' },
  { token: '.n', title: 'Mandra Komal Ni', group: 'mandra' },
  { token: '.N', title: 'Mandra Ni', group: 'mandra' },
  { token: 'S', title: 'Sa', group: 'madhya' },
  { token: 'r', title: 'Komal Re', group: 'madhya' },
  { token: 'R', title: 'Shuddha Re', group: 'madhya' },
  { token: 'g', title: 'Komal Ga', group: 'madhya' },
  { token: 'G', title: 'Shuddha Ga', group: 'madhya' },
  { token: 'M', title: 'Shuddha Ma', group: 'madhya' },
  { token: 'M^', title: 'Teevra Ma (All holes open)', group: 'madhya' },
  { token: 'P', title: 'Pa', group: 'madhya' },
  { token: 'd', title: 'Komal Dha', group: 'madhya' },
  { token: 'D', title: 'Shuddha Dha', group: 'madhya' },
  { token: 'n', title: 'Komal Ni', group: 'madhya' },
  { token: 'N', title: 'Shuddha Ni', group: 'madhya' },
  { token: "S'", title: 'Taar Sa', group: 'taar' },
  { token: "r'", title: 'Taar Komal Re', group: 'taar' },
  { token: "R'", title: 'Taar Shuddha Re', group: 'taar' },
  { token: "g'", title: 'Taar Komal Ga', group: 'taar' },
  { token: "G'", title: 'Taar Shuddha Ga', group: 'taar' },
  { token: "M'", title: 'Taar Shuddha Ma', group: 'taar' },
  { token: "P'", title: 'Taar Pa', group: 'taar' },
  { token: '.M', title: 'Mandra Ma (Side Hole 7)', group: 'mandra' },
  { token: '-', title: 'Sustain +1 beat', group: 'ctrl' },
  { token: ',', title: 'Rest 1 beat', group: 'ctrl' },
  { token: '|', title: 'Bar separator', group: 'ctrl' },
];

// Normalize Devanagari swaras (including common komal/teevra modifiers) to ASCII Sargam
function normalizeDevanagari(input: string): string {
  let out = input;

  // Smart apostrophes/quotes to ASCII single quote
  out = out.replace(/[’‘′`]/g, "'");
  // Normalize common Unicode middle dots to ASCII period
  out = out.replace(/[•·।॥]/g, (m) => (m === '।' || m === '॥' ? ' | ' : '.'));
  // Handle em/en dash as sustain
  out = out.replace(/[–—]/g, '-');

  // Devanagari komal (nukta \u093C or underscore) and teevra (vertical line \u0951 or #)
  out = out.replace(/रे\u093C|रे_/g, ' r ');
  out = out.replace(/ग\u093C|ग_/g, ' g ');
  out = out.replace(/ध\u093C|ध_/g, ' d ');
  out = out.replace(/नि\u093C|नि_|नी\u093C|नी_/g, ' n ');
  out = out.replace(/म\u0951|म#|म\u093C|म'/g, " m ");

  // Handle octave markers attached right after/before Devanagari before base swap
  const devMap: Array<[RegExp, string]> = [
    [/सा/g, 'S'],
    [/रे/g, 'R'],
    [/ग/g, 'G'],
    [/म/g, 'M'],
    [/प/g, 'P'],
    [/ध/g, 'D'],
    [/नी|नि/g, 'N'],
    [/स/g, 'S'],
    [/र/g, 'R'],
    [/न/g, 'N'],
  ];

  // Replace Devanagari letters in place without forcing spaces so compact grouping & dots/apostrophes still work
  for (const [pattern, replacement] of devMap) {
    out = out.replace(pattern, replacement);
  }

  return out;
}

interface RawUnit {
  kind: 'note' | 'sustain' | 'rest' | 'bar' | 'unknown';
  token: string;
}

// Tokenize a single non-whitespace chunk into swara units
function tokenizeChunk(chunk: string): RawUnit[] {
  const units: RawUnit[] = [];
  let i = 0;

  while (i < chunk.length) {
    const ch = chunk[i];

    if (ch === '|') {
      units.push({ kind: 'bar', token: '|' });
      i++;
      continue;
    }

    if (ch === ',') {
      units.push({ kind: 'rest', token: ',' });
      i++;
      continue;
    }

    if (ch === '-') {
      units.push({ kind: 'sustain', token: '-' });
      i++;
      continue;
    }

    // Mandra octave prefix '.'
    let prefix = '';
    if (ch === '.' && i + 1 < chunk.length && /[SRGMPDNrgdnm]/.test(chunk[i + 1])) {
      prefix = '.';
      i++;
    }

    const base = chunk[i];
    if (!base) break;

    if (/[SRGMPDNrgdnm]/.test(base)) {
      let token = base;
      i++;

      // Handle M^ or M# -> M^ (Teevra Ma, all 7 holes open)
      if (token === 'M' && (chunk[i] === '^' || chunk[i] === '#')) {
        token = 'M^';
        i++;
      }

      // Handle optional komal/sustain underscore after uppercase
      if (chunk[i] === '_' && /[RDGN]/.test(token)) {
        token = token.toLowerCase();
        i++;
      }

      // Handle Taar octave suffix "'"
      let suffix = '';
      if (chunk[i] === "'") {
        suffix = "'";
        i++;
      }

      // Prevent invalid combinations like lowercase 's' or 'p'
      const normalizedKey = `${prefix}${token}${suffix}`;
      if (SWARA_MAP[normalizedKey]) {
        units.push({ kind: 'note', token: normalizedKey });
      } else if (token === 'M^' && SWARA_MAP[`${prefix}m${suffix}`]) {
        units.push({ kind: 'note', token: `${prefix}m${suffix}` });
      } else {
        // Check fallback: e.g., s -> S, p -> P
        const altKey = `${prefix}${token.toUpperCase()}${suffix}`;
        if (SWARA_MAP[altKey]) {
          units.push({ kind: 'note', token: altKey });
        } else {
          units.push({ kind: 'unknown', token: normalizedKey });
        }
      }
      continue;
    }

    // Ignore harmless grouping punctuation quietly
    if (/[()\[\]{}:;\/\\!?"~^*+]/.test(ch)) {
      i++;
      continue;
    }

    // Collect unknown word/char
    units.push({ kind: 'unknown', token: ch });
    i++;
  }

  return units;
}

export function parseSargam(input: string, taarPaVented = true): SargamParseResult {
  const normalized = normalizeDevanagari(input || '');
  const warningsSet = new Set<string>();
  const events: ParsedNoteEvent[] = [];
  const barIndices: number[] = [];

  const chunks = normalized.trim().split(/\s+/).filter(Boolean);
  let pendingBar = false;
  let counter = 0;

  for (const chunk of chunks) {
    const units = tokenizeChunk(chunk);
    const noteUnits = units.filter((u) => u.kind === 'note');
    const isGroupedFast = noteUnits.length > 1 && units.every((u) => u.kind === 'note' || u.kind === 'sustain' || u.kind === 'bar');

    // When notes are grouped without spaces (e.g. "GR" or "PD"), subdivide 1 beat evenly
    const groupDuration = isGroupedFast ? 1 / noteUnits.length : 1;

    for (const unit of units) {
      if (unit.kind === 'bar') {
        pendingBar = true;
        continue;
      }

      if (unit.kind === 'unknown') {
        warningsSet.add(unit.token);
        continue;
      }

      if (unit.kind === 'sustain') {
        if (events.length > 0 && !events[events.length - 1].isRest) {
          events[events.length - 1].durationBeats += 1;
        } else {
          // Leading sustain becomes a 1-beat rest
          events.push({
            id: `evt-${counter++}`,
            swara: '·',
            label: 'Rest',
            semitoneOffset: 0,
            octave: 0,
            holes: [0, 0, 0, 0, 0, 0, 0],
            blowing: 'soft',
            durationBeats: 1,
            isRest: true,
            rawToken: unit.token,
            barBefore: pendingBar || undefined,
          });
          if (pendingBar) {
            barIndices.push(events.length - 1);
            pendingBar = false;
          }
        }
        continue;
      }

      if (unit.kind === 'rest') {
        events.push({
          id: `evt-${counter++}`,
          swara: ',',
          label: 'Rest',
          semitoneOffset: 0,
          octave: 0,
          holes: [0, 0, 0, 0, 0, 0, 0],
          blowing: 'soft',
          durationBeats: 1,
          isRest: true,
          rawToken: ',',
          barBefore: pendingBar || undefined,
        });
        if (pendingBar) {
          barIndices.push(events.length - 1);
          pendingBar = false;
        }
        continue;
      }

      const def = SWARA_MAP[unit.token];
      if (!def) {
        warningsSet.add(unit.token);
        continue;
      }

      if (pendingBar) {
        barIndices.push(events.length);
      }

      events.push({
        id: `evt-${counter++}`,
        swara: def.swara,
        label: def.label,
        semitoneOffset: def.semitoneOffset,
        octave: def.octave,
        holes: getEffectiveHoles(def.swara, def.holes, taarPaVented),
        blowing: def.blowing,
        durationBeats: groupDuration,
        isRest: false,
        rawToken: unit.token,
        barBefore: pendingBar || undefined,
        subdivided: isGroupedFast || undefined,
      });

      pendingBar = false;
    }
  }

  return {
    events,
    warnings: Array.from(warningsSet).slice(0, 8),
    barIndices,
  };
}

export function readPlayerUrlParams(): {
  scale?: string;
  bpm?: number;
  notes?: string;
} {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const scaleRaw = params.get('scale');
    const bpmRaw = params.get('bpm');
    const notesRaw = params.get('notes');

    const result: { scale?: string; bpm?: number; notes?: string } = {};
    if (scaleRaw && scaleRaw.trim()) {
      result.scale = getScaleById(scaleRaw).id;
    }
    if (bpmRaw) {
      const parsedBpm = Number(bpmRaw);
      if (Number.isFinite(parsedBpm) && parsedBpm >= 40 && parsedBpm <= 200) {
        result.bpm = Math.round(parsedBpm);
      }
    }
    if (notesRaw && notesRaw.trim()) {
      result.notes = notesRaw;
    }
    return result;
  } catch {
    return {};
  }
}

export function buildPlayerShareUrl(scaleId: string, bpm: number, notes: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://flutesangam.com';
  const params = new URLSearchParams();
  params.set('scale', scaleId);
  params.set('bpm', String(Math.round(bpm)));
  params.set('notes', notes.trim());
  return `${origin}/tools/3d-bansuri-player?${params.toString()}`;
}
