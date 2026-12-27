import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Info,
  Minus,
  Play,
  Plus,
  Radio,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Sun,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { RiyazAudioEngine } from './audioEngine';
import {
  DEFAULT_RIYAZ_SETTINGS,
  PITCH_NOTE_OPTIONS,
  TAALS,
  TAAL_BY_ID,
  getSaFrequencyHz,
  getVibhagGroups,
} from './taals';
import type {
  BolScript,
  Layakari,
  PitchNote,
  RiyazSettings,
  ScheduledBeatEvent,
  TaalId,
} from './types';
import { useWakeLock } from './useWakeLock';
import { AlankarsPdfPromoCard } from '../components/AlankarsPdfPromoCard';

const STORAGE_SETTINGS_KEY = 'flutesangam_riyaz_settings_v1';
const MIN_BPM = 30;
const MAX_BPM = 300;

export interface RiyazStudioProps {
  onBack?: () => void;
  onOpenTanpura?: () => void;
}

function clampBpm(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_RIYAZ_SETTINGS.bpm;
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)));
}

function loadSavedSettings(): RiyazSettings {
  if (typeof window === 'undefined') return DEFAULT_RIYAZ_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_RIYAZ_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<RiyazSettings>;
    const taalId: TaalId =
      parsed.taalId && parsed.taalId in TAAL_BY_ID
        ? parsed.taalId
        : DEFAULT_RIYAZ_SETTINGS.taalId;
    const saValid = PITCH_NOTE_OPTIONS.some((o) => o.note === parsed.sa);
    return {
      ...DEFAULT_RIYAZ_SETTINGS,
      ...parsed,
      taalId,
      sa: saValid ? (parsed.sa as PitchNote) : DEFAULT_RIYAZ_SETTINGS.sa,
      cents:
        typeof parsed.cents === 'number'
          ? Math.max(-50, Math.min(50, Math.round(parsed.cents)))
          : 0,
      bpm: typeof parsed.bpm === 'number' ? clampBpm(parsed.bpm) : DEFAULT_RIYAZ_SETTINGS.bpm,
      layakari: parsed.layakari === 2 ? 2 : 1,
      countIn: Boolean(parsed.countIn),
      // Always use real tabla samples automatically (with silent synth fallback if unavailable)
      audioMode: 'auto',
      bolScript:
        parsed.bolScript === 'english' || parsed.bolScript === 'devanagari'
          ? parsed.bolScript
          : 'both',
      // Tanpura removed from this view; keep strictly OFF even if previously saved
      tanpuraEnabled: false,
      tanpuraString: 'Pa',
      wakeLockEnabled: parsed.wakeLockEnabled !== false,
      autoRise: {
        ...DEFAULT_RIYAZ_SETTINGS.autoRise,
        ...(parsed.autoRise ?? {}),
        incrementBpm: parsed.autoRise?.incrementBpm === 10 ? 10 : 5,
        everyAvartans: Math.max(
          1,
          Math.min(32, Math.round(parsed.autoRise?.everyAvartans ?? 4))
        ),
        targetBpm: clampBpm(parsed.autoRise?.targetBpm ?? 160),
      },
      mixer: {
        ...DEFAULT_RIYAZ_SETTINGS.mixer,
        ...(parsed.mixer ?? {}),
      },
    };
  } catch {
    return DEFAULT_RIYAZ_SETTINGS;
  }
}

const FAQ_ITEMS = [
  {
    q: 'Which Taal should beginners start with?',
    a: 'Start with Keherwa (8 beats) for bhajans and songs, or Teentaal (16 beats) for alankars and classical practice at 70–90 BPM.',
  },
  {
    q: 'No sound on my iPhone?',
    a: 'Turn off the side Silent switch, raise your media volume, and tap Play once directly on the screen.',
  },
  {
    q: 'When should I use Fine-Tune (cents)?',
    a: 'If your bansuri sounds slightly sharp or flat with the tabla, move Fine-Tune slightly left or right until both sound in tune.',
  },
  {
    q: 'What does the dash (-) mean?',
    a: 'It is a quiet rest beat. No new stroke plays, so the sound breathes while the highlighted beat keeps counting in time.',
  },
];

export function RiyazStudio({ onBack, onOpenTanpura }: RiyazStudioProps) {
  const [settings, setSettings] = useState<RiyazSettings>(loadSavedSettings);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpmInput, setBpmInput] = useState<string>(() => String(loadSavedSettings().bpm));
  const [beatEvent, setBeatEvent] = useState<ScheduledBeatEvent | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showControlsMobile, setShowControlsMobile] = useState(true);

  const engineRef = useRef<RiyazAudioEngine | null>(null);
  const tapTimesRef = useRef<number[]>([]);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const wakeLock = useWakeLock(isPlaying && settings.wakeLockEnabled);

  const activeTaal = TAAL_BY_ID[settings.taalId];
  const vibhagGroups = useMemo(() => getVibhagGroups(activeTaal), [activeTaal]);
  const saFreqHz = useMemo(
    () => getSaFrequencyHz(settings.sa, settings.cents),
    [settings.sa, settings.cents]
  );

  // Initialize engine once & clean up cleanly on unmount
  useEffect(() => {
    const engine = new RiyazAudioEngine(settingsRef.current, {
      onBeat: (event) => setBeatEvent(event),
      onTempoChange: (nextBpm) => {
        setSettings((prev) => ({ ...prev, bpm: nextBpm }));
        setBpmInput(String(nextBpm));
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Push live settings changes to audio engine & persist last session locally
  useEffect(() => {
    engineRef.current?.updateSettings(settings);
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [settings]);

  useEffect(() => {
    setBpmInput(String(settings.bpm));
  }, [settings.bpm]);

  const setBpm = useCallback((next: number) => {
    const clamped = clampBpm(next);
    setSettings((prev) => ({ ...prev, bpm: clamped }));
  }, []);

  const adjustBpm = useCallback((delta: number) => {
    setSettings((prev) => ({ ...prev, bpm: clampBpm(prev.bpm + delta) }));
  }, []);

  const togglePlay = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
      setBeatEvent(null);
    } else {
      const started = await engine.start();
      if (started) {
        setIsPlaying(true);
      }
    }
  }, [isPlaying]);

  const handleTapTempo = useCallback(() => {
    const now = performance.now();
    const taps = tapTimesRef.current;
    if (taps.length > 0 && now - taps[taps.length - 1] > 2500) {
      tapTimesRef.current = [now];
      return;
    }
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 2) {
      let sum = 0;
      for (let i = 1; i < taps.length; i++) {
        sum += taps[i] - taps[i - 1];
      }
      const avgMs = sum / (taps.length - 1);
      if (avgMs > 0) {
        setBpm(60000 / avgMs);
      }
    }
  }, [setBpm]);

  // Desktop keyboard shortcuts (ignored inside inputs, textareas, selects)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName.toLowerCase();
        if (
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          target.isContentEditable
        ) {
          return;
        }
      }

      if (e.code === 'Space') {
        e.preventDefault();
        void togglePlay();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        adjustBpm(e.shiftKey ? 1 : 5);
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        adjustBpm(e.shiftKey ? -1 : -5);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleTapTempo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, adjustBpm, handleTapTempo]);

  const handleSelectTaal = (taalId: TaalId) => {
    setSettings((prev) => ({ ...prev, taalId }));
    if (isPlaying) {
      setBeatEvent(null);
    }
  };

  const handleBpmInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBpmInput(val);
    const parsed = parseInt(val, 10);
    if (Number.isFinite(parsed) && parsed >= MIN_BPM && parsed <= MAX_BPM) {
      setBpm(parsed);
    }
  };

  const handleBpmInputBlur = () => {
    const parsed = parseInt(bpmInput, 10);
    const clamped = clampBpm(Number.isFinite(parsed) ? parsed : settings.bpm);
    setBpm(clamped);
    setBpmInput(String(clamped));
  };

  const currentAvartan = beatEvent?.isCountIn ? 0 : beatEvent?.avartan ?? 0;
  const activeMatraIndex =
    isPlaying && beatEvent && !beatEvent.isCountIn ? beatEvent.matraIndex : -1;
  const activeSubIndex =
    isPlaying && beatEvent && !beatEvent.isCountIn ? beatEvent.subIndex : -1;
  const isCountInActive = Boolean(isPlaying && beatEvent?.isCountIn);
  const nextRiseIn = beatEvent?.nextRiseInAvartans ?? null;

  const renderBolText = (label: string, devanagari: string) => {
    const isLong = label.length >= 5;
    if (settings.bolScript === 'english') {
      return (
        <span
          className={`font-display font-bold leading-snug tracking-tight whitespace-nowrap ${
            isLong
              ? 'text-[11px] min-[400px]:text-xs sm:text-base md:text-lg'
              : 'text-xs min-[400px]:text-sm sm:text-xl md:text-2xl'
          }`}
        >
          {label}
        </span>
      );
    }
    if (settings.bolScript === 'devanagari') {
      return (
        <span
          className={`font-sans font-bold leading-snug whitespace-nowrap pb-0.5 ${
            isLong
              ? 'text-xs min-[400px]:text-sm sm:text-lg md:text-xl'
              : 'text-sm min-[400px]:text-base sm:text-2xl'
          }`}
        >
          {devanagari}
        </span>
      );
    }
    return (
      <span className="flex flex-col items-center leading-tight pb-0.5">
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap leading-snug ${
            isLong
              ? 'text-[10.5px] min-[400px]:text-[11.5px] sm:text-sm md:text-base'
              : 'text-xs min-[400px]:text-[13px] sm:text-lg md:text-xl'
          }`}
        >
          {label}
        </span>
        <span className="text-[10px] sm:text-xs font-medium leading-tight opacity-85 whitespace-nowrap">
          {devanagari}
        </span>
      </span>
    );
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-2 sm:px-6 py-2 sm:py-7 text-bamboo-950">
      {/* Clean Header */}
      <header className="mb-1.5 sm:mb-5 flex items-center sm:items-end justify-between gap-2">
        <div className="min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="hidden sm:inline-block mb-0.5 text-xs font-medium text-bamboo-700 hover:text-bamboo-900 underline underline-offset-4 cursor-pointer"
            >
              ← Back to FluteSangam
            </button>
          )}
          <h1 className="font-display text-base sm:text-3xl font-bold tracking-tight text-bamboo-950 leading-tight">
            Online Tabla &amp; Taal Loop Player
          </h1>
          <p className="text-[10.5px] sm:text-sm text-bamboo-800/80 leading-snug truncate sm:whitespace-normal">
            Free 8-Taal Riyaz Studio with Real Tabla Sound, 12 Sa Scales &amp; Live BPM Control
          </p>
        </div>

        <a
          href="/tools/tanpura"
          onClick={(e) => {
            if (onOpenTanpura) {
              e.preventDefault();
              onOpenTanpura();
            }
          }}
          className="inline-flex shrink-0 min-h-[32px] sm:min-h-[38px] items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl border border-amber-300 bg-amber-50 px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold text-bamboo-900 hover:bg-amber-100 transition-colors cursor-pointer"
        >
          <Radio className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-700" />
          <span>Tanpura</span>
        </a>
      </header>

      {/* Primary Player Controls (Compact & Clean on Smartphones) */}
      <section
        aria-label="Tabla Player Controls"
        className="frosted-panel-thick rounded-xl sm:rounded-2xl p-2 sm:p-5 mb-2.5 sm:mb-5 space-y-1.5 sm:space-y-4"
      >
        {/* Desktop/Tablet 4×2 Taal Grid */}
        <div className="hidden sm:grid sm:grid-cols-4 gap-2">
          {TAALS.map((taal) => {
            const selected = taal.id === settings.taalId;
            return (
              <button
                key={taal.id}
                type="button"
                onClick={() => handleSelectTaal(taal.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-center transition-colors cursor-pointer border ${
                  selected
                    ? 'bg-bamboo-900 text-bamboo-50 border-bamboo-900 shadow-xs'
                    : 'bg-bamboo-50 text-bamboo-900 border-bamboo-200 hover:bg-bamboo-100 hover:border-bamboo-300'
                }`}
              >
                <span className="font-display text-sm font-semibold leading-tight truncate">
                  {taal.name}
                </span>
                <span
                  className={`shrink-0 text-[11px] leading-tight tabular-nums ${
                    selected ? 'text-bamboo-200' : 'text-bamboo-700/80'
                  }`}
                >
                  {taal.matrasCount} beats
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile Compact Dropdowns: Taal + Flute Sa side-by-side */}
        <div className="grid grid-cols-2 gap-1.5 sm:hidden">
          <div className="flex flex-col justify-center rounded-lg border border-bamboo-200 bg-bamboo-50 px-2 py-1 min-w-0">
            <label
              htmlFor="riyaz-taal-mobile"
              className="text-[9px] font-semibold uppercase tracking-wider text-bamboo-700 leading-none mb-0.5"
            >
              Taal
            </label>
            <select
              id="riyaz-taal-mobile"
              value={settings.taalId}
              onChange={(e) => handleSelectTaal(e.target.value as TaalId)}
              className="w-full min-w-0 bg-transparent text-xs font-bold text-bamboo-950 focus:outline-none cursor-pointer truncate"
            >
              {TAALS.map((taal) => (
                <option key={taal.id} value={taal.id}>
                  {taal.name} ({taal.matrasCount})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-center rounded-lg border border-bamboo-200 bg-bamboo-50 px-2 py-1 min-w-0">
            <label
              htmlFor="riyaz-sa-mobile"
              className="text-[9px] font-semibold uppercase tracking-wider text-bamboo-700 leading-none mb-0.5"
            >
              Flute Sa
            </label>
            <select
              id="riyaz-sa-mobile"
              value={settings.sa}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, sa: e.target.value as PitchNote }))
              }
              className="w-full min-w-0 bg-transparent text-xs font-bold text-bamboo-950 focus:outline-none cursor-pointer truncate"
            >
              {PITCH_NOTE_OPTIONS.map((opt) => (
                <option key={opt.note} value={opt.note}>
                  {opt.note} ({opt.shortLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Play/Stop + Flute Sa (desktop) + Cycle # */}
        <div className="grid grid-cols-[1fr_72px] sm:grid-cols-[152px_1fr_104px] gap-1.5 sm:gap-3 items-stretch">
          <button
            type="button"
            onClick={() => void togglePlay()}
            className={`flex min-h-[40px] sm:min-h-[52px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl px-4 sm:px-5 font-display text-sm sm:text-lg font-bold tracking-tight transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-bamboo-700 hover:bg-bamboo-800 text-white'
                : 'bg-bamboo-600 hover:bg-bamboo-700 text-white'
            }`}
          >
            {isPlaying ? (
              <>
                <Square className="h-3.5 w-3.5 sm:h-5 sm:w-5 fill-current" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 sm:h-5 sm:w-5 fill-current" />
                <span>Play</span>
              </>
            )}
          </button>

          {/* Desktop Flute Sa Selector */}
          <div className="hidden sm:flex flex-col justify-center rounded-xl border border-bamboo-200 bg-bamboo-50 px-3 py-1.5 min-w-0">
            <label
              htmlFor="riyaz-sa-quick"
              className="text-[10px] font-semibold uppercase tracking-wider text-bamboo-700 leading-none mb-1"
            >
              Flute Sa
            </label>
            <select
              id="riyaz-sa-quick"
              value={settings.sa}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, sa: e.target.value as PitchNote }))
              }
              className="w-full min-w-0 bg-transparent text-sm font-bold text-bamboo-950 focus:outline-none cursor-pointer truncate"
            >
              {PITCH_NOTE_OPTIONS.map((opt) => (
                <option key={opt.note} value={opt.note}>
                  {opt.note} ({opt.bansuriHint})
                </option>
              ))}
            </select>
          </div>

          {/* Avartan (Cycle #) */}
          <div className="flex flex-col items-center justify-center rounded-lg sm:rounded-xl bg-bamboo-950 text-bamboo-50 px-1.5 sm:px-3 py-0.5 sm:py-1">
            <span className="text-[8.5px] sm:text-[10px] font-semibold uppercase tracking-wider sm:tracking-widest text-bamboo-300 leading-none mb-0.5">
              {isCountInActive ? 'Count' : 'Cycle'}
            </span>
            <span className="font-display text-base sm:text-2xl font-bold leading-none tabular-nums">
              {isCountInActive
                ? `${(beatEvent?.matraIndex ?? 0) + 1}`
                : isPlaying && currentAvartan > 0
                  ? `#${currentAvartan}`
                  : '—'}
            </span>
          </div>
        </div>

        {/* Unified Compact Tempo (BPM) Strip */}
        <div className="rounded-lg sm:rounded-xl border border-bamboo-200 bg-bamboo-50/80 p-1.5 sm:p-3 space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => adjustBpm(-5)}
                aria-label="Decrease tempo by 5 BPM"
                className="flex h-8 min-w-[34px] sm:h-10 sm:min-w-[44px] items-center justify-center rounded-md sm:rounded-lg bg-white border border-bamboo-200 text-xs sm:text-sm font-bold text-bamboo-900 hover:bg-bamboo-100 tabular-nums cursor-pointer"
              >
                -5
              </button>
              <button
                type="button"
                onClick={() => adjustBpm(-1)}
                aria-label="Decrease tempo by 1 BPM"
                className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-md sm:rounded-lg bg-white border border-bamboo-200 text-bamboo-900 hover:bg-bamboo-100 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            </div>

            <div className="flex items-baseline gap-1 px-0.5">
              <input
                type="number"
                min={MIN_BPM}
                max={MAX_BPM}
                value={bpmInput}
                onChange={handleBpmInputChange}
                onBlur={handleBpmInputBlur}
                aria-label="Tempo in BPM"
                className="large-bpm-input w-[54px] sm:w-[78px] rounded-md sm:rounded-lg bg-white border border-bamboo-200 py-0.5 sm:py-1 text-center font-display text-lg sm:text-3xl font-bold leading-none text-bamboo-950 tabular-nums focus:border-bamboo-600 focus:outline-none"
              />
              <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-bamboo-700">
                BPM
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => adjustBpm(1)}
                aria-label="Increase tempo by 1 BPM"
                className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-md sm:rounded-lg bg-white border border-bamboo-200 text-bamboo-900 hover:bg-bamboo-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={() => adjustBpm(5)}
                aria-label="Increase tempo by 5 BPM"
                className="flex h-8 min-w-[34px] sm:h-10 sm:min-w-[44px] items-center justify-center rounded-md sm:rounded-lg bg-white border border-bamboo-200 text-xs sm:text-sm font-bold text-bamboo-900 hover:bg-bamboo-100 tabular-nums cursor-pointer"
              >
                +5
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="range"
              min={MIN_BPM}
              max={MAX_BPM}
              value={settings.bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Tempo slider in BPM"
              className="h-1.5 sm:h-2 flex-1 accent-bamboo-600 cursor-pointer"
            />
            <button
              type="button"
              onClick={handleTapTempo}
              className="min-h-[30px] sm:min-h-[38px] shrink-0 rounded-md sm:rounded-lg bg-bamboo-900 px-2.5 sm:px-3 text-[11px] sm:text-sm font-semibold text-white hover:bg-bamboo-800 cursor-pointer"
            >
              Tap
            </button>
          </div>
        </div>

        {/* Live Status Line for Auto-Rise / Dugun */}
        {(settings.autoRise.enabled || settings.layakari === 2) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-bamboo-800 tabular-nums">
            {settings.layakari === 2 && (
              <span className="font-semibold text-bamboo-900">
                Dugun (2x)
                {isPlaying && !isCountInActive && beatEvent
                  ? ` · Pass ${beatEvent.passIndex + 1}/2`
                  : ''}
              </span>
            )}
            {settings.autoRise.enabled && (
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-bamboo-600" />
                {settings.bpm >= settings.autoRise.targetBpm ? (
                  <span>Target reached ({settings.autoRise.targetBpm} BPM)</span>
                ) : nextRiseIn !== null && isPlaying ? (
                  <span>
                    +{settings.autoRise.incrementBpm} BPM in {nextRiseIn}{' '}
                    {nextRiseIn === 1 ? 'cycle' : 'cycles'}
                  </span>
                ) : (
                  <span>
                    +{settings.autoRise.incrementBpm} every{' '}
                    {settings.autoRise.everyAvartans} cycles →{' '}
                    {settings.autoRise.targetBpm}
                  </span>
                )}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Room-Readable Matra Grid (compact on smartphones so entire cycle fits without scrolling) */}
      <section
        aria-label="Taal Matra Grid"
        className="frosted-panel-thick rounded-xl sm:rounded-2xl p-2 sm:p-5 mb-3 sm:mb-5"
      >
        <div className="mb-1.5 sm:mb-3 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-xl font-bold text-bamboo-950 leading-tight truncate">
              {activeTaal.name}{' '}
              <span className="font-sans text-xs sm:text-base font-medium text-bamboo-700">
                {activeTaal.devanagariName}
              </span>
              <span className="ml-1.5 text-[10px] font-medium text-bamboo-700/80 sm:hidden tabular-nums">
                ({activeTaal.vibhags.join('+')})
              </span>
            </h2>
            <p className="hidden sm:block text-xs text-bamboo-700/90">
              {activeTaal.vibhags.join(' + ')} · {activeTaal.character}
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Bol Script Toggle */}
            <div
              role="group"
              aria-label="Bol Script"
              className="inline-flex rounded-md sm:rounded-lg border border-bamboo-200 bg-bamboo-50 p-0.5"
            >
              {(
                [
                  { id: 'english', label: 'EN' },
                  { id: 'devanagari', label: 'हिंदी' },
                  { id: 'both', label: 'Both' },
                ] as { id: BolScript; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, bolScript: item.id }))
                  }
                  className={`min-h-[28px] sm:min-h-[34px] rounded sm:rounded-md px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                    settings.bolScript === item.id
                      ? 'bg-bamboo-900 text-white'
                      : 'text-bamboo-800 hover:bg-bamboo-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Layakari Toggle */}
            <div
              role="group"
              aria-label="Layakari Speed"
              className="inline-flex rounded-md sm:rounded-lg border border-bamboo-200 bg-bamboo-50 p-0.5"
            >
              {([1, 2] as Layakari[]).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, layakari: speed }))
                  }
                  className={`min-h-[28px] sm:min-h-[34px] rounded sm:rounded-md px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                    settings.layakari === speed
                      ? 'bg-bamboo-600 text-white'
                      : 'text-bamboo-800 hover:bg-bamboo-100'
                  }`}
                >
                  {speed === 1 ? '1x' : '2x'}
                  <span className="hidden sm:inline">
                    {speed === 1 ? ' Thah' : ' Dugun'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rupak Convention Notice */}
        {activeTaal.specialNote && (
          <div className="mb-1.5 sm:mb-2.5 flex items-start gap-1.5 rounded-lg border border-amber-300/80 bg-amber-50 px-2.5 py-1.5 text-[10.5px] sm:text-sm text-amber-950">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <p className="leading-snug">{activeTaal.specialNote}</p>
          </div>
        )}

        {/* Vibhag-grouped high-contrast matra tiles */}
        <div
          className={
            activeTaal.id === 'ektaal'
              ? 'grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-3'
              : 'flex flex-wrap gap-1 sm:gap-3'
          }
        >
          {vibhagGroups.map((group) => {
            const groupIsSam = group.startMatra === 1;
            const groupIsKhali = group.sign === '0';
            const colsClass =
              group.matras.length === 2
                ? 'grid-cols-2'
                : group.matras.length === 3
                  ? 'grid-cols-3'
                  : 'grid-cols-4';
            const basisClass =
              activeTaal.id === 'ektaal'
                ? 'w-full'
                : activeTaal.id === 'jhaptal'
                  ? group.matras.length === 2
                    ? 'w-[calc(40%-0.125rem)] sm:w-auto sm:flex-[1_1_22%]'
                    : 'w-[calc(60%-0.125rem)] sm:w-auto sm:flex-[1_1_32%]'
                  : activeTaal.id === 'rupak'
                    ? group.matras.length === 3
                      ? 'w-full sm:w-auto sm:flex-[1_1_36%]'
                      : 'w-[calc(50%-0.125rem)] sm:w-auto sm:flex-[1_1_24%]'
                    : group.matras.length >= 4
                      ? 'w-full sm:w-auto sm:flex-[1_1_46%]'
                      : group.matras.length === 3
                        ? 'w-full sm:w-auto sm:flex-[1_1_30%]'
                        : 'w-full sm:w-auto sm:flex-[1_1_22%]';

            return (
              <div
                key={group.index}
                className={`${basisClass} min-w-0 rounded-lg sm:rounded-xl border p-1 sm:p-2 ${
                  groupIsSam && activeTaal.samIsKhali
                    ? 'border-sky-300 bg-sky-50/40'
                    : groupIsSam
                      ? 'border-bamboo-300 bg-bamboo-50/90'
                      : groupIsKhali
                        ? 'border-slate-300 bg-slate-50/70'
                        : 'border-bamboo-200/80 bg-white'
                }`}
              >
                {/* Vibhag label bar shown on tablet/desktop; on phones the beat corner signs save vertical height */}
                <div className="hidden sm:flex mb-1 items-center justify-between px-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span
                    className={
                      groupIsSam && activeTaal.samIsKhali
                        ? 'text-sky-800'
                        : groupIsSam
                          ? 'text-bamboo-700'
                          : groupIsKhali
                            ? 'text-slate-600'
                            : 'text-bamboo-700/80'
                    }
                  >
                    {groupIsSam && activeTaal.samIsKhali
                      ? 'Sam · Khali (0)'
                      : groupIsSam
                        ? 'Sam (X)'
                        : groupIsKhali
                          ? 'Khali (0)'
                          : `Tali (${group.sign})`}
                  </span>
                  <span className="text-bamboo-600/70 tabular-nums">
                    V{group.index + 1}
                  </span>
                </div>

                <div className={`grid ${colsClass} gap-1 sm:gap-1.5`}>
                  {group.matras.map((matra) => {
                    const matraIndex = matra.number - 1;
                    const sign = activeTaal.signs[matra.number];
                    const isSam = matra.number === 1;
                    const isKhali = sign === '0';
                    const isActive = activeMatraIndex === matraIndex;
                    const hasSubdivisions = matra.events.length > 1;
                    const isRest = matra.events.length === 0;

                    let tileStyle = isRest
                      ? 'bg-bamboo-50/35 border-dashed border-bamboo-300/80 text-bamboo-700'
                      : 'bg-bamboo-50/60 border-bamboo-200/80 text-bamboo-950';
                    if (isActive && isSam && activeTaal.samIsKhali) {
                      tileStyle =
                        'bg-sky-700 border-sky-800 text-white shadow-sm ring-1 ring-sky-300 sm:scale-[1.03]';
                    } else if (isActive && isSam) {
                      tileStyle =
                        'bg-bamboo-600 border-bamboo-800 text-white shadow-sm ring-1 ring-amber-300 sm:scale-[1.03]';
                    } else if (isActive && isKhali) {
                      tileStyle =
                        'bg-slate-800 border-slate-900 text-white shadow-sm ring-1 ring-slate-300 sm:scale-[1.03]';
                    } else if (isActive) {
                      tileStyle =
                        'bg-bamboo-900 border-bamboo-950 text-bamboo-50 shadow-sm ring-1 ring-amber-300/80 sm:scale-[1.03]';
                    } else if (isSam && activeTaal.samIsKhali) {
                      tileStyle = 'bg-sky-100/70 border-sky-400 text-sky-950';
                    } else if (isSam) {
                      tileStyle = 'bg-bamboo-100 border-bamboo-400 text-bamboo-950';
                    } else if (isKhali) {
                      tileStyle = 'bg-slate-100/80 border-slate-300 text-slate-900';
                    }

                    return (
                      <div
                        key={matra.number}
                        className={`relative flex min-h-[44px] sm:min-h-[82px] min-w-0 flex-col items-center justify-between rounded-md sm:rounded-lg border sm:border-2 px-0.5 sm:px-1.5 py-0.5 sm:py-1.5 text-center transition-colors duration-75 ${tileStyle}`}
                      >
                        <div className="flex w-full items-center justify-between px-0.5 text-[9px] sm:text-xs font-semibold tabular-nums leading-none">
                          <span className="opacity-70">{matra.number}</span>
                          <span
                            className={
                              isActive
                                ? 'text-white'
                                : isSam && activeTaal.samIsKhali
                                  ? 'text-sky-800 font-bold'
                                  : isSam
                                    ? 'text-bamboo-700 font-bold'
                                    : isKhali
                                      ? 'text-slate-700 font-bold'
                                      : 'text-bamboo-600'
                            }
                          >
                            {isSam && activeTaal.samIsKhali ? '0' : sign ?? ''}
                          </span>
                        </div>

                        <div className="my-auto w-full px-0.5">
                          {isRest ? (
                            <span
                              aria-label="Sustained rest beat"
                              className={`font-display text-lg sm:text-3xl font-bold leading-none ${
                                isActive ? 'text-white' : 'text-bamboo-600/80'
                              }`}
                            >
                              -
                            </span>
                          ) : hasSubdivisions && isActive ? (
                            <div className="flex flex-col items-center leading-tight pb-0.5">
                              <span className="font-display text-[11px] sm:text-base font-bold tracking-tight whitespace-nowrap">
                                {settings.bolScript === 'devanagari'
                                  ? matra.events[activeSubIndex]?.devanagari ??
                                    matra.displayDevanagari
                                  : matra.events[activeSubIndex]?.label ??
                                    matra.displayLabel}
                              </span>
                              <span className="hidden sm:inline text-[11px] leading-normal opacity-85">
                                {settings.bolScript === 'devanagari'
                                  ? matra.displayDevanagari
                                  : matra.displayLabel}
                              </span>
                            </div>
                          ) : (
                            renderBolText(matra.displayLabel, matra.displayDevanagari)
                          )}
                        </div>

                        {/* Subdivision progress dots or rest cue (rendered only when needed to keep mobile tiles compact) */}
                        {(isRest || hasSubdivisions) && (
                          <div
                            className={`${
                              isRest ? 'hidden sm:flex' : 'flex'
                            } min-h-[6px] sm:min-h-[8px] items-center justify-center gap-0.5 sm:gap-1`}
                          >
                            {isRest ? (
                              <span
                                className={`text-[9px] font-medium uppercase tracking-wider leading-none ${
                                  isActive ? 'text-amber-200' : 'text-bamboo-600/60'
                                }`}
                              >
                                rest
                              </span>
                            ) : (
                              matra.events.map((ev, subIdx) => (
                                <span
                                  key={`${matra.number}-${subIdx}`}
                                  title={ev.label}
                                  className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                                    isActive && activeSubIndex === subIdx
                                      ? 'bg-amber-300 opacity-100 scale-125'
                                      : isActive
                                        ? 'bg-white/45 opacity-80'
                                        : 'bg-bamboo-700/35 opacity-75'
                                  }`}
                                />
                              ))
                            )}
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

        {/* Legend & Desktop Shortcuts */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-bamboo-100 pt-2 text-[11px] text-bamboo-700/90">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-bamboo-900">X</strong> Sam
            </span>
            <span>
              <strong className="text-slate-700">0</strong> Khali
            </span>
            <span>
              <strong className="text-bamboo-900">2·3·4</strong> Tali
            </span>
            <span>
              <strong className="text-bamboo-700">-</strong> Rest
            </span>
          </div>
          <div className="hidden md:block text-bamboo-700/80">
            <kbd className="font-mono font-semibold">Space</kbd> Play ·{' '}
            <kbd className="font-mono font-semibold">↑/↓</kbd> ±5 ·{' '}
            <kbd className="font-mono font-semibold">Shift+↑/↓</kbd> ±1 ·{' '}
            <kbd className="font-mono font-semibold">T</kbd> Tap
          </div>
        </div>
      </section>

      {/* Mobile Toggle for Extra Settings */}
      <div className="mb-2.5 flex items-center justify-between sm:hidden px-1">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-bamboo-900">
          <SlidersHorizontal className="h-4 w-4 text-bamboo-600" />
          Mixer &amp; Practice Settings
        </span>
        <button
          type="button"
          onClick={() => setShowControlsMobile((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-bamboo-700 underline underline-offset-4 cursor-pointer"
        >
          {showControlsMobile ? 'Hide' : 'Show'}
          {showControlsMobile ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Streamlined 2-Card Controls */}
      <div
        className={`${
          showControlsMobile ? 'grid' : 'hidden sm:grid'
        } grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 mb-5 sm:mb-7`}
      >
        {/* Auto-Rise Tempo & Practice Options */}
        <section className="frosted-panel-thick rounded-2xl p-3.5 sm:p-4 space-y-3.5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 font-display text-base font-bold text-bamboo-950">
                <TrendingUp className="h-4 w-4 text-bamboo-600" />
                Auto-Rise Tempo
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-bamboo-900 cursor-pointer">
                <span>{settings.autoRise.enabled ? 'ON' : 'OFF'}</span>
                <input
                  type="checkbox"
                  checked={settings.autoRise.enabled}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      autoRise: { ...prev.autoRise, enabled: e.target.checked },
                    }))
                  }
                  className="h-4 w-4 accent-bamboo-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="mb-1 block text-[11px] font-semibold text-bamboo-700">
                  Step
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {([5, 10] as const).map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() =>
                        setSettings((prev) => ({
                          ...prev,
                          autoRise: { ...prev.autoRise, incrementBpm: inc },
                        }))
                      }
                      className={`min-h-[40px] rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                        settings.autoRise.incrementBpm === inc
                          ? 'bg-bamboo-900 text-white border-bamboo-900'
                          : 'bg-bamboo-50 text-bamboo-900 border-bamboo-200 hover:bg-bamboo-100'
                      }`}
                    >
                      +{inc}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="riyaz-rise-every"
                  className="mb-1 block text-[11px] font-semibold text-bamboo-700"
                >
                  Every cycles
                </label>
                <input
                  id="riyaz-rise-every"
                  type="number"
                  min={1}
                  max={32}
                  value={settings.autoRise.everyAvartans}
                  onChange={(e) => {
                    const n = Math.max(1, Math.min(32, parseInt(e.target.value, 10) || 1));
                    setSettings((prev) => ({
                      ...prev,
                      autoRise: { ...prev.autoRise, everyAvartans: n },
                    }));
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-bamboo-200 bg-white px-2 text-center text-sm font-bold text-bamboo-950 tabular-nums focus:border-bamboo-600 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="riyaz-rise-target"
                  className="mb-1 block text-[11px] font-semibold text-bamboo-700"
                >
                  Target BPM
                </label>
                <input
                  id="riyaz-rise-target"
                  type="number"
                  min={40}
                  max={MAX_BPM}
                  value={settings.autoRise.targetBpm}
                  onChange={(e) => {
                    const n = clampBpm(parseInt(e.target.value, 10) || 160);
                    setSettings((prev) => ({
                      ...prev,
                      autoRise: { ...prev.autoRise, targetBpm: n },
                    }));
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-bamboo-200 bg-white px-2 text-center text-sm font-bold text-bamboo-950 tabular-nums focus:border-bamboo-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-bamboo-100 pt-3 text-sm">
            <label className="flex min-h-[38px] items-center justify-between gap-3 cursor-pointer">
              <span className="text-bamboo-900 font-medium">1-bar Count-in</span>
              <input
                type="checkbox"
                checked={settings.countIn}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, countIn: e.target.checked }))
                }
                className="h-4 w-4 accent-bamboo-600"
              />
            </label>

            <label className="flex min-h-[38px] items-center justify-between gap-3 cursor-pointer">
              <span className="inline-flex items-center gap-1.5 text-bamboo-900 font-medium">
                <Sun className="h-4 w-4 text-bamboo-600" />
                Keep Screen Awake
                {!wakeLock.supported && (
                  <span className="text-xs font-normal text-bamboo-600">
                    (unsupported)
                  </span>
                )}
              </span>
              <input
                type="checkbox"
                checked={settings.wakeLockEnabled}
                disabled={!wakeLock.supported}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    wakeLockEnabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-bamboo-600 disabled:opacity-40"
              />
            </label>
          </div>
        </section>

        {/* Sound Mixer, Fine-Tuning & Optional Tanpura */}
        <section className="frosted-panel-thick rounded-2xl p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 font-display text-base font-bold text-bamboo-950">
              <Volume2 className="h-4 w-4 text-bamboo-600" />
              Mixer &amp; Fine-Tune
            </h3>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-bamboo-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.mixer.samEmphasis}
                onChange={(e) =>
                  setSettings((prev) => ({
                    ...prev,
                    mixer: { ...prev.mixer, samEmphasis: e.target.checked },
                  }))
                }
                className="h-3.5 w-3.5 accent-bamboo-600"
              />
              <span>Sam boost</span>
            </label>
          </div>

          <div className="space-y-2.5 text-xs">
            {(
              [
                { key: 'master', label: 'Master' },
                { key: 'dayan', label: 'Dayan' },
                { key: 'bayan', label: 'Bayan' },
              ] as const
            ).map((ch) => (
              <div key={ch.key} className="grid grid-cols-[64px_1fr_36px] items-center gap-2.5">
                <label
                  htmlFor={`mixer-${ch.key}`}
                  className="font-semibold text-bamboo-900"
                >
                  {ch.label}
                </label>
                <input
                  id={`mixer-${ch.key}`}
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={settings.mixer[ch.key]}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSettings((prev) => ({
                      ...prev,
                      mixer: { ...prev.mixer, [ch.key]: val },
                    }));
                  }}
                  className="h-2 w-full accent-bamboo-600 cursor-pointer"
                />
                <span className="text-right font-semibold text-bamboo-700 tabular-nums">
                  {Math.round(settings.mixer[ch.key] * 100)}%
                </span>
              </div>
            ))}
          </div>

          {/* Fine-Tune Cents */}
          <div className="border-t border-bamboo-100 pt-2.5">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="riyaz-cents" className="font-semibold text-bamboo-800">
                Fine-Tune · <span className="font-normal text-bamboo-700">Sa ≈ {saFreqHz.toFixed(1)} Hz</span>
              </label>
              <div className="flex items-center gap-2 tabular-nums">
                <span className="font-bold text-bamboo-950">
                  {settings.cents > 0 ? `+${settings.cents}` : settings.cents}¢
                </span>
                {settings.cents !== 0 && (
                  <button
                    type="button"
                    onClick={() => setSettings((prev) => ({ ...prev, cents: 0 }))}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-bamboo-700 hover:text-bamboo-950 underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                )}
              </div>
            </div>
            <input
              id="riyaz-cents"
              type="range"
              min={-50}
              max={50}
              step={1}
              value={settings.cents}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, cents: Number(e.target.value) }))
              }
              className="h-2 w-full accent-bamboo-600 cursor-pointer"
            />
          </div>
        </section>
      </div>

      {/* Simple Bansuri Practice Guide */}
      <article className="frosted-panel-thick rounded-2xl p-3.5 sm:p-6 space-y-4 text-bamboo-900">
        <div className="space-y-1.5">
          <h2 className="font-display text-base sm:text-xl font-bold text-bamboo-950">
            How to Practice Bansuri with a Tabla Loop
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-bamboo-800/90">
            Playing with a steady tabla builds strong rhythm and helps your notes land on
            the beat. Keep it simple in 3 quick steps:
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3.5 text-xs sm:text-sm">
          <li className="rounded-xl border border-bamboo-200/80 bg-bamboo-50/70 p-3">
            <h3 className="font-display text-sm font-bold text-bamboo-950 mb-1">
              1. Pick your Flute Sa &amp; Taal
            </h3>
            <p className="leading-relaxed text-bamboo-800/90">
              Match <strong>Flute Sa</strong> to your bansuri (for example, C Middle or
              G Bass). Choose <strong>Teentaal</strong> for alankars or{' '}
              <strong>Keherwa</strong> / <strong>Bhajani</strong> for songs and bhajans.
            </p>
          </li>

          <li className="rounded-xl border border-bamboo-200/80 bg-bamboo-50/70 p-3">
            <h3 className="font-display text-sm font-bold text-bamboo-950 mb-1">
              2. Know the Beat Signs
            </h3>
            <p className="leading-relaxed text-bamboo-800/90">
              <strong>X (Sam)</strong> is beat 1—the main home beat.{' '}
              <strong>2, 3, 4</strong> are clap beats (Tali), and <strong>0</strong> is a
              light wave beat (Khali). In <strong>Rupak</strong>, beat 1 is marked{' '}
              <strong>0</strong>.
            </p>
          </li>

          <li className="rounded-xl border border-bamboo-200/80 bg-bamboo-50/70 p-3">
            <h3 className="font-display text-sm font-bold text-bamboo-950 mb-1">
              3. Start Slow, Build Speed
            </h3>
            <p className="leading-relaxed text-bamboo-800/90">
              Start slowly at 70–85 BPM in <strong>1x Thah</strong>. Turn on{' '}
              <strong>Auto-Rise</strong> to speed up hands-free, or switch to{' '}
              <strong>2x Dugun</strong> for double-speed practice.
            </p>
          </li>
        </ol>

        {/* 4-Item FAQ Accordion */}
        <div className="border-t border-bamboo-100 pt-4">
          <h3 className="font-display text-base sm:text-lg font-bold text-bamboo-950 mb-2.5">
            Frequently Asked Questions
          </h3>
          <div className="divide-y divide-bamboo-100">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-bamboo-950 hover:text-bamboo-700 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-bamboo-600" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-bamboo-600" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-2 pr-6 text-sm leading-relaxed text-bamboo-800/90">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </article>

      <div className="mt-5 sm:mt-6">
        <AlankarsPdfPromoCard contextLabel="Riyaz Workbook" />
      </div>
    </div>
  );
}

export default RiyazStudio;
