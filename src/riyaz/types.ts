export type BolKey =
  | 'dha'
  | 'dhin'
  | 'dhi'
  | 'na'
  | 'ta'
  | 'tin'
  | 'tun'
  | 'ti'
  | 'ra'
  | 'ge'
  | 'ka'
  | 'ki'
  | 'kat';

export type TablaSampleKey =
  | 'na'
  | 'ta'
  | 'tin'
  | 'tun'
  | 'ti'
  | 'te'
  | 'ge'
  | 'ge_short'
  | 'ke';

export type PitchNote =
  | 'C'
  | 'C#'
  | 'D'
  | 'D#'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'G#'
  | 'A'
  | 'A#'
  | 'B';

export type TanpuraString = 'Pa' | 'Ma' | 'Ni';

export type AudioMode = 'auto' | 'samples' | 'synth';

export type BolScript = 'english' | 'devanagari' | 'both';

export type Layakari = 1 | 2;

export type TaalId =
  | 'teentaal'
  | 'keherwa'
  | 'dadra'
  | 'rupak'
  | 'jhaptal'
  | 'ektaal'
  | 'bhajani'
  | 'deepchandi';

export type BhatkhandeSign = 'X' | '0' | '2' | '3' | '4';

export interface BolEvent {
  bol: BolKey;
  label: string;
  devanagari: string;
  /** Fraction of 1 matra (0 to < 1) */
  offset: number;
  /** Relative velocity/accent multiplier (0.5 to 1.25) */
  accent: number;
}

export interface MatraDef {
  /** 1-based matra number within the taal */
  number: number;
  /** Timed subdivision events within this matra */
  events: BolEvent[];
  /** Combined display label for compact/large view */
  displayLabel: string;
  /** Combined Devanagari display label */
  displayDevanagari: string;
}

export interface TaalDef {
  id: TaalId;
  name: string;
  devanagariName: string;
  matrasCount: number;
  /** Number of matras in each vibhag (sum must equal matrasCount) */
  vibhags: number[];
  /** Map of 1-based matra number -> Bhatkhande sign ('X', '0', '2', '3', '4') */
  signs: Record<number, BhatkhandeSign>;
  /** Matra 1 acts as Sam AND Khali (true for Rupak) */
  samIsKhali?: boolean;
  defaultBpm: number;
  character: string;
  specialNote?: string;
  matras: MatraDef[];
}

export interface SampleRouteLayer {
  sample: TablaSampleKey;
  drum: 'dayan' | 'bayan';
  pitchMode: 'pitched' | 'dry' | 'unshifted';
  gain: number;
}

export interface PitchNoteOption {
  note: PitchNote;
  index: number;
  /** Semitone shift relative to anchor C#4 (MIDI 61), kept within -6..+5 */
  semitoneOffset: number;
  /** Frequency in Hz in the natural octave around C#4 (G3..F#4) */
  anchorFreqHz: number;
  bansuriHint: string;
  shortLabel: string;
}

export interface AutoRiseConfig {
  enabled: boolean;
  incrementBpm: 5 | 10;
  everyAvartans: number;
  targetBpm: number;
}

export interface MixerState {
  master: number;
  dayan: number;
  bayan: number;
  tanpura: number;
  samEmphasis: boolean;
}

export interface RiyazSettings {
  taalId: TaalId;
  sa: PitchNote;
  cents: number;
  bpm: number;
  layakari: Layakari;
  countIn: boolean;
  audioMode: AudioMode;
  bolScript: BolScript;
  tanpuraEnabled: boolean;
  tanpuraString: TanpuraString;
  wakeLockEnabled: boolean;
  autoRise: AutoRiseConfig;
  mixer: MixerState;
}

export interface RiyazPreset {
  id: string;
  name: string;
  createdAt: number;
  isStarter?: boolean;
  settings: Partial<RiyazSettings> & {
    taalId: TaalId;
    sa: PitchNote;
    bpm: number;
  };
}

export interface ScheduledBeatEvent {
  time: number;
  /** 0-based matra index in the taal */
  matraIndex: number;
  /** 0-based subdivision index within the matra */
  subIndex: number;
  /** Total subdivisions in this matra */
  subCount: number;
  /** Current 1-based avartan (cycle) number; 0 during count-in */
  avartan: number;
  /** Pass index within avartan for Dugun (0 or 1) */
  passIndex: number;
  bpm: number;
  isCountIn: boolean;
  isSam: boolean;
  isKhali: boolean;
  /** Remaining avartans until next Auto-Rise jump (null when disabled or at target) */
  nextRiseInAvartans: number | null;
}

export interface SampleLoadState {
  loaded: number;
  total: number;
  loadedKeys: TablaSampleKey[];
  failedKeys: TablaSampleKey[];
  isLoading: boolean;
}

export interface EngineCallbacks {
  onBeat?: (event: ScheduledBeatEvent) => void;
  onTempoChange?: (bpm: number) => void;
  onSampleStateChange?: (state: SampleLoadState) => void;
}
