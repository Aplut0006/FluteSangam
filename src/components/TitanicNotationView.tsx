import React from 'react';
import { 
  Music, 
  Calendar, 
  CheckCircle2, 
  ChevronRight, 
  ChevronDown,
  AlertTriangle, 
  Lightbulb, 
  Layers, 
  Target, 
  FileText,
  Heart,
  Play
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppView } from '../types';
import AboutAuthorSection from './AboutAuthorSection';
import { RelatedSongsSection } from './RelatedSongsSection';
import { PUBLISHED_SONG_NOTATIONS } from '../data/songNotationsData';
import { NotationHeaderToolbar } from "./NotationHeaderToolbar";
import { NotationLegendSection } from "./NotationLegendSection";
import AlankarsPdfPromoCard from './AlankarsPdfPromoCard';

interface TitanicNotationViewProps {
  onViewChange?: (view: AppView) => void;
}

export const TitanicNotationView: React.FC<TitanicNotationViewProps> = ({ 
  onViewChange 
}) => {
  const song = PUBLISHED_SONG_NOTATIONS.find(s => s.slug === 'titanic-flute-notes') || PUBLISHED_SONG_NOTATIONS[2];

  const handleLinkClick = (e: React.MouseEvent, viewKey: string) => {
    if (e.ctrlKey || e.metaKey) return;
    if (onViewChange) {
      e.preventDefault();
      onViewChange(viewKey as AppView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const introPhrases = song.phrases.filter(p => p.phraseNumber <= 2);
  const versePhrases = song.phrases.filter(p => p.phraseNumber > 2);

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
                onViewChange('community');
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
          <span className="text-bamboo-950 font-bold truncate" aria-current="page">
            Titanic (My Heart Will Go On)
          </span>
        </nav>

        {/* 2. Hero Header */}
        <header className="bg-gradient-to-br from-amber-700 via-amber-800 to-bamboo-900 rounded-2xl sm:rounded-3xl p-4 sm:p-10 text-white shadow-xl relative overflow-hidden space-y-3 sm:space-y-4">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20" />

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-amber-500/30 backdrop-blur-md border border-amber-300/30 text-amber-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-300" />
              Iconic Movie Theme
            </span>
            <span className="px-2 py-0.5 sm:px-2.5 rounded-full bg-emerald-500/30 backdrop-blur-md border border-emerald-300/30 text-emerald-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
              Level: Beginner Friendly
            </span>
          </div>

          <h1 className="text-xl sm:text-4xl font-extrabold font-display tracking-tight text-white leading-tight">
            {song.h1}
          </h1>

          <p className="text-amber-100/90 text-xs sm:text-base max-w-2xl font-medium leading-relaxed">
            Learn the famous tin whistle and flute theme with lyric-aligned Sargam and Western notes, opening tune breakdowns, and beginner practice tips.
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] sm:text-xs text-amber-200/90 pt-2 border-t border-amber-600/50">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>Published: {song.publishedDate}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-300" />
              <span>Updated: {song.updatedDate}</span>
            </div>
          </div>
        </header>

        <AlankarsPdfPromoCard
          onViewChange={onViewChange}
          contextLabel="100 Alankars PDF"
          compact
        />

        {/* 3. Introduction */}
        <section aria-label="Introduction" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-3 sm:space-y-4">
          <p className="text-xs sm:text-base text-gray-700 leading-relaxed font-sans">
            {song.intro}
          </p>
        </section>

                {/* Quick Action Toolbar: Quick Song Info Dropdown, Notation Guide jump button & Request Song */}
        <NotationHeaderToolbar
          quickInfo={song.quickInfo}
          songTitle={song.title}
          movieName={song.movie}
          singerName={song.singer}
        />

        {/* 6. Opening Flute Instrumental Tune */}
        <section aria-label="Opening Instrumental Tune" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-amber-100 pb-2.5 sm:pb-3">
            <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950 flex items-center gap-1.5 sm:gap-2">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
              <span>Opening Flute Tune (Instrumental Intro)</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] sm:text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full">
                Iconic Whistle &amp; Flute Motif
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

          <div className="bg-amber-100/50 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-amber-300/60 text-xs sm:text-sm text-amber-950 leading-relaxed font-sans space-y-1.5 sm:space-y-2">
            <p className="font-semibold text-amber-900 text-xs sm:text-sm">
              🎵 Quick Summary of Opening Tune:
            </p>
            <div className="font-mono font-black text-xs sm:text-base text-bamboo-950 space-y-1">
              <div>Line 1: S R R G — | M G R S | R P —</div>
              <div>Line 2: G P D — — | P — — | R — —</div>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-6">
            {introPhrases.map((phrase) => (
              <div 
                key={phrase.phraseNumber}
                className="bg-amber-50/50 rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-amber-200/90 space-y-2.5 sm:space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-200/60 pb-1.5 sm:pb-2.5">
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md">
                    {phrase.lyric}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-amber-900 italic">
                    {phrase.guidance}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2.5">
                  {phrase.units.map((unit, uIdx) => (
                    <div 
                      key={uIdx} 
                      className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-3.5 border border-amber-200/80 text-center space-y-1 sm:space-y-1.5 shadow-2xs hover:border-amber-400 transition flex flex-col justify-center min-h-[64px] sm:min-h-[76px]"
                    >
                      <div className="text-[10px] sm:text-xs font-bold text-amber-900/90 bg-amber-50/90 py-0.5 sm:py-1 px-1.5 sm:px-2 rounded-md border border-amber-100 truncate">
                        {unit.lyric}
                      </div>
                      <div className="font-mono font-black text-sm sm:text-2xl text-bamboo-950 tracking-tight sm:tracking-wider break-words">
                        {unit.sargam}
                      </div>
                      <div className="font-mono text-[10px] sm:text-xs font-semibold text-slate-500">
                        Western: {unit.western}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs text-gray-600 bg-white/70 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-amber-200/60 font-mono">
                  <span className="text-gray-500 font-sans font-semibold shrink-0">Sargam line:</span>
                  <span className="font-extrabold text-xs sm:text-base text-amber-950 tracking-wider break-words">
                    {phrase.sargamNotes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Song Notation (Sargam Notes & Lyrics for Verse) */}
        <section aria-label="Song Notation and Lyrics" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-amber-100 pb-2.5 sm:pb-3">
            <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950 flex items-center gap-1.5 sm:gap-2">
              <Music className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
              <span>Song Notation (Sargam &amp; Lyrics)</span>
            </h2>
            <div className="flex items-center gap-2">
              <span className="text-[11px] sm:text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full">
                Verse Syllable-by-Note
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans">
            Sing along with the words while feeling the breath timing. Each lyric syllable is placed directly on top of its corresponding flute note:
          </p>

          <div className="space-y-3 sm:space-y-6">
            {versePhrases.map((phrase) => (
              <div 
                key={phrase.phraseNumber}
                className="bg-amber-50/50 rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-amber-200/90 space-y-2.5 sm:space-y-4"
              >
                {/* Phrase Header & Lyric Line */}
                <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-200/60 pb-1.5 sm:pb-2.5">
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-md">
                    Verse – Phrase {phrase.phraseNumber - 2}
                  </span>
                  <span className="text-xs sm:text-base font-bold text-bamboo-950 italic">
                    "{phrase.lyric}"
                  </span>
                </div>

                {/* Syllable-by-Note Visual Alignment Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 sm:gap-2.5">
                  {phrase.units.map((unit, uIdx) => (
                    <div 
                      key={uIdx} 
                      className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-3.5 border border-amber-200/80 text-center space-y-1 sm:space-y-2 shadow-2xs hover:border-amber-400 transition flex flex-col justify-center min-h-[56px] sm:min-h-[64px]"
                    >
                      <div className="text-[10px] sm:text-xs font-bold text-amber-900/90 bg-amber-50/90 py-0.5 sm:py-1 px-1.5 sm:px-2 rounded-md border border-amber-100 truncate">
                        {unit.lyric}
                      </div>
                      <div className="font-mono font-black text-sm sm:text-2xl text-bamboo-950 tracking-tight sm:tracking-wider break-words">
                        {unit.sargam}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Continuous Notation Sequence Bar */}
                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs text-gray-600 bg-white/70 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-amber-200/60 font-mono">
                  <span className="text-gray-500 font-sans font-semibold shrink-0">Sargam line:</span>
                  <span className="font-extrabold text-xs sm:text-base text-amber-950 tracking-wider break-words">
                    {phrase.sargamNotes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Related Songs Section */}
        <RelatedSongsSection currentSlug={song.slug} onViewChange={onViewChange} />

        {/* 8. Western Notes with Sa set to C */}
        <section id="western-notes" aria-label="Western Notes" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-amber-100 pb-2.5 sm:pb-3">
            <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950 flex items-center gap-1.5 sm:gap-2">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
              <span>Western Notes (Sa = C)</span>
            </h2>
            <span className="text-[11px] sm:text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full">
              Key of C Equivalent
            </span>
          </div>

          <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-sans">
            For Western concert flute, tin whistle, and keyboard learners playing with Sa mapped to C:
          </p>

          <div className="space-y-3 sm:space-y-6">
            {song.phrases.map((phrase) => (
              <div 
                key={phrase.phraseNumber}
                className="bg-slate-50 rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-slate-200 space-y-2.5 sm:space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-slate-200/80 pb-1.5 sm:pb-2.5">
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">
                    {phrase.phraseNumber <= 2 ? 'Intro Line ' + phrase.phraseNumber : 'Verse Line ' + (phrase.phraseNumber - 2)}
                  </span>
                  <span className="text-xs sm:text-base font-bold text-slate-900 italic">
                    "{phrase.lyric}"
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-1.5 sm:gap-2.5">
                  {phrase.units.map((unit, uIdx) => (
                    <div 
                      key={uIdx} 
                      className="bg-white rounded-lg sm:rounded-xl p-2 sm:p-3 border border-slate-200 text-center space-y-1 sm:space-y-1.5 shadow-2xs flex flex-col justify-center min-h-[56px] sm:min-h-[64px]"
                    >
                      <div className="text-[10px] sm:text-xs font-bold text-slate-600 bg-slate-100 py-0.5 sm:py-1 px-1 sm:px-1.5 rounded-md truncate">
                        {unit.lyric}
                      </div>
                      <div className="font-mono font-black text-sm sm:text-xl text-slate-900 tracking-tight sm:tracking-wider break-words">
                        {unit.western}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-xs text-slate-600 bg-white p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-slate-200 font-mono">
                  <span className="text-slate-500 font-sans font-semibold shrink-0">Western line:</span>
                  <span className="font-bold text-xs sm:text-sm text-slate-900 tracking-wider break-words">
                    {phrase.westernNotes}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Phrase-by-Phrase Playing Guidance */}
        <section aria-label="Phrase Guidance" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
            Phrase-by-Phrase Playing Guidance
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {song.phrases.map((item) => (
              <div 
                key={item.phraseNumber}
                className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-amber-50/40 border border-amber-200/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                    {item.phraseNumber <= 2 ? `Intro ${item.phraseNumber}` : `Verse ${item.phraseNumber - 2}`}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-bamboo-950 italic">
                    "{item.lyric}"
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 font-sans pt-1 leading-relaxed">
                  {item.guidance}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 10. Step-by-Step Practice Routine */}
        <section aria-label="Practice Routine" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex items-center gap-2 border-b border-amber-100 pb-2.5 sm:pb-3">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
            <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950">
              Step-by-Step Practice Routine
            </h2>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            {song.practiceMethod.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2.5 sm:gap-3 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-amber-50/40 border border-amber-200/60">
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-600 text-white text-[11px] sm:text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs sm:text-sm text-gray-700 font-sans leading-relaxed">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 11. Common Mistakes & Fixes */}
        <section aria-label="Common Mistakes" className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200 shadow-sm space-y-4 sm:space-y-6">
          <div className="flex items-center gap-2 border-b border-amber-100 pb-2.5 sm:pb-3">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
            <h2 className="text-lg sm:text-2xl font-bold font-display text-bamboo-950">
              Common Mistakes to Avoid
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            {song.commonMistakes.map((mistake, idx) => (
              <div key={idx} className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-rose-50/40 border border-rose-200/60 text-xs sm:text-sm text-gray-700 font-sans flex items-start gap-2 sm:gap-2.5">
                <span className="text-rose-600 font-bold text-base leading-none mt-0.5">•</span>
                <span>{mistake}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 12. Useful Practice Tools */}
                {/* Notation Symbols & Reading Guide (Positioned above Recommended Practice Tools) */}
        <NotationLegendSection legend={song.legend} />

<section aria-label="Useful Practice Tools" className="bg-gradient-to-br from-amber-50/80 to-sand-100/60 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-amber-200/70 shadow-2xs space-y-3 sm:space-y-4">
          <h2 className="text-base sm:text-xl font-bold font-display text-bamboo-950">
            Recommended Practice Tools &amp; Guides
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
            {song.usefulTools.map((tool, idx) => (
              <Link
                key={idx}
                to={tool.url}
                onClick={(e) => handleLinkClick(e, tool.viewKey)}
                className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-amber-200/80 hover:border-amber-400 hover:shadow-sm transition text-xs sm:text-sm font-semibold text-bamboo-950 group"
              >
                <span>{tool.name}</span>
                <ChevronRight className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </section>

        {/* 13. About Author */}
        <AboutAuthorSection onViewChange={onViewChange} />

      </div>
    </div>
  );
};

export default TitanicNotationView;
