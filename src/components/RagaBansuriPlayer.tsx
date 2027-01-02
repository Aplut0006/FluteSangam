import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Square, Volume2, Loader2 } from 'lucide-react';
import { fluteEngine } from '../audio/fluteEngine';
import { RagaSlug } from '../data/ragaEditorialTypes';
import {
  RAGA_AUDIO_DATA,
  swaraTokenToMidi,
  getBreathForMidi,
  formatSwaraLabel,
} from '../data/ragaAudioData';

type PhraseKey = 'aaroh' | 'avroh' | 'pakad';
type TempoKey = 'slow' | 'normal' | 'brisk';

const TEMPO_CONFIG: Record<TempoKey, { label: string; noteSec: number; restSec: number }> = {
  slow: { label: 'Slow', noteSec: 0.9, restSec: 0.45 },
  normal: { label: 'Normal', noteSec: 0.62, restSec: 0.32 },
  brisk: { label: 'Brisk', noteSec: 0.42, restSec: 0.22 },
};

const PLAYER_THEMES = {
  amber: {
    wrap: 'from-amber-50/90 via-[#fffdf8] to-orange-50/60 border-amber-300/80',
    badge: 'bg-amber-100 text-amber-900 border-amber-300/70',
    playActive: 'bg-amber-700 text-white border-amber-700 shadow-xs',
    playIdle: 'bg-bamboo-900 hover:bg-amber-800 text-white border-bamboo-900',
    chipActive: 'bg-amber-600 text-white border-amber-700 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-amber-100 text-bamboo-950 border-amber-200/90',
    tempoActive: 'bg-bamboo-900 text-white',
    icon: 'text-amber-700',
  },
  emerald: {
    wrap: 'from-emerald-50/85 via-[#fcfffd] to-teal-50/55 border-emerald-300/80',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300/70',
    playActive: 'bg-emerald-700 text-white border-emerald-700 shadow-xs',
    playIdle: 'bg-bamboo-900 hover:bg-emerald-800 text-white border-bamboo-900',
    chipActive: 'bg-emerald-600 text-white border-emerald-700 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-emerald-100 text-bamboo-950 border-emerald-200/90',
    tempoActive: 'bg-emerald-900 text-white',
    icon: 'text-emerald-700',
  },
  indigo: {
    wrap: 'from-indigo-50/85 via-[#fcfcff] to-slate-50/60 border-indigo-300/80',
    badge: 'bg-indigo-100 text-indigo-900 border-indigo-300/70',
    playActive: 'bg-indigo-700 text-white border-indigo-700 shadow-xs',
    playIdle: 'bg-indigo-950 hover:bg-indigo-800 text-white border-indigo-950',
    chipActive: 'bg-indigo-600 text-white border-indigo-700 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-indigo-100 text-slate-900 border-indigo-200/90',
    tempoActive: 'bg-indigo-900 text-white',
    icon: 'text-indigo-700',
  },
  rose: {
    wrap: 'from-rose-50/85 via-[#fffcfd] to-amber-50/50 border-rose-300/80',
    badge: 'bg-rose-100 text-rose-900 border-rose-300/70',
    playActive: 'bg-rose-700 text-white border-rose-700 shadow-xs',
    playIdle: 'bg-rose-950 hover:bg-rose-800 text-white border-rose-950',
    chipActive: 'bg-rose-600 text-white border-rose-700 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-rose-100 text-bamboo-950 border-rose-200/90',
    tempoActive: 'bg-rose-900 text-white',
    icon: 'text-rose-700',
  },
  stone: {
    wrap: 'from-stone-100/90 via-[#fefefe] to-amber-50/40 border-stone-300/90',
    badge: 'bg-stone-200 text-stone-900 border-stone-300',
    playActive: 'bg-stone-800 text-white border-stone-800 shadow-xs',
    playIdle: 'bg-bamboo-900 hover:bg-stone-800 text-white border-bamboo-900',
    chipActive: 'bg-stone-700 text-white border-stone-800 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-stone-100 text-stone-900 border-stone-300/90',
    tempoActive: 'bg-stone-900 text-white',
    icon: 'text-stone-700',
  },
  sky: {
    wrap: 'from-sky-50/85 via-[#fcfdff] to-indigo-50/50 border-sky-300/80',
    badge: 'bg-sky-100 text-sky-900 border-sky-300/70',
    playActive: 'bg-sky-700 text-white border-sky-700 shadow-xs',
    playIdle: 'bg-sky-950 hover:bg-sky-800 text-white border-sky-950',
    chipActive: 'bg-sky-600 text-white border-sky-700 scale-105 shadow-xs',
    chipIdle: 'bg-white hover:bg-sky-100 text-slate-900 border-sky-200/90',
    tempoActive: 'bg-sky-900 text-white',
    icon: 'text-sky-700',
  },
};

interface RagaBansuriPlayerProps {
  ragaSlug: RagaSlug;
  accentTheme?: keyof typeof PLAYER_THEMES;
}

export const RagaBansuriPlayer: React.FC<RagaBansuriPlayerProps> = ({
  ragaSlug,
  accentTheme = 'amber',
}) => {
  const spec = RAGA_AUDIO_DATA[ragaSlug];
  const theme = PLAYER_THEMES[accentTheme] || PLAYER_THEMES.amber;

  const [playingPhrase, setPlayingPhrase] = useState<PhraseKey | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeSingleToken, setActiveSingleToken] = useState<string | null>(null);
  const [tempo, setTempo] = useState<TempoKey>('normal');
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);

  const timersRef = useRef<number[]>([]);
  const runIdRef = useRef(0);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const stopPlayback = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    fluteEngine.stopAll(0.06);
    setPlayingPhrase(null);
    setActiveIndex(null);
    setActiveSingleToken(null);
  }, [clearTimers]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      clearTimers();
      fluteEngine.stopAll(0.04);
    };
  }, [clearTimers, ragaSlug]);

  const ensureSamplesReady = useCallback(async () => {
    await fluteEngine.resume();
    const status = fluteEngine.getStatus();
    if (status.loadedCount < status.totalCount && status.mode !== 'real') {
      setIsLoadingAudio(true);
      try {
        await fluteEngine.preload();
      } finally {
        setIsLoadingAudio(false);
      }
    }
  }, []);

  const handlePlaySingle = useCallback(
    async (token: string, keyId: string) => {
      const midi = swaraTokenToMidi(token);
      if (midi === null) return;

      stopPlayback();
      const myRun = runIdRef.current;
      await ensureSamplesReady();
      if (runIdRef.current !== myRun) return;

      const dur = 0.72;
      fluteEngine.playNote(midi, dur, getBreathForMidi(midi));
      setActiveSingleToken(keyId);
      const tId = window.setTimeout(() => {
        if (runIdRef.current === myRun) {
          setActiveSingleToken(null);
        }
      }, dur * 1000);
      timersRef.current.push(tId);
    },
    [ensureSamplesReady, stopPlayback]
  );

  const handlePlayPhrase = useCallback(
    async (phrase: PhraseKey) => {
      if (!spec) return;
      if (playingPhrase === phrase) {
        stopPlayback();
        return;
      }

      stopPlayback();
      const myRun = runIdRef.current;
      setPlayingPhrase(phrase);

      await ensureSamplesReady();
      if (runIdRef.current !== myRun) return;

      const tokens = spec[phrase];
      const { noteSec, restSec } = TEMPO_CONFIG[tempo];
      let elapsedMs = 0;

      tokens.forEach((token, idx) => {
        const midi = swaraTokenToMidi(token);
        const startDelay = elapsedMs;

        const tId = window.setTimeout(() => {
          if (runIdRef.current !== myRun) return;
          if (midi !== null) {
            setActiveIndex(idx);
            fluteEngine.playNote(midi, noteSec * 0.92, getBreathForMidi(midi));
          } else {
            setActiveIndex(null);
          }
        }, startDelay);
        timersRef.current.push(tId);

        elapsedMs += (midi === null ? restSec : noteSec) * 1000;
      });

      const endId = window.setTimeout(() => {
        if (runIdRef.current !== myRun) return;
        setPlayingPhrase(null);
        setActiveIndex(null);
      }, elapsedMs + 140);
      timersRef.current.push(endId);
    },
    [ensureSamplesReady, playingPhrase, spec, stopPlayback, tempo]
  );

  if (!spec) return null;

  const phraseRows: Array<{ key: PhraseKey; label: string; tokens: string[] }> = [
    { key: 'aaroh', label: 'Aaroh (Ascending)', tokens: spec.aaroh },
    { key: 'avroh', label: 'Avaroh (Descending)', tokens: spec.avroh },
    { key: 'pakad', label: 'Pakad (Signature)', tokens: spec.pakad },
  ];

  return (
    <section
      aria-label={`Interactive Bansuri audio preview for ${spec.ragaName}`}
      className={`rounded-2xl sm:rounded-3xl border bg-gradient-to-br p-4 sm:p-6 shadow-sm space-y-4 ${theme.wrap}`}
    >
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${theme.badge}`}>
              <Volume2 className={`w-3.5 h-3.5 shrink-0 ${theme.icon}`} aria-hidden="true" />
              <span>Original G Bass Bansuri Audio</span>
            </span>
            <span className="text-[11px] font-semibold text-gray-600">
              {spec.thaat} Thaat &bull; Vadi {spec.vadi} &bull; Samvadi {spec.samvadi}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-display font-bold text-bamboo-950 leading-snug">
            Listen to {spec.ragaName} on Bansuri
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Play the Aaroh, Avaroh, or Pakad using recorded G Bass flute tones, or tap any swara below to hear it individually.
          </p>
        </div>

        {/* Tempo switcher + Stop */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
          <div className="inline-flex items-center rounded-xl bg-white border border-gray-200 p-0.5 shadow-3xs" role="group" aria-label="Playback tempo">
            {(Object.keys(TEMPO_CONFIG) as TempoKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  if (playingPhrase) stopPlayback();
                  setTempo(key);
                }}
                aria-pressed={tempo === key}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  tempo === key ? theme.tempoActive : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {TEMPO_CONFIG[key].label}
              </button>
            ))}
          </div>

          {playingPhrase && (
            <button
              type="button"
              onClick={stopPlayback}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition cursor-pointer shadow-2xs"
              aria-label="Stop playback"
            >
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      {/* Phrase Rows */}
      <div className="space-y-2.5">
        {phraseRows.map(({ key, label, tokens }) => {
          const isPlayingThis = playingPhrase === key;
          return (
            <div
              key={key}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 bg-white/80 rounded-xl border border-gray-200/75 p-2.5 sm:p-3"
            >
              <button
                type="button"
                onClick={() => void handlePlayPhrase(key)}
                aria-pressed={isPlayingThis}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition cursor-pointer shrink-0 sm:w-[208px] ${
                  isPlayingThis ? theme.playActive : theme.playIdle
                }`}
              >
                {isPlayingThis && isLoadingAudio ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                ) : isPlayingThis ? (
                  <Square className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{isPlayingThis ? `Stop ${label.split(' ')[0]}` : `Play ${label}`}</span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
                {tokens.map((token, idx) => {
                  const isRest = token.trim() === ',';
                  if (isRest) {
                    return (
                      <span
                        key={`${key}-rest-${idx}`}
                        className="text-gray-400 font-bold text-xs px-0.5 select-none"
                        aria-hidden="true"
                      >
                        {formatSwaraLabel(token)}
                      </span>
                    );
                  }
                  const singleKey = `${key}-${idx}`;
                  const isHighlighted =
                    (isPlayingThis && activeIndex === idx) || activeSingleToken === singleKey;
                  return (
                    <button
                      key={singleKey}
                      type="button"
                      onClick={() => void handlePlaySingle(token, singleKey)}
                      aria-label={`Play swara ${token}`}
                      className={`min-w-[30px] h-7 px-2 rounded-md border font-mono text-xs font-bold transition cursor-pointer ${
                        isHighlighted ? theme.chipActive : theme.chipIdle
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-gray-500 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <span>Notation: lowercase (<strong className="font-mono text-gray-700">r g d n</strong>) = Komal &bull; <strong className="font-mono text-gray-700">M^</strong> = Tivra Ma &bull; dot (<strong className="font-mono text-gray-700">.N</strong>) = Mandra &bull; (<strong className="font-mono text-gray-700">S&apos;</strong>) = Taar</span>
        <span>Best time: {spec.samay}</span>
      </p>
    </section>
  );
};

export default RagaBansuriPlayer;
