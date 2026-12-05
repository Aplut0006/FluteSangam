import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Clock,
  Compass,
  Feather,
  Hand,
  HelpCircle,
  Layers,
  Music,
  Radio,
  Wind,
  Zap,
  AlertTriangle
} from 'lucide-react';
import { AppView } from '../types';
import AboutAuthorSection from './AboutAuthorSection';

interface MaToPaTransitionViewProps {
  onViewChange?: (view: AppView) => void;
}

interface AlankarDrill {
  id: number;
  title: string;
  pattern: string;
  focus: string;
}

const ALANKAR_DRILLS: AlankarDrill[] = [
  {
    id: 1,
    title: '1. Direct Ma–Pa Lock',
    pattern: 'Ma Pa | Ma Pa | Ma Pa',
    focus: 'Synchronizes dropping fingers into Pa without breath gaps or wobbling.'
  },
  {
    id: 2,
    title: '2. Ga Approach Drill',
    pattern: 'Ga Ma Pa | Ga Ma Pa | Ga Ma Pa',
    focus: 'Ideal for practicing bottom-three hole pre-closing from Ga through Ma into Pa.'
  },
  {
    id: 3,
    title: '3. Ascending & Descending Turn',
    pattern: 'Ga Ma Pa Ma | Ga Ma Pa Ma | Ga Ma Pa Ma',
    focus: 'Trains Avaroha release so you remember to lift bottom fingers right after Ma.'
  },
  {
    id: 4,
    title: '4. Cross-Pa Extension',
    pattern: 'Ga Ma Pa Dha Pa Ma | Ga Ma Pa Dha Pa Ma | Ga Ma Pa Dha Pa Ma',
    focus: 'Stabilizes pitch across the mid-flute break and into upper Dha.'
  },
  {
    id: 5,
    title: '5. Full Mid-Register Flow',
    pattern: 'Re Ga Ma Pa Dha Pa Ma Ga | Re Ga Ma Pa Dha Pa Ma Ga | Re Ga Ma Pa Dha Pa Ma Ga',
    focus: 'Connects Re through Dha smoothly at steady 60–80 BPM airflow.'
  }
];

const FAQ_ITEMS = [
  {
    q: 'Why is Ma to Pa difficult on Bansuri?',
    a: 'Moving from Ma to Pa requires closing almost every hole at once—moving from Shuddha Ma (half-hole) or Tivra Ma (all six holes open) directly to Pa (all six holes sealed). Without steady thumb-and-lip anchor points, fingers lift too high or miss a hole edge, causing air leaks, squeaks, or the flute rolling out of position.'
  },
  {
    q: 'How can I play Ma to Pa without a break?',
    a: 'Keep your airstream continuous across the note change rather than stopping your breath while moving your fingers. Hover your fingers closely over the holes, use the bottom-three-hole pre-close shortcut on Shuddha Ma (or keep the top hole open on fast Tivra Ma–Pa passages), and practice slowly so your fingers seal cleanly together.'
  },
  {
    q: 'How long should beginners practise Ma to Pa?',
    a: 'Spend 5 to 10 focused minutes every day on slow Ma–Pa drills at 60–80 BPM before moving to songs or fast taans. Within 1 to 2 weeks of consistent daily riyaz, finger synchronization and grip stability improve noticeably.'
  },
  {
    q: 'Which Alankar improves Ma to Pa transition?',
    a: 'Start with simple two-note oscillations (Ma Pa | Ma Pa | Ma Pa), then progress to Ga Ma Pa, Ga Ma Pa Ma, Ga Ma Pa Dha Pa Ma, and Re Ga Ma Pa Dha Pa Ma Ga. Practising all five patterns in sequence builds both ascending seal precision and clean descending release.'
  }
];

export default function MaToPaTransitionView({ onViewChange }: MaToPaTransitionViewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [gripImgError, setGripImgError] = useState(false);
  const [paOpenImgError, setPaOpenImgError] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pb-20 pt-4 px-3 sm:px-6">
      <article className="max-w-5xl mx-auto space-y-8 sm:space-y-12">
        {/* BREADCRUMB NAVIGATION */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-500">
          <Link
            to="/"
            onClick={(e) => {
              if (onViewChange) {
                e.preventDefault();
                onViewChange('home');
              }
            }}
            className="hover:text-amber-800 transition font-medium"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to="/learn"
            onClick={(e) => {
              if (onViewChange) {
                e.preventDefault();
                onViewChange('learn_dashboard');
              }
            }}
            className="inline-flex items-center gap-1 hover:text-amber-800 transition font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Learn Flute</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-amber-900 font-semibold truncate">Ma to Pa Transition on Flute</span>
        </nav>

        {/* HERO HEADER */}
        <header className="rounded-3xl bg-gradient-to-br from-bamboo-900 via-bamboo-950 to-stone-950 text-white shadow-xl border border-bamboo-800/60 p-6 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-medium">
            <span>Bansuri Finger Technique</span>
            <span aria-hidden="true">·</span>
            <span>Beginner Guide</span>
            <span aria-hidden="true">·</span>
            <span>60–80 BPM Riyaz Drills</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-[2.65rem] font-black font-display tracking-tight text-amber-50 leading-tight text-balance max-w-4xl">
            How to Improve Ma to Pa Transition on Flute – Beginner Tips &amp; Exercises
          </h1>

          <div className="space-y-3 max-w-3xl text-stone-200 text-sm sm:text-base leading-relaxed">
            <h2 className="text-base sm:text-lg font-bold text-amber-200 font-display">
              How to Master the Ma–Pa Transition on the Bansuri (Beginner&apos;s Complete Guide)
            </h2>
            <p>
              One of the biggest hurdles every beginner bansuri player faces is moving smoothly from{' '}
              <strong className="text-white">Ma</strong> to <strong className="text-white">Pa</strong>. Whether you are
              playing Shuddha Ma or Tivra Ma (all six holes open), transitioning to Pa requires dropping multiple fingers
              at the exact same time to seal all six holes—often causing the flute to wobble, the breath to break, or
              an unwanted squeak.
            </p>
            <p>
              By combining proven grip adjustments, finger-positioning shortcuts, and targeted alankars, you can
              eliminate this gap and make your Ma–Pa transitions effortless.
            </p>
          </div>

          {/* Quick Section Jump Controls */}
          <div className="pt-2 flex flex-wrap gap-2">
            {[
              { id: 'grip-and-hover', label: '1. Grip & Hover Height' },
              { id: 'finger-shortcuts', label: '2. Finger Shortcuts' },
              { id: 'continuous-airflow', label: '3. Continuous Airflow' },
              { id: 'daily-alankars', label: '4. Practice Alankars' },
              { id: 'ma-pa-faq', label: 'FAQs' }
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-amber-500 hover:text-bamboo-950 border border-white/15 text-xs font-semibold text-amber-100 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* SECTION 1: FIX YOUR GRIP & FINGER HOVER HEIGHT */}
        <section
          id="grip-and-hover"
          className="bg-white rounded-3xl p-6 sm:p-9 border border-stone-200 shadow-xs space-y-6"
        >
          <div className="space-y-2 border-b border-stone-100 pb-4">
            <div className="text-xs font-semibold text-amber-800">Step 1 · Balance &amp; Hand Ergonomics</div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-bamboo-950 flex items-center gap-2.5">
              <Hand className="w-6 h-6 text-amber-700 shrink-0" />
              <span>1. Fix Your Grip &amp; Finger Hover Height</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              When playing Shuddha Ma or Tivra Ma, your hold on the flute naturally weakens. If your fingers lift too
              high, closing the holes cleanly for Pa becomes a race against time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Image Card */}
            <figure className="lg:col-span-6 rounded-2xl overflow-hidden border border-stone-200 bg-stone-50 flex flex-col justify-between">
              {!gripImgError ? (
                <div className="bg-white p-3 flex items-center justify-center flex-1">
                  <img
                    src="/hold_and_grip.jpeg"
                    alt="Correct Bansuri hold and finger grip anchor points for smooth Ma to Pa transition"
                    referrerPolicy="no-referrer"
                    onError={() => setGripImgError(true)}
                    className="w-full h-auto max-h-[340px] object-contain rounded-xl"
                  />
                </div>
              ) : (
                <div className="p-8 bg-amber-50/70 flex flex-col items-center justify-center text-center flex-1 min-h-[240px]">
                  <Hand className="w-10 h-10 text-amber-700 mb-2" />
                  <p className="text-sm font-semibold text-bamboo-900">Bansuri Anchor Grip &amp; Finger Hover</p>
                </div>
              )}
              <figcaption className="text-xs text-stone-600 px-4 py-3 bg-stone-100/80 border-t border-stone-200 leading-relaxed">
                Keep your thumb and balance fingers steady against the bamboo so lifting for Ma never destabilizes your flute.
              </figcaption>
            </figure>

            {/* 3 Core Rules */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
                <h3 className="font-bold text-bamboo-950 text-sm sm:text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Lock in your anchor points</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  Press the flute gently inward toward your lower lip, using your upper hand&apos;s thumb and index finger
                  along with your lower hand&apos;s thumb and ring finger as steady balance points.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-1.5">
                <h3 className="font-bold text-bamboo-950 text-sm sm:text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Keep fingers hovering close</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  Never pull your fingers far away from the bamboo. Keep them aligned directly above their holes so they
                  only need a tiny downward tap to seal.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                <h3 className="font-bold text-amber-950 text-sm sm:text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Avoid accidental half-covering</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  When playing Tivra Ma (all open), ensure your hovering fingers do not graze the edges of the holes, or
                  the note will sound flat (<em>besura</em>).
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: TWO SMART FINGER SHORTCUTS */}
        <section
          id="finger-shortcuts"
          className="bg-white rounded-3xl p-6 sm:p-9 border border-stone-200 shadow-xs space-y-8"
        >
          <div className="space-y-2 border-b border-stone-100 pb-4">
            <div className="text-xs font-semibold text-amber-800">Step 2 · Practical Finger Economy</div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-bamboo-950 flex items-center gap-2.5">
              <Zap className="w-6 h-6 text-amber-700 shrink-0" />
              <span>2. Two Smart Finger Shortcuts for Smooth Transitions</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              Depending on whether you are playing Shuddha Ma or Tivra Ma, use these two techniques to cut down finger
              movement:
            </p>
          </div>

          {/* Technique A */}
          <div className="rounded-2xl border border-bamboo-200 bg-bamboo-50/35 p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-emerald-800">
                Technique A · Best for Shuddha Ma to Pa
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
                Pre-Close the Bottom Three Holes
              </h3>
              <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                While playing Ga or Shuddha Ma (first hole 10% open, second and third holes open), rest your lower
                hand&apos;s three fingers firmly over the bottom three holes in advance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border-4 border-stone-950 bg-black shadow-md max-w-lg mx-auto">
                  <div className="bg-stone-950 text-amber-100 px-4 py-2 text-center text-xs sm:text-sm font-bold">
                    Pre-Close Bottom Holes for Smooth Pa Transition
                  </div>
                  <video
                    src="/pre_close_holes_for_pa.mp4"
                    controls
                    controlsList="nodownload"
                    preload="metadata"
                    playsInline
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-auto max-h-[340px]"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 space-y-1.5">
                  <h4 className="font-bold text-bamboo-950 text-sm sm:text-base">Why it works</h4>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    Because the upper holes are open, closing the bottom three holes has zero effect on the pitch of Ga
                    or Ma. When it is time to play Pa, you only have to drop your top fingers instead of all six at
                    once.
                  </p>
                </div>

                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                  <h4 className="font-bold text-amber-950 text-sm sm:text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Important rule while descending (Avaroha)</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    When coming down from <strong>Pa → Ma → Ga</strong>, consciously remember to lift those bottom
                    three fingers right after Ma. Leaving them closed on Ga or Re will produce the wrong notes.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Technique B */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-800">
                Technique B · Best for Fast Tivra Ma–Pa Runs
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
                Leave the Top Hole Open on Pa
              </h3>
              <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                During fast passages between Tivra Ma and Pa, you can play Pa while keeping the first (top) hole open
                (closing holes 2 through 6).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <figure className="lg:col-span-6 rounded-2xl overflow-hidden border border-stone-200 bg-white">
                {!paOpenImgError ? (
                  <div className="p-3 flex items-center justify-center bg-white">
                    <img
                      src="/pa_all_hole_open.jpeg"
                      alt="Playing Pa on Bansuri with the top hole open during fast Tivra Ma to Pa passages"
                      referrerPolicy="no-referrer"
                      onError={() => setPaOpenImgError(true)}
                      className="w-full h-auto max-h-[320px] object-contain rounded-xl"
                    />
                  </div>
                ) : (
                  <div className="p-8 bg-amber-50/70 flex flex-col items-center justify-center text-center min-h-[220px]">
                    <CircleDot className="w-10 h-10 text-amber-700 mb-2" />
                    <p className="text-sm font-semibold text-bamboo-900">Top Hole Open Pa Fingering</p>
                  </div>
                )}
                <figcaption className="text-xs text-stone-600 px-4 py-3 bg-stone-100/80 border-t border-stone-200">
                  Closing holes 2 through 6 while leaving the first hole open produces a clean Pa in rapid Tivra Ma–Pa passages.
                </figcaption>
              </figure>

              <div className="lg:col-span-6 space-y-4">
                <div className="p-5 rounded-2xl bg-white border border-stone-200 space-y-2">
                  <h4 className="font-bold text-bamboo-950 text-sm sm:text-base">Why it works</h4>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    Keeping the top hole open reduces finger motion and keeps the tone bright and consistent during rapid
                    back-and-forth transitions.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-stone-200 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-xs sm:text-sm text-stone-700">
                    Need to check exact hole positions for Shuddha vs Tivra Ma?
                  </div>
                  <Link
                    to="/learn/fingering-chart"
                    onClick={(e) => {
                      if (onViewChange) {
                        e.preventDefault();
                        onViewChange('learn_fingering_chart');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition whitespace-nowrap shrink-0"
                  >
                    <CircleDot className="w-3.5 h-3.5" />
                    <span>Open Fingering Chart</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: MAINTAIN CONTINUOUS AIRFLOW */}
        <section
          id="continuous-airflow"
          className="bg-white rounded-3xl p-6 sm:p-9 border border-stone-200 shadow-xs space-y-5"
        >
          <div className="space-y-2 border-b border-stone-100 pb-4">
            <div className="text-xs font-semibold text-amber-800">Step 3 · Breath Discipline</div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-bamboo-950 flex items-center gap-2.5">
              <Wind className="w-6 h-6 text-emerald-700 shrink-0" />
              <span>3. Maintain Continuous Airflow</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              Beginners often subconsciously stop blowing for a split second while repositioning their fingers between Ma
              and Pa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
              <h3 className="font-bold text-bamboo-950 text-sm sm:text-base flex items-center gap-2">
                <Wind className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Steady, Unbroken Airstream</span>
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                Keep your airstream steady and unbroken across the note change—let your fingers do the work of separating
                the notes rather than your breath.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
              <h3 className="font-bold text-bamboo-950 text-sm sm:text-base flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Slow Tempo Builds Muscle Memory</span>
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                Always practice at a slow tempo first so your muscle memory locks in the exact timing of when fingers
                drop and lift.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 4: DAILY PRACTICE ALANKARS FOR MA-PA CONTROL */}
        <section
          id="daily-alankars"
          className="bg-white rounded-3xl p-6 sm:p-9 border border-stone-200 shadow-xs space-y-6"
        >
          <div className="space-y-2 border-b border-stone-100 pb-4">
            <div className="text-xs font-semibold text-amber-800">Step 4 · Guided Riyaz Routine</div>
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-bamboo-950 flex items-center gap-2.5">
              <Feather className="w-6 h-6 text-amber-700 shrink-0" />
              <span>4. Daily Practice Alankars for Ma–Pa Control</span>
            </h2>
            <p className="text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
              Practice these patterns slowly with a metronome (around 60–80 BPM), focusing on clean, zero-gap
              transitions:
            </p>
          </div>

          {/* Video + Audio Controls Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border-4 border-stone-950 bg-black shadow-md max-w-lg mx-auto">
                <div className="bg-stone-950 text-amber-100 px-4 py-2 text-center text-xs sm:text-sm font-bold">
                  Tivra Ma to Pa Transition Practice
                </div>
                <video
                  src="/tivra_ma_pa_practice.mp4"
                  controls
                  controlsList="nodownload"
                  preload="metadata"
                  playsInline
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-auto max-h-[340px]"
                />
              </div>
            </div>

            {/* Practice Tools & Riyaz Tips Card */}
            <div className="lg:col-span-6 p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-4">
              <div className="space-y-1">
                <h3 className="font-bold text-bamboo-950 text-base flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Daily Riyaz Checklist (60–80 BPM)</span>
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Practice each exercise with a metronome starting at 60 BPM. Only increase toward 80 BPM once every Ma–Pa
                  transition sounds clean, resonant, and completely gap-free.
                </p>
              </div>

              <ul className="space-y-2 text-xs sm:text-sm text-stone-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Practise first with Shuddha Ma using bottom-three hole pre-closing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>Repeat the set with Tivra Ma, keeping fingers hovering close above the holes.</span>
                </li>
              </ul>

              <div className="pt-2 border-t border-stone-200 flex flex-wrap gap-2">
                <Link
                  to="/tools/metronome"
                  onClick={(e) => {
                    if (onViewChange) {
                      e.preventDefault();
                      onViewChange('metronome');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition whitespace-nowrap shrink-0"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Open Full Metronome</span>
                </Link>
                <Link
                  to="/tools/tanpura"
                  onClick={(e) => {
                    if (onViewChange) {
                      e.preventDefault();
                      onViewChange('tanpura');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-stone-200 text-xs font-bold text-bamboo-900 transition whitespace-nowrap shrink-0"
                >
                  <Radio className="w-3.5 h-3.5 text-amber-700" />
                  <span>Practice with Tanpura</span>
                </Link>
              </div>
            </div>
          </div>

          {/* 5 Daily Practice Alankars */}
          <div className="space-y-3 pt-2">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg sm:text-xl font-bold font-display text-bamboo-950">
                  Practice below Alankars daily (60 BPM to 80 BPM):
                </h3>
                <span className="text-xs font-medium text-stone-500 tabular-nums">
                  5 Exercises · 60–80 BPM
                </span>
              </div>
              <p className="text-sm font-medium text-amber-900">
                Practice these Alankars with both Suddha and Tivra Ma
              </p>
            </div>

            <div className="space-y-3">
              {ALANKAR_DRILLS.map((drill) => (
                <div
                  key={drill.id}
                  className="rounded-2xl border p-4 sm:p-5 bg-stone-50/70 border-stone-200 hover:border-amber-300 transition"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-amber-900">{drill.title}</div>
                    <div className="font-mono text-sm sm:text-base font-bold text-bamboo-950 break-words">
                      {drill.pattern}
                    </div>
                    <p className="text-xs text-stone-600">{drill.focus}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: SHORT FAQ SECTION */}
        <section
          id="ma-pa-faq"
          className="bg-white rounded-3xl p-6 sm:p-9 border border-stone-200 shadow-xs space-y-5"
        >
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
                Frequently Asked Questions (Ma to Pa Transition)
              </h2>
              <p className="text-xs text-stone-500">
                Quick answers to common beginner questions when practicing Ma and Pa
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-stone-200 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-bamboo-950 bg-stone-50 hover:bg-stone-100 flex items-center justify-between gap-3 transition cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-amber-700 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-400 shrink-0" />
                    )}
                  </button>
                  <div
                    className={`${
                      isOpen ? 'block' : 'hidden'
                    } p-4 bg-white text-xs sm:text-sm text-stone-700 leading-relaxed border-t border-stone-100`}
                  >
                    {faq.a}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* RELATED GUIDES & TOOLS */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-bamboo-100 text-bamboo-800 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
                Continue Your Bansuri Practice
              </h2>
              <p className="text-xs text-stone-500">
                Build finger agility, posture stability, and pitch accuracy with these related modules
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                view: 'learn_fingering_chart' as AppView,
                path: '/learn/fingering-chart',
                title: 'Interactive Fingering Chart',
                desc: 'Verify Shuddha Ma, Tivra Ma, and Pa finger positions with live audio.',
                icon: CircleDot
              },
              {
                view: 'learn_alankaras' as AppView,
                path: '/learn/alankaras',
                title: '60 Bansuri Alankars',
                desc: 'Full Beginner to Advanced sargam paltas to sharpen finger synchronization.',
                icon: Feather
              },
              {
                view: 'learn_basics' as AppView,
                path: '/learn/basics',
                title: 'Grip, Posture & Embouchure',
                desc: 'Lock in balanced hand posture and focused airflow from day one.',
                icon: BookOpen
              },
              {
                view: 'learn_common_mistakes' as AppView,
                path: '/learn/common-flute-mistakes',
                title: '15 Common Flute Mistakes',
                desc: 'Fix leaky finger pads, tense wrists, and mid-phrase breath breaks.',
                icon: AlertTriangle
              },
              {
                view: 'learn_scales_octaves' as AppView,
                path: '/learn/flute-scales-octaves',
                title: 'Flute Scales & Octaves',
                desc: 'Master smooth blowing pressure across Mandra, Madhya, and Taar octaves.',
                icon: Layers
              },
              {
                view: 'learn_tuner' as AppView,
                path: '/tuner',
                title: 'Online Flute Tuner (440Hz)',
                desc: 'Check if your Tivra Ma or Pa is drifting sharp or flat while practising.',
                icon: Music
              }
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.view}
                  to={card.path}
                  onClick={(e) => {
                    if (onViewChange) {
                      e.preventDefault();
                      onViewChange(card.view);
                    }
                  }}
                  className="p-4 rounded-2xl border border-stone-200 hover:border-amber-400 hover:shadow-md transition text-left bg-white group flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-bamboo-950 group-hover:text-amber-800 transition flex items-center gap-1">
                      <span>{card.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition" />
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-amber-700">
                    <span>Open guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <AboutAuthorSection />
      </article>
    </div>
  );
}
