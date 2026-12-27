import React from 'react';
import {
  Music,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Layers,
  Flag,
  FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppView } from '../types';
import AboutAuthorSection from './AboutAuthorSection';
import { RelatedSongsSection } from './RelatedSongsSection';
import { PUBLISHED_SONG_NOTATIONS } from '../data/songNotationsData';
import { NotationHeaderToolbar } from './NotationHeaderToolbar';
import { NotationLegendSection } from './NotationLegendSection';

interface SaareJahanSeAchhaNotationViewProps {
  onViewChange?: (view: AppView) => void;
}

export const SaareJahanSeAchhaNotationView: React.FC<SaareJahanSeAchhaNotationViewProps> = ({
  onViewChange
}) => {
  const song =
    PUBLISHED_SONG_NOTATIONS.find(s => s.slug === 'saare-jahan-se-achha-flute-notes') ||
    PUBLISHED_SONG_NOTATIONS[PUBLISHED_SONG_NOTATIONS.length - 1];

  const handleLinkClick = (e: React.MouseEvent, viewKey: string) => {
    if (e.ctrlKey || e.metaKey) return;
    if (onViewChange) {
      e.preventDefault();
      onViewChange(viewKey as AppView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-sand-50/50 pb-20 pt-2 sm:pt-6 font-sans antialiased text-slate-800">
      <div className="max-w-6xl mx-auto px-1 sm:px-6 space-y-6 sm:space-y-10">

        {/* 1. Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="px-2 sm:px-0 text-[11px] sm:text-xs font-semibold text-bamboo-800/80 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
          <Link
            to="/"
            onClick={(e) => {
              if (onViewChange && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                onViewChange('home');
              }
            }}
            className="hover:text-amber-700 transition shrink-0"
          >
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-bamboo-400 shrink-0" />
          <Link
            to="/notations"
            onClick={(e) => {
              if (onViewChange && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                onViewChange('notation_requests');
              }
            }}
            className="hover:text-amber-700 transition shrink-0"
          >
            Song Notations
          </Link>
          <ChevronRight className="w-3 h-3 text-bamboo-400 shrink-0" />
          <span className="text-amber-900 font-bold truncate" aria-current="page">Saare Jahan Se Achha Flute Notes</span>
        </nav>

        {/* 2. Header & Hero Section */}
        <header className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-10 border border-amber-200/80 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-amber-100/50 via-emerald-50/30 to-transparent rounded-full blur-2xl pointer-events-none -mr-20 -mt-20"></div>

          <div className="relative z-10 space-y-3 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300/80">
                <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700" />
                Patriotic Song
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                {song.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-semibold bg-bamboo-100 text-bamboo-800 border border-bamboo-200">
                <Music className="w-3 h-3 text-bamboo-700" />
                Sargam &amp; Western
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-amber-950 tracking-tight leading-tight">
              {song.h1}
            </h1>

            <p className="text-sm sm:text-lg text-slate-700 leading-relaxed font-normal">
              {song.intro}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] sm:text-xs font-medium text-slate-600 border-t border-amber-100/80">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                Published: {song.publishedDate}
              </span>
              <span className="flex items-center gap-1">
                Updated: {song.updatedDate}
              </span>
            </div>
          </div>
        </header>

        {/* Quick Action Toolbar: Quick Song Info Dropdown, Notation Guide jump button & Request Song */}
        <NotationHeaderToolbar
          quickInfo={song.quickInfo}
          songTitle={song.title}
          movieName={song.movie}
          singerName={song.singer}
        />

        {/* 5. Separate Section A: Sargam Flute Notation */}
        <section aria-label="Sargam Flute Notes" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-amber-100 pb-2.5 sm:pb-3">
            <h2 className="text-lg sm:text-2xl font-bold text-amber-950 flex items-center gap-1.5 sm:gap-2">
              <Music className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700 shrink-0" />
              <span>Saare Jahan Se Achha Sargam Notes</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] sm:text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-amber-200">
                Bansuri / Indian Flute
              </span>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('western-notes');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-700 hover:bg-amber-800 text-white text-[11px] sm:text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <span>View Western Notes</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Each phrase is detailed below with musical units. Dot before a letter (<code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-bold">.P .D .N</code>) represents Mandra Saptak (lower octave), lowercase <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-bold">g</code> represents Komal Ga (half-open Ga hole / Eb), uppercase letters (<code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-bold">S R G M P D</code>) represent Madhya Saptak Shuddha swaras, and a trailing dash (<code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-bold">-</code>) sustains the note:
          </p>

          <div className="space-y-3 sm:space-y-4">
            {song.phrases.map((phrase) => (
              <React.Fragment key={phrase.phraseNumber}>
                <div className="bg-amber-50/50 rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-amber-200 space-y-2.5 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-200/60 pb-1.5 sm:pb-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded-md">
                      Line {phrase.phraseNumber}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-amber-950 italic">
                      "{phrase.lyric}"
                    </span>
                  </div>

                  {/* Smartphone optimized grid: 2 cols on mobile, 3 on sm, 5/6 on md */}
                  <div className={`grid grid-cols-2 sm:grid-cols-3 ${phrase.units.length >= 6 ? 'md:grid-cols-6' : 'md:grid-cols-5'} gap-1.5 sm:gap-2 text-center text-xs`}>
                    {phrase.units.map((unit, uIdx) => (
                      <div key={uIdx} className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-2.5 border border-amber-200/80 shadow-3xs flex flex-col justify-center min-h-[54px] sm:min-h-[58px]">
                        <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate px-0.5">{unit.lyric}</div>
                        <div className="font-mono font-bold text-amber-950 text-xs sm:text-base mt-0.5 tracking-tight break-words">{unit.sargam}</div>
                      </div>
                    ))}
                  </div>

                  {/* Sargam line summary bar */}
                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs text-amber-900 bg-amber-100/60 p-2 sm:p-2.5 rounded-lg border border-amber-200/60 font-mono">
                    <span className="text-amber-800 font-sans font-medium shrink-0">Sargam line:</span>
                    <span className="font-extrabold text-xs sm:text-base text-amber-950 tracking-wider break-words">
                      {phrase.sargamNotes}
                    </span>
                  </div>

                  {phrase.guidance && (
                    <p className="text-[11px] sm:text-xs text-slate-600 italic bg-white/70 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-amber-100">
                      <span className="font-bold not-italic text-amber-900 mr-1">Playing tip:</span>
                      {phrase.guidance}
                    </p>
                  )}
                </div>

                {phrase.phraseNumber === 5 && (
                  <div className="text-center py-2 px-4 rounded-xl bg-amber-100/80 border border-amber-300/70 text-xs sm:text-sm font-bold text-amber-950 tracking-wide">
                    Repeat line 3, 4 and 5 again
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Continuous Sargam Sheet */}
          <div className="pt-3 space-y-2.5 sm:space-y-3 border-t border-amber-100">
            <h3 className="text-sm sm:text-base font-bold text-amber-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Continuous Sargam Sheet for Quick Practice</span>
            </h3>
            <div className="bg-slate-900 text-amber-200 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl font-mono text-[11px] sm:text-sm leading-relaxed overflow-x-auto border border-amber-950/40">
              <p className="text-slate-400 mb-2">// Saare Jahan Se Achha - Patriotic Song - Sargam Notes</p>
              {song.sargamPhrases.map((sp) => (
                <React.Fragment key={sp.phraseNumber}>
                  <div className="py-1 whitespace-normal sm:whitespace-nowrap">
                    <span className="text-amber-400 font-bold">{sp.notes}</span>
                    {sp.lyric && <span className="text-slate-400 block sm:inline sm:ml-3 text-[10px] sm:text-xs">// {sp.lyric}</span>}
                  </div>
                  {sp.phraseNumber === 5 && (
                    <div className="py-2 text-amber-200/90 italic text-xs">// repeat line 3, 4 and 5 again</div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* Related Songs Section */}
        <RelatedSongsSection currentSlug={song.slug} onViewChange={onViewChange} />

        {/* 6. Separate Section B: Western Notes */}
        <section id="western-notes" aria-label="Western Notes" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-slate-200 pb-2.5 sm:pb-3">
            <h2 className="text-lg sm:text-2xl font-bold text-slate-900 flex items-center gap-1.5 sm:gap-2">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-amber-700 shrink-0" />
              <span>Western Notes (Relative Key / Sa = C Pitch)</span>
            </h2>
            <span className="text-[11px] sm:text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-slate-200">
              Western Flute &amp; Keyboard (C Root)
            </span>
          </div>

          <div className="bg-sand-50/80 border border-slate-200 rounded-xl p-3 sm:p-3.5 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-slate-900">
              Notation Reference: <span className="font-normal text-slate-700">Western notes are written with <strong>Sa = C</strong> to match the suggested <strong>C Middle</strong> flute. Lower octave Mandra notes (<strong>.P .D .N</strong>) map to <strong>.G .A .B</strong>, and Komal Ga (<strong>g</strong>) maps to <strong>Eb</strong>. You can transpose the melody to match any other flute key if desired.</span>
            </p>
            <p className="text-[11px] text-slate-500">
              Pitch mapping: .P = .G, .D = .A, .N = .B, S = C, R = D, Komal Ga (g) = Eb, Shuddha Ga (G) = E, M = F, P = G, D = A.
            </p>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {song.phrases.map((phrase) => (
              <React.Fragment key={phrase.phraseNumber}>
                <div className="bg-slate-50/80 rounded-xl sm:rounded-2xl p-3 sm:p-5 border border-slate-200 space-y-2.5 sm:space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-slate-200/80 pb-1.5 sm:pb-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">
                      Line {phrase.phraseNumber}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-slate-700 italic">
                      "{phrase.lyric}"
                    </span>
                  </div>

                  <div className={`grid grid-cols-2 sm:grid-cols-3 ${phrase.units.length >= 6 ? 'md:grid-cols-6' : 'md:grid-cols-5'} gap-1.5 sm:gap-2 text-center text-xs`}>
                    {phrase.units.map((unit, uIdx) => (
                      <div key={uIdx} className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-2.5 border border-slate-200 shadow-3xs flex flex-col justify-center min-h-[54px] sm:min-h-[58px]">
                        <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate px-0.5">{unit.lyric}</div>
                        <div className="font-mono font-bold text-slate-900 text-xs sm:text-base mt-0.5 tracking-tight break-words">{unit.western}</div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs text-slate-700 bg-white p-2 sm:p-2.5 rounded-lg border border-slate-200 font-mono">
                    <span className="text-slate-500 font-sans font-medium shrink-0">Western line:</span>
                    <span className="font-bold text-xs sm:text-sm text-slate-900 tracking-wider break-words">
                      {phrase.westernNotes}
                    </span>
                  </div>
                </div>

                {phrase.phraseNumber === 5 && (
                  <div className="text-center py-2 px-4 rounded-xl bg-slate-100 border border-slate-300/80 text-xs sm:text-sm font-bold text-slate-800 tracking-wide">
                    Repeat line 3, 4 and 5 again
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Continuous Western Sheet */}
          <div className="pt-3 space-y-2.5 sm:space-y-3 border-t border-slate-200">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600 shrink-0" />
              <span>Continuous Western Notes Sheet</span>
            </h3>
            <div className="bg-slate-900 text-slate-200 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl font-mono text-[11px] sm:text-sm leading-relaxed overflow-x-auto border border-slate-800">
              <p className="text-slate-400 mb-2">// Saare Jahan Se Achha - Patriotic Song - Western Notation</p>
              {song.westernPhrases.map((wp) => (
                <React.Fragment key={wp.phraseNumber}>
                  <div className="py-1 whitespace-normal sm:whitespace-nowrap">
                    <span className="text-emerald-400 font-bold">{wp.notes}</span>
                    {wp.lyric && <span className="text-slate-400 block sm:inline sm:ml-3 text-[10px] sm:text-xs">// {wp.lyric}</span>}
                  </div>
                  {wp.phraseNumber === 5 && (
                    <div className="py-2 text-slate-300 italic text-xs">// repeat line 3, 4 and 5 again</div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Step-by-Step Practice Method */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-5">
          <div className="flex items-center gap-2 sm:gap-2.5 border-b border-amber-100 pb-2.5 sm:pb-3">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
            <h2 className="text-lg sm:text-2xl font-bold text-amber-950">
              Structured Practice Method for Saare Jahan Se Achha
            </h2>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {song.practiceMethod.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-amber-50/40 border border-amber-200/60">
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-600 text-white text-[11px] sm:text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 8. Common Mistakes & Fixes */}
        <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-5">
          <div className="flex items-center gap-2 sm:gap-2.5 border-b border-amber-100 pb-2.5 sm:pb-3">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
            <h2 className="text-lg sm:text-2xl font-bold text-amber-950">
              Common Mistakes to Avoid
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
            {song.commonMistakes.map((mistake, idx) => (
              <div key={idx} className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-rose-50/40 border border-rose-200/60 text-xs sm:text-sm text-slate-700 flex items-start gap-2 sm:gap-2.5">
                <span className="text-rose-600 font-bold text-base leading-none mt-0.5">•</span>
                <span>{mistake}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Notation Symbols & Reading Guide (Positioned above Recommended Practice Tools) */}
        <NotationLegendSection legend={song.legend} />

        {/* 9. Related Flute Tools & Learning Resources */}
        <section className="bg-gradient-to-br from-amber-50/80 to-sand-100/60 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200/70 shadow-2xs space-y-3 sm:space-y-4">
          <h2 className="text-base sm:text-xl font-bold text-amber-950">
            Recommended Practice Tools &amp; Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            {song.usefulTools.map((tool, idx) => (
              <Link
                key={idx}
                to={tool.url}
                onClick={(e) => handleLinkClick(e, tool.viewKey)}
                className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-amber-200/80 hover:border-amber-400 hover:shadow-sm transition text-xs sm:text-sm font-semibold text-amber-950 group"
              >
                <span>{tool.name}</span>
                <ChevronRight className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </section>

        {/* 10. About Author Section */}
        <AboutAuthorSection onViewChange={onViewChange} />

      </div>
    </div>
  );
};

export default SaareJahanSeAchhaNotationView;
