import { RagaSlug } from './ragaEditorialTypes';

export interface RagaAudioSpec {
  ragaName: string;
  thaat: string;
  vadi: string;
  samvadi: string;
  samay: string;
  aaroh: string[];
  avroh: string[];
  pakad: string[];
}

/**
 * Maps a Sargam swara token to MIDI pitch anchored on G Bass (S = 67 / G4),
 * matching the 9 original recorded anchor samples in /public/audio/flute/.
 *
 * Conventions:
 * - Dot prefix (`.P`, `.D`, `.n`, `.N`) = Mandra Saptak (lower octave)
 * - Plain token (`S`, `r`, `R`, `g`, `G`, `M`, `M^`, `P`, `d`, `D`, `n`, `N`) = Madhya Saptak
 * - Apostrophe suffix (`S'`, `r'`, `R'`, `g'`, `G'`, `M'`, `P'`) = Taar Saptak (upper octave)
 * - `,` represents a brief breath pause / phrase rest.
 */
const BASE_OFFSETS: Record<string, number> = {
  S: 0,
  r: 1,
  R: 2,
  g: 3,
  G: 4,
  M: 5,
  'M^': 6,
  P: 7,
  d: 8,
  D: 9,
  n: 10,
  N: 11,
};

export const MADHYA_SA_MIDI = 67; // G4 — matches /audio/flute/sa.mp3

export function swaraTokenToMidi(rawToken: string): number | null {
  const token = rawToken.trim();
  if (!token || token === ',' || token === '|') return null;

  let octaveOffset = 0;
  let core = token;

  if (core.startsWith('.')) {
    octaveOffset = -12;
    core = core.slice(1);
  } else if (core.endsWith("'")) {
    octaveOffset = 12;
    core = core.slice(0, -1);
  }

  const semitone = BASE_OFFSETS[core];
  if (semitone === undefined) return null;

  return MADHYA_SA_MIDI + octaveOffset + semitone;
}

export function getBreathForMidi(midi: number): 'soft' | 'medium' | 'strong' {
  if (midi < MADHYA_SA_MIDI) return 'soft';
  if (midi >= MADHYA_SA_MIDI + 12) return 'strong';
  return 'medium';
}

export function formatSwaraLabel(rawToken: string): string {
  const token = rawToken.trim();
  if (token === ',') return '·';
  return token;
}

export const RAGA_AUDIO_DATA: Record<RagaSlug, RagaAudioSpec> = {
  bhoopali: {
    ragaName: 'Raag Bhoopali',
    thaat: 'Kalyan',
    vadi: 'Ga',
    samvadi: 'Dha',
    samay: 'Evening (6–9 PM)',
    aaroh: ['S', 'R', 'G', 'P', 'D', "S'"],
    avroh: ["S'", 'D', 'P', 'G', 'R', 'S'],
    pakad: ['G', 'R', 'S', '.D', 'S', ',', 'R', 'G', ',', 'P', 'G', ',', 'D', 'P', 'G', 'R', 'S'],
  },
  durga: {
    ragaName: 'Raag Durga',
    thaat: 'Bilawal',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Late Night (9 PM–12 AM)',
    aaroh: ['S', 'R', 'M', 'P', 'D', "S'"],
    avroh: ["S'", 'D', 'P', 'M', 'R', 'S'],
    pakad: ['M', 'P', 'D', ',', 'M', 'R', ',', '.D', 'S'],
  },
  yaman: {
    ragaName: 'Raag Yaman',
    thaat: 'Kalyan',
    vadi: 'Ga',
    samvadi: 'Ni',
    samay: 'Evening (6–9 PM)',
    aaroh: ['.N', 'R', 'G', 'M^', 'D', 'N', "S'"],
    avroh: ["S'", 'N', 'D', 'P', 'M^', 'G', 'R', 'S'],
    pakad: ['.N', 'R', 'G', ',', 'R', 'S', ',', 'P', 'M^', 'G', ',', 'R', 'S'],
  },
  hamsadhwani: {
    ragaName: 'Raag Hamsadhwani',
    thaat: 'Bilawal',
    vadi: 'Sa',
    samvadi: 'Pa',
    samay: 'Late Evening (9 PM–12 AM)',
    aaroh: ['S', 'R', 'G', 'P', 'N', "S'"],
    avroh: ["S'", 'N', 'P', 'G', 'R', 'S'],
    pakad: ['G', 'R', 'S', '.N', '.P', ',', 'G', 'P', 'N', "S'"],
  },
  bilawal: {
    ragaName: 'Raag Bilawal',
    thaat: 'Bilawal',
    vadi: 'Dha',
    samvadi: 'Ga',
    samay: 'Morning (6–9 AM)',
    aaroh: ['S', 'R', 'G', 'M', 'P', 'D', 'N', "S'"],
    avroh: ["S'", 'N', 'D', 'P', 'M', 'G', 'R', 'S'],
    pakad: ['G', 'R', ',', 'G', 'M', 'D', 'P', ',', 'M', 'G', 'M', 'R', 'S'],
  },
  desh: {
    ragaName: 'Raag Desh',
    thaat: 'Khamaj',
    vadi: 'Re',
    samvadi: 'Pa',
    samay: 'Night (9 PM–12 AM)',
    aaroh: ['S', 'R', 'M', 'P', 'N', "S'"],
    avroh: ["S'", 'n', 'D', 'P', ',', 'M', 'G', 'R', ',', 'G', '.N', 'S'],
    pakad: ['R', 'M', 'P', ',', 'n', 'D', 'P', ',', 'M', 'G', 'R', ',', 'G', '.N', 'S'],
  },
  kafi: {
    ragaName: 'Raag Kafi',
    thaat: 'Kafi',
    vadi: 'Pa',
    samvadi: 'Sa',
    samay: 'Late Night (9 PM–12 AM)',
    aaroh: ['S', 'R', 'g', 'M', 'P', 'D', 'n', "S'"],
    avroh: ["S'", 'n', 'D', 'P', 'M', 'g', 'R', 'S'],
    pakad: ['S', 'S', 'R', 'R', 'g', 'g', 'M', 'M', 'P'],
  },
  bageshree: {
    ragaName: 'Raag Bageshree',
    thaat: 'Kafi',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Late Night (9 PM–12 AM)',
    aaroh: ['.n', 'S', 'g', 'M', 'D', 'n', "S'"],
    avroh: ["S'", 'n', 'D', 'M', ',', 'P', 'D', 'M', 'g', 'R', 'S'],
    pakad: ['.D', '.n', 'S', ',', 'M', ',', 'g', 'R', 'S', ',', 'M', 'P', 'D', 'M', 'g', 'R', 'S'],
  },
  bhimpalasi: {
    ragaName: 'Raag Bhimpalasi',
    thaat: 'Kafi',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Late Afternoon (3–6 PM)',
    aaroh: ['.n', 'S', 'g', 'M', 'P', 'n', "S'"],
    avroh: ["S'", 'n', 'D', 'P', 'M', 'g', 'R', 'S'],
    pakad: ['.n', 'S', 'M', ',', 'M', 'g', 'P', ',', 'M', 'g', 'R', 'S'],
  },
  'brindavani-sarang': {
    ragaName: 'Raag Brindavani Sarang',
    thaat: 'Kafi',
    vadi: 'Re',
    samvadi: 'Pa',
    samay: 'Afternoon (12–3 PM)',
    aaroh: ['S', 'R', 'M', 'P', 'N', "S'"],
    avroh: ["S'", 'n', 'P', 'M', 'R', 'S'],
    pakad: ['R', 'M', 'P', ',', 'n', 'P', 'M', 'R', ',', '.N', 'S'],
  },
  khamaj: {
    ragaName: 'Raag Khamaj',
    thaat: 'Khamaj',
    vadi: 'Ga',
    samvadi: 'Ni',
    samay: 'Night (9 PM–12 AM)',
    aaroh: ['S', 'G', 'M', 'P', 'D', 'N', "S'"],
    avroh: ["S'", 'n', 'D', 'P', 'M', 'G', 'R', 'S'],
    pakad: ['S', 'G', 'M', 'P', ',', 'n', 'D', 'P', ',', 'M', 'G', 'R', 'S'],
  },
  bhairav: {
    ragaName: 'Raag Bhairav',
    thaat: 'Bhairav',
    vadi: 'Komal Dha',
    samvadi: 'Komal Re',
    samay: 'Dawn (4–7 AM)',
    aaroh: ['S', 'r', 'G', 'M', 'P', 'd', 'N', "S'"],
    avroh: ["S'", 'N', 'd', 'P', 'M', 'G', 'r', 'S'],
    pakad: ['G', 'M', 'd', 'd', 'P', ',', 'M', 'G', 'r', 'r', 'S'],
  },
  bihag: {
    ragaName: 'Raag Bihag',
    thaat: 'Bilawal',
    vadi: 'Ga',
    samvadi: 'Ni',
    samay: 'Night (9 PM–12 AM)',
    aaroh: ['.N', 'S', 'G', 'M', 'P', 'N', "S'"],
    avroh: ["S'", 'N', 'D', 'P', 'M^', 'G', 'M', 'G', 'R', 'S'],
    pakad: ['.N', 'S', 'G', 'M', 'P', ',', 'M^', 'G', ',', 'M', 'G', 'R', 'S'],
  },
  malkauns: {
    ragaName: 'Raag Malkauns',
    thaat: 'Bhairavi',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Midnight (12–3 AM)',
    aaroh: ['.n', 'S', 'g', 'M', 'd', 'n', "S'"],
    avroh: ["S'", 'n', 'd', 'M', 'g', 'S'],
    pakad: ['M', 'g', 'M', 'd', 'n', 'd', 'M', ',', 'g', 'M', 'g', 'S'],
  },
  marwa: {
    ragaName: 'Raag Marwa',
    thaat: 'Marwa',
    vadi: 'Komal Re',
    samvadi: 'Dha',
    samay: 'Dusk (4–7 PM)',
    aaroh: ['.N', 'r', 'G', 'M^', 'D', 'N', "S'"],
    avroh: ["S'", 'N', 'D', 'M^', 'G', 'r', 'S'],
    pakad: ['D', 'M^', 'G', 'r', ',', 'G', 'M^', 'D', ',', 'N', "r'", "S'"],
  },
  jog: {
    ragaName: 'Raag Jog',
    thaat: 'Kafi',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Night (9 PM–12 AM)',
    aaroh: ['.n', 'S', 'G', 'M', 'P', 'n', "S'"],
    avroh: ["S'", 'n', 'P', 'M', 'G', 'M', 'g', 'S'],
    pakad: ['G', 'M', 'P', 'n', 'P', ',', 'M', 'G', 'M', 'g', 'S'],
  },
  todi: {
    ragaName: 'Raag Todi',
    thaat: 'Todi',
    vadi: 'Komal Dha',
    samvadi: 'Komal Ga',
    samay: 'Morning (9 AM–12 PM)',
    aaroh: ['S', 'r', 'g', 'M^', 'd', 'N', "S'"],
    avroh: ["S'", 'N', 'd', 'P', 'M^', 'g', 'r', 'S'],
    pakad: ['.d', '.N', 'S', 'r', 'g', ',', 'r', 'S', ',', 'M^', 'g', 'r', 'S'],
  },
  multani: {
    ragaName: 'Raag Multani',
    thaat: 'Todi',
    vadi: 'Pa',
    samvadi: 'Sa',
    samay: 'Late Afternoon (3–6 PM)',
    aaroh: ['.N', 'S', 'g', 'M^', 'P', 'N', "S'"],
    avroh: ["S'", 'N', 'd', 'P', 'M^', 'g', 'r', 'S'],
    pakad: ['.N', 'S', 'M^', 'g', ',', 'M^', 'P', ',', 'M^', 'g', 'r', 'S'],
  },
  pahadi: {
    ragaName: 'Raag Pahadi',
    thaat: 'Bilawal',
    vadi: 'Sa',
    samvadi: 'Pa',
    samay: 'Evening (6–9 PM)',
    aaroh: ['S', 'R', 'G', 'P', 'D', "S'"],
    avroh: ["S'", 'D', 'P', 'G', 'R', 'S', '.D', '.P', '.D', 'S'],
    pakad: ['S', '.D', '.P', ',', '.D', 'S', 'R', 'G', ',', 'P', 'D', 'P', 'G', 'R', 'S'],
  },
  'miyan-ki-malhar': {
    ragaName: 'Raag Miyan Ki Malhar',
    thaat: 'Kafi',
    vadi: 'Ma',
    samvadi: 'Sa',
    samay: 'Monsoon / Late Night',
    aaroh: ['S', 'R', 'M', 'R', 'P', 'n', 'D', 'N', "S'"],
    avroh: ["S'", 'd', 'n', 'P', 'M', 'P', 'g', 'M', 'R', 'S'],
    pakad: ['M', 'R', 'P', ',', 'g', 'M', 'R', 'S', ',', '.n', '.D', '.N', 'S'],
  },
  tilang: {
    ragaName: 'Raag Tilang',
    thaat: 'Khamaj',
    vadi: 'Ga',
    samvadi: 'Ni',
    samay: 'Night (9 PM–12 AM)',
    aaroh: ['.N', 'S', 'G', 'M', 'P', 'N', "S'"],
    avroh: ["S'", 'n', 'P', 'M', 'G', 'S'],
    pakad: ['G', 'M', 'P', 'n', 'P', ',', 'M', 'G', ',', 'S', '.N', 'S'],
  },
  shivranjani: {
    ragaName: 'Raag Shivranjani',
    thaat: 'Kafi',
    vadi: 'Pa',
    samvadi: 'Sa',
    samay: 'Midnight (12–3 AM)',
    aaroh: ['S', 'R', 'g', 'P', 'D', "S'"],
    avroh: ["S'", 'D', 'P', 'g', 'R', 'S'],
    pakad: ['S', 'R', 'g', 'P', ',', 'D', 'P', 'g', ',', 'R', 'S'],
  },
  jaunpuri: {
    ragaName: 'Raag Jaunpuri',
    thaat: 'Asavari',
    vadi: 'Komal Dha',
    samvadi: 'Komal Ga',
    samay: 'Late Morning (9 AM–12 PM)',
    aaroh: ['S', 'R', 'M', 'P', 'd', 'n', "S'"],
    avroh: ["S'", 'n', 'd', 'P', 'M', 'g', 'R', 'S'],
    pakad: ['M', 'P', 'd', 'n', 'd', 'P', ',', 'M', 'P', 'g', 'R', 'S'],
  },
};
