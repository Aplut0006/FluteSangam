import React, { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Repeat,
  Volume2,
  AlertTriangle,
  FlipHorizontal2,
  Hash,
  Box,
  Layers,
  Hand,
} from 'lucide-react';
import {
  BANSURI_SCALES,
  DEFAULT_NOTES_TEXT,
  DEFAULT_SCALE_ID,
  PRESET_MELODIES,
  QUICK_TAP_NOTES,
  getEffectiveHoles,
  getScaleById,
  midiToFrequency,
  parseSargam,
  readPlayerUrlParams,
  type BlowingStrength,
  type HoleState,
} from '../utils/sargamParser';
import { fluteEngine } from '../audio/fluteEngine';
import { Bansuri2DFallback } from './Bansuri2DFallback';
import type { CameraPreset } from './BansuriScene';

const LazyBansuriScene = React.lazy(() => import('./BansuriScene'));

interface SceneErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Graceful fallback handled in render
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25] as const;

const BLOWING_META: Record<
  BlowingStrength,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  soft: {
    label: 'Soft · Mandra',
    shortLabel: 'Soft · Mandra',
    color: 'text-sky-800',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
  },
  medium: {
    label: 'Medium · Madhya',
    shortLabel: 'Med · Madhya',
    color: 'text-amber-900',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  strong: {
    label: 'Strong · Taar',
    shortLabel: 'Strong · Taar',
    color: 'text-orange-800',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
  },
};

export interface Bansuri3DPlayerViewProps {
  onNavigate?: (view: string) => void;
}

const MiniHoleDiagram: React.FC<{
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
  isLeftHanded?: boolean;
}> = ({ holes, isLeftHanded = false }) => {
  const indices = isLeftHanded ? [6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6];
  return (
    <div className="flex items-center gap-1" aria-label="7-hole fingering summary">
      {indices.map((idx, pos) => {
        const state = holes[idx];
        const isSideHole = idx === 6;
        const showHandDivider = pos === (isLeftHanded ? 4 : 3);
        return (
          <React.Fragment key={idx}>
            {showHandDivider && (
              <span className="w-px h-3.5 bg-stone-300 mx-0.5 shrink-0" aria-hidden="true" />
            )}
            <div className="relative flex flex-col items-center">
              <div
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border overflow-hidden transition-colors ${
                  state === 1
                    ? 'bg-amber-600 border-amber-700'
                    : state === 0.5
                    ? 'bg-white border-amber-600'
                    : 'bg-stone-100 border-stone-400'
                } ${isSideHole ? 'translate-y-0.5 ring-1 ring-amber-600/20' : ''}`}
                title={`Hole ${idx + 1}${isSideHole ? ' (Pinky side hole)' : ''}: ${
                  state === 1 ? 'Closed' : state === 0.5 ? 'Half-closed' : 'Open'
                }`}
              >
                {state === 0.5 && <div className="w-1/2 h-full bg-amber-600 ml-auto" />}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const Bansuri3DPlayerView: React.FC<Bansuri3DPlayerViewProps> = () => {
  // Hydration guard so WebGL/Three.js never mounts during Node SSR prerendering
  const [isClient, setIsClient] = useState(false);

  // Player configuration state
  const [scaleId, setScaleId] = useState<string>(DEFAULT_SCALE_ID);
  const [bpm, setBpm] = useState<number>(PRESET_MELODIES[0].bpm);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [notesText, setNotesText] = useState<string>(DEFAULT_NOTES_TEXT);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [isLeftHanded, setIsLeftHanded] = useState<boolean>(false);
  const [taarPaVented, setTaarPaVented] = useState<boolean>(true);
  const [showHoleNumbers, setShowHoleNumbers] = useState<boolean>(false);
  const [showFingers, setShowFingers] = useState<boolean>(true);
  const [use2DView, setUse2DView] = useState<boolean>(false);
  const [webglLost, setWebglLost] = useState<boolean>(false);

  // Camera state
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('player');
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPreviewingNote, setIsPreviewingNote] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Audio controls
  const [volume, setVolume] = useState<number>(0.8);
  const [reverbWet, setReverbWet] = useState<number>(0.15);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const tickerRef = useRef<HTMLDivElement | null>(null);
  const activeChipRef = useRef<HTMLButtonElement | null>(null);
  const playTimerRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  // Mount hydration + read URL deep-link parameters
  useEffect(() => {
    setIsClient(true);
    const params = readPlayerUrlParams();
    if (params.scale) setScaleId(params.scale);
    if (params.bpm) setBpm(params.bpm);
    if (params.notes) setNotesText(params.notes);

    void fluteEngine.preload();

    return () => {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
      }
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
      }
      fluteEngine.stopAll(0.05);
    };
  }, []);

  const selectedScale = useMemo(() => getScaleById(scaleId), [scaleId]);

  const parsed = useMemo(
    () => parseSargam(notesText, taarPaVented),
    [notesText, taarPaVented]
  );

  // Keep currentIndex inside bounds when notation changes
  useEffect(() => {
    if (parsed.events.length === 0) {
      setCurrentIndex(0);
      setIsPlaying(false);
    } else if (currentIndex >= parsed.events.length) {
      setCurrentIndex(0);
    }
  }, [parsed.events.length, currentIndex]);

  const activeEvent = parsed.events[currentIndex] || null;
  const activeHoles = useMemo<[HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState]>(() => {
    if (!activeEvent || activeEvent.isRest) {
      return [0, 0, 0, 0, 0, 0, 0];
    }
    return getEffectiveHoles(activeEvent.swara, activeEvent.holes, taarPaVented);
  }, [activeEvent, taarPaVented]);

  const activeBlowing: BlowingStrength = activeEvent?.blowing || 'medium';
  const blowingMeta = BLOWING_META[activeBlowing];

  const triggerEventAudio = useCallback(
    (index: number) => {
      if (previewTimerRef.current !== null) {
        window.clearTimeout(previewTimerRef.current);
        previewTimerRef.current = null;
      }
      const evt = parsed.events[index];
      if (!evt || evt.isRest) {
        setIsPreviewingNote(false);
        fluteEngine.stopAll(0.06);
        return;
      }
      const effectiveBpm = Math.max(20, bpm * speedMultiplier);
      const beatSec = 60 / effectiveBpm;
      const durSec = Math.max(0.18, evt.durationBeats * beatSec * 0.94);
      const midi = selectedScale.saMidi + evt.semitoneOffset;
      setIsPreviewingNote(true);
      fluteEngine.playNote(midi, durSec, evt.blowing);
      previewTimerRef.current = window.setTimeout(() => {
        setIsPreviewingNote(false);
        previewTimerRef.current = null;
      }, durSec * 1000);
    },
    [parsed.events, bpm, speedMultiplier, selectedScale.saMidi]
  );

  // Stop preview blowing whenever continuous playback takes over
  useEffect(() => {
    if (isPlaying && previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
      setIsPreviewingNote(false);
    }
  }, [isPlaying]);

  const isAirBlowing = (isPlaying || isPreviewingNote) && Boolean(activeEvent && !activeEvent.isRest);

  // Air pressure percentage mapped smoothly from Mandra (.M = -7) to Taar (P' = +19)
  const computeAirPressure = (semitoneOffset: number, blowing: BlowingStrength): number => {
    if (blowing === 'soft') {
      const t = Math.max(0, Math.min(1, (semitoneOffset + 7) / 6));
      return Math.round(22 + t * 14); // 22–36%
    }
    if (blowing === 'medium') {
      const t = Math.max(0, Math.min(1, semitoneOffset / 11));
      return Math.round(50 + t * 18); // 50–68%
    }
    const t = Math.max(0, Math.min(1, (semitoneOffset - 12) / 7));
    return Math.round(80 + t * 20); // 80–100%
  };

  const airPressurePercent =
    isAirBlowing && activeEvent && !activeEvent.isRest
      ? computeAirPressure(activeEvent.semitoneOffset, activeEvent.blowing)
      : 0;

  const prevSoundingEvent = useMemo(() => {
    for (let i = currentIndex - 1; i >= 0; i--) {
      if (!parsed.events[i]?.isRest) return parsed.events[i];
    }
    return null;
  }, [parsed.events, currentIndex]);

  const pressureTrend: 'up' | 'down' | null =
    isAirBlowing && activeEvent && !activeEvent.isRest && prevSoundingEvent
      ? activeEvent.semitoneOffset > prevSoundingEvent.semitoneOffset
        ? 'up'
        : activeEvent.semitoneOffset < prevSoundingEvent.semitoneOffset
        ? 'down'
        : null
      : null;

  // Smoothly auto-scroll ONLY the horizontal note ticker container
  useEffect(() => {
    const container = tickerRef.current;
    const chip = activeChipRef.current;
    if (!container || !chip) return;
    const targetLeft = chip.offsetLeft - container.clientWidth / 2 + chip.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [currentIndex]);

  // Playback scheduler
  useEffect(() => {
    if (!isPlaying || parsed.events.length === 0) {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
      return;
    }

    const evt = parsed.events[currentIndex];
    if (!evt) {
      setIsPlaying(false);
      return;
    }

    const effectiveBpm = Math.max(20, bpm * speedMultiplier);
    const beatMs = (60 / effectiveBpm) * 1000;
    const stepMs = Math.max(110, evt.durationBeats * beatMs);

    if (evt.isRest) {
      fluteEngine.stopAll(0.06);
    } else {
      const midi = selectedScale.saMidi + evt.semitoneOffset;
      fluteEngine.playNote(midi, (stepMs / 1000) * 0.94, evt.blowing);
    }

    playTimerRef.current = window.setTimeout(() => {
      const next = currentIndex + 1;
      if (next < parsed.events.length) {
        setCurrentIndex(next);
      } else if (isLooping) {
        setCurrentIndex(0);
      } else {
        setIsPlaying(false);
        fluteEngine.stopAll(0.08);
      }
    }, stepMs);

    return () => {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, currentIndex, parsed.events, bpm, speedMultiplier, isLooping, selectedScale.saMidi]);

  const handleTogglePlay = useCallback(async () => {
    if (parsed.events.length === 0) return;
    await fluteEngine.resume();
    if (!isPlaying && currentIndex >= parsed.events.length - 1 && !isLooping) {
      setCurrentIndex(0);
    }
    setIsPlaying((prev) => {
      if (prev) fluteEngine.stopAll(0.07);
      return !prev;
    });
  }, [isPlaying, parsed.events.length, currentIndex, isLooping]);

  const handleStop = useCallback(() => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setIsPreviewingNote(false);
    setIsPlaying(false);
    setCurrentIndex(0);
    fluteEngine.stopAll(0.05);
  }, []);

  const handleStepPrev = useCallback(async () => {
    if (parsed.events.length === 0) return;
    await fluteEngine.resume();
    setIsPlaying(false);
    setCurrentIndex((prev) => {
      const next = prev > 0 ? prev - 1 : parsed.events.length - 1;
      triggerEventAudio(next);
      return next;
    });
  }, [parsed.events.length, triggerEventAudio]);

  const handleStepNext = useCallback(async () => {
    if (parsed.events.length === 0) return;
    await fluteEngine.resume();
    setIsPlaying(false);
    setCurrentIndex((prev) => {
      const next = prev < parsed.events.length - 1 ? prev + 1 : 0;
      triggerEventAudio(next);
      return next;
    });
  }, [parsed.events.length, triggerEventAudio]);

  const handleJumpToNote = useCallback(
    async (idx: number) => {
      await fluteEngine.resume();
      setCurrentIndex(idx);
      if (!isPlaying) {
        triggerEventAudio(idx);
      }
    },
    [isPlaying, triggerEventAudio]
  );

  // Keyboard shortcuts (Space, Left, Right) when not typing in an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        void handleTogglePlay();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        void handleStepPrev();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        void handleStepNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, handleStepPrev, handleStepNext]);

  const handleInsertQuickToken = (token: string) => {
    const el = textareaRef.current;
    if (!el) {
      setNotesText((prev) => (prev.trim() ? `${prev.trim()} ${token}` : token));
      return;
    }
    const start = el.selectionStart ?? notesText.length;
    const end = el.selectionEnd ?? notesText.length;
    const before = notesText.slice(0, start);
    const after = notesText.slice(end);
    const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
    const needsTrailingSpace = after.length > 0 && !/^\s/.test(after);
    const insertion = `${needsLeadingSpace ? ' ' : ''}${token}${needsTrailingSpace ? ' ' : ''}`;
    const next = `${before}${insertion}${after}`;
    setNotesText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const caret = start + insertion.length;
      el.setSelectionRange(caret, caret);
    });
  };

  const handleLoadPreset = (notes: string, presetBpm: number) => {
    setIsPlaying(false);
    fluteEngine.stopAll(0.04);
    setNotesText(notes);
    setBpm(presetBpm);
    setCurrentIndex(0);
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraTrigger((t) => t + 1);
  };

  const renderFallback2D = (
    <Bansuri2DFallback
      holes={activeHoles}
      blowing={activeBlowing}
      isPlaying={isAirBlowing}
      isRest={!activeEvent || activeEvent.isRest}
      isLeftHanded={isLeftHanded}
      showHoleNumbers={showHoleNumbers}
      swaraLabel={activeEvent?.label}
      activeSwara={activeEvent && !activeEvent.isRest ? activeEvent.swara : undefined}
    />
  );

  const showing3D = isClient && !use2DView && !webglLost;

  return (
    <div className="min-h-screen bg-[#faf6ef] text-stone-900 -mx-3 sm:-mx-6 lg:-mx-8 xl:-mx-10 -mt-3 sm:-mt-6 px-3 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-5 pb-12 sm:pb-14">
      <div className="max-w-7xl mx-auto space-y-3 sm:space-y-4">
        {/* Compact Light Studio Header */}
        <div className="min-w-0">
          <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-amber-700">
            FluteSangam Studio · Interactive Practice Tool
          </p>
          <h1 className="text-lg sm:text-3xl font-bold tracking-tight text-stone-900 mt-0.5 text-balance">
            3D Bansuri Player – Interactive Sargam Notes &amp; Fingering Visualizer
          </h1>
        </div>

        {/* Interactive 3D / 2D Viewport Stage */}
        <section
          aria-label="Interactive Bansuri Stage"
          className="rounded-2xl overflow-hidden border border-stone-200/90 bg-white shadow-[0_12px_32px_-18px_rgba(92,66,40,0.28)]"
        >
          {/* Compact Top Air Pressure Meter & Hole Summary Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 px-3 sm:px-5 py-2 sm:py-2.5 bg-white border-b border-stone-200/80">
            <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-3 min-w-0 sm:flex-1">
              <span
                className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg border whitespace-nowrap shrink-0 ${
                  isAirBlowing
                    ? `${blowingMeta.bg} ${blowingMeta.color} ${blowingMeta.border}`
                    : 'bg-stone-100 text-stone-500 border-stone-200'
                }`}
              >
                {isAirBlowing ? (
                  <>
                    <span>{blowingMeta.shortLabel}</span>
                    {pressureTrend === 'up' && (
                      <span className="font-bold text-orange-700" aria-label="Air pressure increasing">↑</span>
                    )}
                    {pressureTrend === 'down' && (
                      <span className="font-bold text-sky-700" aria-label="Air pressure decreasing">↓</span>
                    )}
                  </>
                ) : activeEvent?.isRest ? (
                  'Rest · Air Off'
                ) : (
                  'Air Off'
                )}
              </span>

              {/* Dynamic Air Pressure Bar (rises for higher octaves, drops to 0 when silent) */}
              <div
                className="flex items-center gap-2 shrink-0"
                role="meter"
                aria-label="Air blowing pressure"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={airPressurePercent}
              >
                <div className="w-20 sm:w-28 h-2.5 rounded-full bg-stone-200/90 overflow-hidden border border-stone-300/70">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      !isAirBlowing
                        ? 'bg-stone-300'
                        : activeBlowing === 'soft'
                        ? 'bg-sky-500'
                        : activeBlowing === 'strong'
                        ? 'bg-orange-500'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${airPressurePercent}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono font-semibold text-stone-600 tabular-nums min-w-[2.4rem] text-right">
                  {airPressurePercent}%
                </span>
              </div>

              {activeEvent && !activeEvent.isRest && (
                <span className="hidden md:inline text-xs text-stone-500 font-medium truncate">
                  {selectedScale.shortLabel} ·{' '}
                  {activeEvent.durationBeats % 1 === 0
                    ? `${activeEvent.durationBeats} beat${activeEvent.durationBeats > 1 ? 's' : ''}`
                    : `${activeEvent.durationBeats.toFixed(2)} beat`}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 pt-1.5 border-t border-stone-100 sm:pt-0 sm:border-t-0 shrink-0">
              <span className="text-[11px] font-medium text-stone-500 whitespace-nowrap">
                <span className="sm:hidden">Holes </span>
                {isLeftHanded ? '7–1' : '1–7'}
              </span>
              <MiniHoleDiagram holes={activeHoles} isLeftHanded={isLeftHanded} />
            </div>
          </div>

          {/* Main Unobstructed Canvas Area */}
          <div className="relative h-[285px] sm:h-[395px] lg:h-[450px] w-full bg-[#f4efe6]">
            {showing3D ? (
              <SceneErrorBoundary fallback={renderFallback2D}>
                <Suspense fallback={renderFallback2D}>
                  <LazyBansuriScene
                    holes={activeHoles}
                    blowing={activeBlowing}
                    isPlaying={isAirBlowing}
                    isRest={!activeEvent || activeEvent.isRest}
                    isLeftHanded={isLeftHanded}
                    showHoleNumbers={showHoleNumbers}
                    showFingers={showFingers}
                    cameraPreset={cameraPreset}
                    cameraTrigger={cameraTrigger}
                    activeSwara={activeEvent && !activeEvent.isRest ? activeEvent.swara : undefined}
                    onContextLost={() => setWebglLost(true)}
                  />
                </Suspense>
              </SceneErrorBoundary>
            ) : (
              renderFallback2D
            )}

            {/* Corner Play & Transport Controls */}
            <div
              role="group"
              aria-label="Playback controls"
              className="absolute bottom-2 right-2 sm:bottom-3.5 sm:right-3.5 z-10 inline-flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-md border border-stone-200/95 shadow-[0_6px_20px_-8px_rgba(92,66,40,0.28)]"
            >
              <button
                type="button"
                onClick={() => void handleTogglePlay()}
                className="inline-flex items-center justify-center gap-1 h-8 sm:h-10 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-semibold text-[11px] sm:text-xs shadow-xs transition-all cursor-pointer whitespace-nowrap"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? (
                  <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                ) : (
                  <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
                )}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop and reset"
                title="Stop and reset"
                className="inline-flex items-center justify-center h-8 w-7 sm:h-10 sm:w-9 rounded-lg sm:rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 transition-colors cursor-pointer"
              >
                <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleStepPrev()}
                aria-label="Previous note"
                title="Previous note"
                className="inline-flex items-center justify-center h-8 w-7 sm:h-10 sm:w-9 rounded-lg sm:rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 transition-colors cursor-pointer"
              >
                <SkipBack className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleStepNext()}
                aria-label="Next note"
                title="Next note"
                className="inline-flex items-center justify-center h-8 w-7 sm:h-10 sm:w-9 rounded-lg sm:rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 transition-colors cursor-pointer"
              >
                <SkipForward className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsLooping((l) => !l)}
                aria-label="Toggle loop"
                aria-pressed={isLooping}
                title={isLooping ? 'Loop is on — repeat melody' : 'Loop is off — stop after last note'}
                className={`inline-flex items-center justify-center h-8 w-7 sm:h-10 sm:w-9 rounded-lg sm:rounded-xl border transition-colors cursor-pointer ${
                  isLooping
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-stone-100 border-stone-200 text-stone-500 hover:text-stone-800'
                }`}
              >
                <Repeat className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          </div>

          {/* Clean Light Toolbar Beneath Canvas (compact on smartphones) */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2.5 bg-stone-50 border-t border-stone-200/80 overflow-x-auto scrollbar-thin">
            {showing3D ? (
              <div className="inline-flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-lg sm:rounded-xl bg-stone-200/70 shrink-0">
                {(
                  [
                    { id: 'player', label: 'Player' },
                    { id: 'front', label: 'Front' },
                    { id: 'top', label: 'Top' },
                  ] as const
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => handleCameraPreset(cam.id)}
                    className={`min-h-[28px] sm:min-h-[34px] px-2 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold rounded-md sm:rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === cam.id
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-2 py-1 rounded-lg bg-stone-200/60 text-[11px] sm:text-xs font-medium text-stone-700 whitespace-nowrap shrink-0">
                2D Diagram View
              </div>
            )}

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {showing3D && (
                <button
                  type="button"
                  onClick={() => setShowFingers((f) => !f)}
                  className={`inline-flex items-center gap-1 min-h-[30px] sm:min-h-[34px] px-2 sm:px-3 rounded-lg sm:rounded-xl border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showFingers
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-white border-stone-200 text-stone-700 hover:border-amber-300'
                  }`}
                  title="Toggle realistic animated 3D fingers vs clean hole pads"
                >
                  <Hand className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700" />
                  {showFingers ? 'Hands' : 'Pads'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setWebglLost(false);
                  setUse2DView((v) => !v);
                }}
                className="inline-flex items-center gap-1 min-h-[30px] sm:min-h-[34px] px-2 sm:px-3 rounded-lg sm:rounded-xl bg-white border border-stone-200 text-[11px] sm:text-xs font-semibold text-stone-800 hover:border-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Switch between 3D WebGL view and lightweight 2D SVG diagram"
              >
                {showing3D ? (
                  <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700" />
                ) : (
                  <Box className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700" />
                )}
                {showing3D ? '2D' : '3D'}
              </button>
            </div>
          </div>
        </section>

        {/* Clickable Horizontal Note Ticker */}
        <section
          aria-label="Notation Playback Timeline"
          className="rounded-2xl border border-stone-200/90 bg-white px-3 sm:px-4 py-2.5 sm:py-3 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
            <span className="text-[11px] sm:text-xs font-medium text-stone-600">
              Note Timeline · Tap any note to jump
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-stone-500 tabular-nums">
              {parsed.events.length > 0 ? `${currentIndex + 1} / ${parsed.events.length}` : '0 notes'}
            </span>
          </div>

          {parsed.events.length === 0 ? (
            <div className="py-2.5 text-xs sm:text-sm text-stone-600">
              Enter valid Sargam notes below (for example:{' '}
              <span className="font-mono font-semibold text-amber-800">S R G M P D N S&apos;</span>).
            </div>
          ) : (
            <div
              ref={tickerRef}
              className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-1 scrollbar-thin"
            >
              {parsed.events.map((evt, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <React.Fragment key={evt.id}>
                    {evt.barBefore && (
                      <div
                        className="h-7 sm:h-9 w-px bg-amber-400/70 mx-0.5 sm:mx-1 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <button
                      ref={isActive ? activeChipRef : null}
                      type="button"
                      onClick={() => void handleJumpToNote(idx)}
                      className={`min-w-[38px] h-10 sm:min-w-[46px] sm:h-11 px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl border flex flex-col items-center justify-center transition-colors shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-amber-600 text-white border-amber-700 font-bold shadow-xs'
                          : evt.isRest
                          ? 'bg-stone-50 text-stone-500 border-stone-200 hover:border-stone-300'
                          : 'bg-stone-50 text-stone-900 border-stone-200 hover:border-amber-400 hover:bg-amber-50'
                      }`}
                      title={
                        evt.isRest
                          ? `Rest (${evt.durationBeats} beat)`
                          : `${evt.label} · ${evt.durationBeats} beat${evt.durationBeats > 1 ? 's' : ''}`
                      }
                    >
                      <span className="text-xs sm:text-sm font-mono font-semibold leading-none">
                        {evt.isRest ? ',' : evt.swara}
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] leading-none mt-0.5 sm:mt-1 tabular-nums ${
                          isActive ? 'text-amber-100' : 'text-stone-500'
                        }`}
                      >
                        {evt.durationBeats === 1
                          ? '1'
                          : evt.durationBeats % 1 === 0
                          ? evt.durationBeats
                          : evt.durationBeats.toFixed(1)}
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </section>

        {/* Sargam Notation Input (placed directly below timeline for instant edit & play) */}
        <section
          aria-label="Sargam Notation Input"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs space-y-2.5 sm:space-y-3.5"
        >
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-stone-900">Sargam Notation Input</h2>
          </div>

          {/* Preset Melodies */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible scrollbar-thin">
            {PRESET_MELODIES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.notes, preset.bpm)}
                className={`min-h-[30px] sm:min-h-[34px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  notesText.trim() === preset.notes
                    ? 'bg-amber-600 border-amber-700 text-white shadow-2xs'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:border-amber-300 hover:text-stone-900'
                }`}
              >
                {preset.title}
              </button>
            ))}
          </div>

          {/* Notation Textarea */}
          <textarea
            ref={textareaRef}
            value={notesText}
            onChange={(e) => setNotesText(e.target.value)}
            rows={2}
            spellCheck={false}
            placeholder="S R G M P D N S'"
            aria-label="Hindustani Sargam notation input"
            className="w-full rounded-xl bg-stone-50 border border-stone-200 focus:border-amber-500 focus:bg-white focus:outline-none px-3 py-2.5 sm:px-3.5 sm:py-3 font-mono text-sm text-stone-900 placeholder:text-stone-400 resize-y"
          />

          {/* Non-blocking unrecognized token warning */}
          {parsed.warnings.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                Ignored unrecognized token{parsed.warnings.length === 1 ? '' : 's'}:{' '}
                <span className="font-mono font-semibold text-amber-950">{parsed.warnings.join(' ')}</span>
              </span>
            </div>
          )}

          {/* Quick-Tap Note Helper Chips */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs font-medium text-stone-600">Quick-tap notes</span>
              <button
                type="button"
                onClick={() => {
                  setNotesText('');
                  setIsPlaying(false);
                  fluteEngine.stopAll(0.04);
                }}
                className="text-[11px] sm:text-xs font-medium text-stone-500 hover:text-amber-700 transition-colors cursor-pointer py-0.5 px-1"
              >
                Clear notes
              </button>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {QUICK_TAP_NOTES.map((item) => (
                <button
                  key={item.token}
                  type="button"
                  onClick={() => handleInsertQuickToken(item.token)}
                  title={item.title}
                  className={`min-w-[32px] h-8 sm:min-w-[38px] sm:h-9 px-1.5 sm:px-2 rounded-lg sm:rounded-xl border font-mono text-xs font-semibold transition-colors cursor-pointer active:scale-95 ${
                    item.group === 'mandra'
                      ? 'bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100'
                      : item.group === 'taar'
                      ? 'bg-orange-50 border-orange-200 text-orange-900 hover:bg-orange-100'
                      : item.group === 'ctrl'
                      ? 'bg-stone-100 border-stone-300 text-stone-800 hover:bg-stone-200'
                      : 'bg-amber-50/70 border-amber-200 text-stone-900 hover:bg-amber-100 hover:border-amber-300'
                  }`}
                >
                  {item.token}
                </button>
              ))}
            </div>
          </div>

          {/* Minimal Legend */}
          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
              Closed (1)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-amber-600 bg-gradient-to-r from-white from-50% to-amber-600 to-50%" />
              Half-Closed (½)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-stone-400 bg-stone-100" />
              Open (0)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
              Mandra
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600" />
              Madhya
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
              Taar
            </span>
            <span className="text-stone-700 font-medium w-full sm:w-auto">
              {isLeftHanded
                ? 'Right Hand: Holes 1–3 · Left Hand: Holes 4–6 + Side Hole 7 (Pinky .M)'
                : 'Left Hand: Holes 1–3 · Right Hand: Holes 4–6 + Side Hole 7 (Pinky .M)'}
            </span>
          </div>
        </section>

        {/* Playback & Flute Settings Card */}
        <section
          aria-label="Playback and Flute Settings"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5"
        >
          {/* Left: Tempo, Speed, Volume & Reverb */}
          <div className="space-y-3 sm:space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <label htmlFor="bansuri-bpm" className="font-medium text-stone-700">
                  Tempo
                </label>
                <span className="font-mono text-amber-800 tabular-nums font-semibold">
                  {bpm} BPM {speedMultiplier !== 1 ? `(${Math.round(bpm * speedMultiplier)} eff.)` : ''}
                </span>
              </div>
              <input
                id="bansuri-bpm"
                type="range"
                min={40}
                max={200}
                step={1}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full h-2 accent-amber-600 cursor-pointer"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {SPEED_OPTIONS.map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setSpeedMultiplier(spd)}
                    className={`min-h-[32px] sm:min-h-[36px] text-[11px] sm:text-xs font-semibold rounded-lg sm:rounded-xl border transition-colors cursor-pointer tabular-nums ${
                      speedMultiplier === spd
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-stone-50 border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-stone-100">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="bansuri-volume" className="flex items-center gap-1 font-medium text-stone-700">
                    <Volume2 className="w-3.5 h-3.5 text-amber-700" /> Volume
                  </label>
                  <span className="font-mono text-stone-600 tabular-nums">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
                <input
                  id="bansuri-volume"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={volume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setVolume(v);
                    fluteEngine.setVolume(v);
                  }}
                  className="w-full h-2 accent-amber-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <label htmlFor="bansuri-reverb" className="font-medium text-stone-700">
                    Reverb
                  </label>
                  <span className="font-mono text-stone-600 tabular-nums">
                    {Math.round(reverbWet * 100)}%
                  </span>
                </div>
                <input
                  id="bansuri-reverb"
                  type="range"
                  min={0}
                  max={0.55}
                  step={0.01}
                  value={reverbWet}
                  onChange={(e) => {
                    const r = Number(e.target.value);
                    setReverbWet(r);
                    fluteEngine.setReverbWet(r);
                  }}
                  className="w-full h-2 accent-amber-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Right: Scale Selector & Grip Options */}
          <div className="space-y-2.5 sm:space-y-3 lg:pl-5 lg:border-l lg:border-stone-100">
            <div>
              <label htmlFor="bansuri-scale" className="block text-xs font-medium text-stone-700 mb-1.5">
                Flute Scale (Sa)
              </label>
              <select
                id="bansuri-scale"
                value={scaleId}
                onChange={(e) => setScaleId(e.target.value)}
                className="w-full h-9 sm:h-10 px-2.5 sm:px-3 rounded-lg sm:rounded-xl bg-stone-50 border border-stone-200 text-stone-900 text-xs sm:text-sm font-medium focus:outline-none focus:border-amber-500"
              >
                {BANSURI_SCALES.map((scale) => (
                  <option key={scale.id} value={scale.id}>
                    {scale.label} — {midiToFrequency(scale.saMidi).toFixed(1)} Hz
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsLeftHanded((l) => !l)}
                className={`flex items-center justify-center gap-1 h-9 sm:h-10 px-2 sm:px-3 rounded-lg sm:rounded-xl border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isLeftHanded
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <FlipHorizontal2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700 shrink-0" />
                {isLeftHanded ? 'Left Grip' : 'Right Grip'}
              </button>

              <button
                type="button"
                onClick={() => setShowHoleNumbers((n) => !n)}
                className={`flex items-center justify-center gap-1 h-9 sm:h-10 px-2 sm:px-3 rounded-lg sm:rounded-xl border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  showHoleNumbers
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Hash className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700 shrink-0" />
                {showHoleNumbers ? 'Numbers: On' : 'Numbers: Off'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setTaarPaVented((v) => !v)}
              className="w-full flex items-center justify-between gap-2 min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-lg sm:rounded-xl bg-stone-50 border border-stone-200 hover:border-amber-300 text-[11px] sm:text-xs text-stone-700 transition-colors cursor-pointer"
            >
              <span className="font-medium">Taar Pa (P&apos;) fingering</span>
              <span className="font-mono font-semibold text-amber-800 whitespace-nowrap">
                {taarPaVented ? 'H1 Open [0,1,1,1,1,1]' : 'All Closed [1,1,1,1,1,1]'}
              </span>
            </button>
          </div>
        </section>

        {/* What You Can Do With This Player */}
        <section
          aria-label="What you can do with the interactive player"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs space-y-2"
        >
          <h2 className="text-sm font-semibold text-stone-900">What You Can Do</h2>
          <ul className="space-y-1.5 text-xs text-stone-600 leading-relaxed list-disc pl-4">
            <li>Add your own notes and play them with real flute sound.</li>
            <li>Practice and watch alankars to see how each note is played, and create your own alankars.</li>
            <li>Add song notations to play, see how songs are played, and practice along.</li>
            <li>Practice raagas at your preferred speed and flute scale.</li>
          </ul>
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2 leading-relaxed">
            Follow the <strong className="font-semibold">How to Read &amp; Play Notes</strong> guide below to properly use the 2D and 3D player.
          </p>
        </section>

        {/* Short How-To Guide & Beat Numbers Reference */}
        <section
          aria-label="How to read and play notes"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs space-y-2.5 sm:space-y-3"
        >
          <h2 className="text-sm font-semibold text-stone-900">How to Read &amp; Play Notes</h2>

          <p className="text-xs text-stone-600 leading-relaxed">
            Pick a preset or type notes in the box above, then tap <strong className="text-stone-800">Play</strong> in the corner of the flute view. Tap any note in the timeline to jump to it, drag to rotate the 3D flute, or switch between <strong className="text-stone-800">Hands / Pads</strong> and <strong className="text-stone-800">2D / 3D</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2 space-y-1">
              <div className="font-semibold text-stone-800">Numbers under each note (beats)</div>
              <p className="text-stone-600 leading-relaxed">
                <span className="font-mono font-semibold text-amber-800">1</span> = 1 normal beat (space between notes, e.g. <span className="font-mono">S R</span>).
                {' '}<span className="font-mono font-semibold text-amber-800">2</span> / <span className="font-mono font-semibold text-amber-800">3</span> = held note using <span className="font-mono">-</span> (e.g. <span className="font-mono">S -</span> lasts 2 beats).
              </p>
              <p className="text-stone-600 leading-relaxed">
                <span className="font-mono font-semibold text-amber-800">0.5</span> = half beat (2 notes together, e.g. <span className="font-mono">GR</span>).
                {' '}<span className="font-mono font-semibold text-amber-800">0.3</span> = fast note, about ⅓ or ¼ beat (3–4 notes together, e.g. <span className="font-mono">SRG</span> or <span className="font-mono">SRGM</span>).
              </p>
            </div>

            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2 space-y-1">
              <div className="font-semibold text-stone-800">Quick notation symbols</div>
              <p className="text-stone-600 leading-relaxed">
                <span className="font-mono font-semibold text-stone-800">-</span> sustain +1 beat ·{' '}
                <span className="font-mono font-semibold text-stone-800">,</span> rest/pause ·{' '}
                <span className="font-mono font-semibold text-stone-800">|</span> bar line
              </p>
              <p className="text-stone-600 leading-relaxed">
                <span className="font-mono font-semibold text-sky-800">.P</span> low (Mandra) ·{' '}
                <span className="font-mono font-semibold text-orange-800">S&apos;</span> high (Taar) ·{' '}
                <span className="font-mono font-semibold text-amber-800">r g d n</span> komal (half-hole) ·{' '}
                <span className="font-mono font-semibold text-amber-800">M^</span> teevra Ma (all open)
              </p>
            </div>
          </div>
        </section>

        {/* Understand Bansuri Finger Positions */}
        <section
          aria-label="Understand Bansuri Finger Positions"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs space-y-2"
        >
          <h2 className="text-sm font-semibold text-stone-900">Understand Bansuri Finger Positions</h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Holes 1–3 are covered by the top hand and holes 4–6 by the bottom hand (swap anytime with <strong className="text-stone-800">Right Grip / Left Grip</strong>). Use the middle pad of your index and middle fingers on holes 1–2 and 4–5, and the fingertip on holes 3 and 6.
          </p>
          <p className="text-xs text-stone-600 leading-relaxed">
            Side hole 7 is played with the pinky for Mandra Ma (<span className="font-mono font-semibold text-sky-800">.M</span>). For Shuddha Ma (<span className="font-mono font-semibold text-amber-800">M</span>) and komal swaras (<span className="font-mono font-semibold text-amber-800">r g d n</span>), keep the hole half-closed rather than lifting the finger completely.
          </p>
        </section>

        {/* Frequently Asked Questions */}
        <section
          aria-label="Frequently Asked Questions"
          className="rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 shadow-xs space-y-2.5"
        >
          <h2 className="text-sm font-semibold text-stone-900">Frequently Asked Questions</h2>
          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2">
              <p className="font-semibold text-stone-800">Why does playback stop at the end of my notes?</p>
              <p className="text-stone-600 mt-0.5 leading-relaxed">
                Loop is off by default so each phrase plays once. Tap the <strong className="text-stone-800">Loop</strong> button in the corner bar to repeat continuously.
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2">
              <p className="font-semibold text-stone-800">How do I practice slowly?</p>
              <p className="text-stone-600 mt-0.5 leading-relaxed">
                Lower the <strong className="text-stone-800">Tempo</strong> slider or tap <strong className="text-stone-800">0.5x</strong> / <strong className="text-stone-800">0.75x</strong> speed under Playback &amp; Flute Settings, or use the <strong className="text-stone-800">Prev / Next</strong> buttons to step note by note.
              </p>
            </div>
            <div className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2">
              <p className="font-semibold text-stone-800">What is the difference between Hands and Pads view?</p>
              <p className="text-stone-600 mt-0.5 leading-relaxed">
                <strong className="text-stone-800">Hands</strong> shows realistic finger placement and half-hole lifts, while <strong className="text-stone-800">Pads</strong> hides the hands so you can clearly see open, closed, and sliding half-closed holes.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Bansuri3DPlayerView;
