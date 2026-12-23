import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Wind, Music, BookOpen, Clock, ArrowRight, Play, CheckCircle2, 
  Sliders, Radio, Award, Compass, MessageSquare, Plus, FileText, User, Users,
  Lightbulb, ShieldCheck, Calendar, Heart, HelpCircle, Search, Flame, ChevronRight,
  Volume2, Target, Mic, Layers, Activity, X
} from 'lucide-react';
import { AppView, UserProfile } from '../types';
import { VIEW_URLS } from '../routes';

interface HomepageOverviewProps {
  onViewChange: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenCreatePost: () => void;
  currentUser: UserProfile | null;
}

export default function HomepageOverview({ 
  onViewChange, 
  onOpenAuth, 
  onOpenCreatePost, 
  currentUser 
}: HomepageOverviewProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'learn' | 'ragas' | 'practice' | 'articles'>('all');
  const [showMaintenanceNotice, setShowMaintenanceNotice] = useState(true);

  React.useEffect(() => {
    const maintenanceEndMs = new Date('2026-12-24T13:30:00+05:30').getTime();
    if (Date.now() >= maintenanceEndMs) {
      setShowMaintenanceNotice(false);
    }
  }, []);

  // Featured Raagas Data (Popular Ragas)
  const featuredRaagas = [
    { 
      name: 'Raag Yaman', 
      thaat: 'Kalyan', 
      jati: 'Sampurna - Sampurna', 
      time: '1st quarter of night (6 PM – 9 PM)', 
      view: 'raga_yaman' as AppView, 
      difficulty: 'Beginner', 
      badge: 'Essential Classical',
      notes: '\'N R G M\' P D N S\'',
      avaroh: 'S\' N D P M\' G R S',
      mood: 'Tranquil & Romantic',
      color: 'from-amber-500/10 to-orange-500/10'
    },
    { 
      name: 'Raag Bhoopali', 
      thaat: 'Kalyan', 
      jati: 'Audav - Audav', 
      time: '1st quarter of night (6 PM – 9 PM)', 
      view: 'raga_bhoopali' as AppView, 
      difficulty: 'Beginner', 
      badge: 'Popular Starter',
      notes: 'S R G P D S\'',
      avaroh: 'S\' D P G R S',
      mood: 'Peaceful & Devotional',
      color: 'from-amber-500/10 to-bamboo-500/10'
    },
    { 
      name: 'Raag Durga', 
      thaat: 'Bilaval', 
      jati: 'Audav - Audav', 
      time: '2nd quarter of night (9 PM – 12 AM)', 
      view: 'raga_durga' as AppView, 
      difficulty: 'Beginner', 
      badge: 'Energetic Pentatonic',
      notes: 'S R M P D S\'',
      avaroh: 'S\' D P M R S',
      mood: 'Bold & Heroic',
      color: 'from-amber-500/10 to-emerald-500/10'
    },
    { 
      name: 'Raag Khamaj', 
      thaat: 'Khamaj', 
      jati: 'Shadav - Sampurna', 
      time: '2nd quarter of night (9 PM – 12 AM)', 
      view: 'raga_khamaj' as AppView, 
      difficulty: 'Intermediate', 
      badge: 'Romantic Classic',
      notes: 'S G M P D N S\'',
      avaroh: 'S\' n D P M G R S',
      mood: 'Expressive & Sensual',
      color: 'from-amber-500/10 to-rose-500/10'
    },
  ];

  // Featured Song Notations
  const featuredSongNotations = [
    {
      title: 'Happy Birthday',
      subtitle: 'Traditional Celebration Melody',
      category: 'Celebration',
      difficulty: 'Beginner',
      badge: 'Celebration Classic',
      suggestedFlute: 'C Medium / Any Key',
      startingSwar: 'Lower Pa (.P)',
      view: 'notation_happy_birthday' as AppView,
      openingSargam: '.P .P | .D .P | S — .N —',
      openingWestern: 'G(low) G(low) | A(low) G(low) | C — B(low) —',
      tips: 'Gentle warm breath on lower octave notes with crisp rhythm'
    },
    {
      title: 'Jingle Bells',
      subtitle: 'Holiday & Celebration Melody',
      category: 'Holiday',
      difficulty: 'Beginner',
      badge: 'Holiday Favorite',
      suggestedFlute: 'C Medium / Any Key',
      startingSwar: 'Ga (G)',
      view: 'notation_jingle_bells' as AppView,
      openingSargam: 'G G G — | G G G — | G P | S R G —',
      openingWestern: 'E E E — | E E E — | E G | C D E —',
      tips: 'Crisp repeated Ga (E) notes and smooth jump to Pa (G)'
    },
    {
      title: 'Titanic Theme (My Heart Will Go On)',
      subtitle: 'Celine Dion / James Horner',
      category: 'Global',
      difficulty: 'Intermediate',
      badge: 'Global Melody',
      suggestedFlute: 'C / G / A Bass',
      startingSwar: 'Sa (S)',
      view: 'notation_titanic' as AppView,
      openingSargam: 'S S S S | .N S — | S .N S R',
      openingWestern: 'C C C C | B C — | C B C D',
      tips: 'Airy cinematic tone with sustained notes and gentle vibrato'
    },
    {
      title: 'Radha Krishna Flute Tune',
      subtitle: 'Star Bharat Serial Melody',
      category: 'Devotional',
      difficulty: 'Intermediate',
      badge: 'Iconic Bansuri',
      suggestedFlute: 'E / F / C Medium',
      startingSwar: 'Pa (P)',
      view: 'notation_radha_krishna' as AppView,
      openingSargam: 'P D S\' — | N D P — | M P G —',
      openingWestern: 'G A C\' — | B A G — | F G E —',
      tips: 'Indian classical ornamentation with smooth meend and kan-swaras'
    }
  ];

  // Latest Articles & Guides Data
  const latestArticles = [
    {
      title: 'Flute Basics: Embouchure, Hand Grip & Clean Sound Production',
      excerpt: 'A foundational beginner guide covering lip placement, relaxed finger grip, blowing angle, and producing your first clean musical notes.',
      readTime: '8 min read',
      date: 'October 18, 2026',
      category: 'Beginner Basics',
      targetView: 'learn_basics' as AppView,
      highlights: ['Embouchure angle', 'Hand grip technique', 'Clean sound production']
    },
    {
      title: 'Choosing Your First Bansuri: C-Middle vs G-Natural Base',
      excerpt: 'Comprehensive comparison guide on hole spacing, embouchure size, blowing resistance, and key pitch recommendations for beginners.',
      readTime: '6 min read',
      date: 'October 11, 2026',
      category: 'Buying Guide',
      targetView: 'learn_choose_flute' as AppView,
      highlights: ['Finger stretch check', 'Bansuri scale choice', 'Blowing hole size']
    },
    {
      title: 'Frequently Asked Questions: Bansuri Learning, Care & Practice FAQ',
      excerpt: 'Explore comprehensive answers to 100+ common questions on flute selection, daily practice pacing, child learners, tuning, and maintenance.',
      readTime: '7 min read',
      date: 'September 17, 2026',
      category: 'Knowledge Base',
      targetView: 'flute_faq' as AppView,
      highlights: ['Bansuri Q&A', 'Practice routines', 'Care & maintenance']
    },
    {
      title: 'Online Flute Tuner: Real-Time Microphone Pitch Detection',
      excerpt: 'Tune your flute accurately with live microphone frequency detection, real-time cents display, and precise note calibration.',
      readTime: 'Interactive Tool',
      date: 'August 2, 2026',
      category: 'Practice Tool',
      targetView: 'learn_tuner' as AppView,
      highlights: ['A=440Hz standard', 'Frequency detection', 'Pitch cent control']
    },
  ];

  // Learning Modules Data
  const learningModules = [
    {
      id: '01',
      title: 'Introduction to Bansuri',
      description: 'Discover history, bamboo selection, scale pitch basics, and posture essentials.',
      view: 'learn_intro' as AppView,
      icon: Wind,
      badge: 'Module 1',
      highlights: ['Bamboo Selection', 'Holding Posture', 'Pitch Scales']
    },
    {
      id: '02',
      title: 'Blowing & Sound Production',
      description: 'Master embouchure angle, blowing pressure, clear swara production & long note holding.',
      view: 'learn_basics' as AppView,
      icon: Volume2,
      badge: 'Module 2',
      highlights: ['Embouchure Angle', 'Long Note Holding', 'Tone Clarity']
    },
    {
      id: '03',
      title: 'Interactive Fingering Chart',
      description: 'Visual hole coverage diagrams for Shuddha & Komal swaras across 3 octaves with audio notes.',
      view: 'learn_fingering_chart' as AppView,
      icon: Activity,
      badge: 'Interactive',
      highlights: ['3 Octaves Covered', 'Komal & Teevra', 'Audio Previews']
    },
    {
      id: '04',
      title: 'How to Choose a Flute',
      description: 'Determine the right scale (C-Middle, A-Base, G-Base) for hand size and music style.',
      view: 'learn_choose_flute' as AppView,
      icon: Target,
      badge: 'Buying Guide',
      highlights: ['Hand Ergonomics', 'Scale Selection', 'Base vs Middle']
    },
  ];

  // Interactive Tools Data
  const interactiveTools = [
    {
      title: 'Online Tanpura Drone',
      description: 'Continuous authentic acoustic Tanpura drone in any scale (C to B) with real-time Jawari harmonics for Swar Sadhana.',
      view: 'tanpura' as AppView,
      icon: Radio,
      badge: 'Swara Drone',
      features: ['All 12 Roots (C to B)', 'Pa / Ma / Ni / Sa Modes', 'Endless Continuous Loop'],
      gradient: 'from-amber-500/20 via-bamboo-500/10 to-transparent',
      borderColor: 'border-amber-300'
    },
    {
      title: 'Online Flute Metronome',
      description: 'Precision rhythm and Taal click engine (30–240 BPM) with Barabar, Dugun, Tigun, and Chaugun subdivisions.',
      view: 'metronome' as AppView,
      icon: Clock,
      badge: 'Laya & Taal',
      features: ['30–240 BPM & Tap Tempo', 'Teental / Keherwa / Dadra', '1x, 2x, 3x, 4x Subdivisions'],
      gradient: 'from-amber-500/15 via-bamboo-500/5 to-transparent',
      borderColor: 'border-amber-200'
    },
    {
      title: 'Interactive Alankar Generator',
      description: 'Generate customized sargam exercises for any scale with audio playback and speed controls.',
      view: 'alankar_generator' as AppView,
      icon: Music,
      badge: 'Practice Engine',
      features: ['Audio Playback', 'BPM Speed Slider', 'Custom Pattern Builder'],
      gradient: 'from-amber-500/15 via-amber-400/5 to-transparent',
      borderColor: 'border-amber-200'
    },
    {
      title: 'Online Flute Tuner',
      description: 'Tune your flute accurately using microphone frequency detection and real-time cents display.',
      view: 'learn_tuner' as AppView,
      icon: Radio,
      badge: 'Live Audio',
      features: ['Mic Pitch Detect', 'Frequency & Cents', 'Precision Cent Indicator'],
      gradient: 'from-amber-500/15 via-bamboo-500/5 to-transparent',
      borderColor: 'border-amber-200'
    },
    {
      title: '30-Min Daily Practice Routine',
      description: 'Structured sadhana breakdown: 10m Swar Sadhana, 10m Alankars, 10m Raga Chalan practice.',
      view: 'learn_daily_practice' as AppView,
      icon: Clock,
      badge: 'Daily Sadhana',
      features: ['10m Long Notes', '10m Speed Drills', '10m Raga Chalan'],
      gradient: 'from-amber-500/15 via-amber-400/5 to-transparent',
      borderColor: 'border-amber-200'
    },
    {
      title: 'Song Sargams & Notations',
      description: 'Explore FluteSangam notations for global, Bollywood, devotional, patriotic, and classical songs.',
      view: 'notation_requests' as AppView,
      icon: FileText,
      badge: 'Song Notations',
      features: ['Bollywood & Devotional', 'Accurate Sargam Notes', 'Scale & Octave Guides'],
      gradient: 'from-amber-500/15 via-bamboo-500/5 to-transparent',
      borderColor: 'border-amber-200'
    },
    {
      title: 'Flute FAQ Knowledge Base',
      description: 'Find instant answers to common questions on bamboo flute selection, blowing, tuning, raagas, and care.',
      view: 'flute_faq' as AppView,
      icon: HelpCircle,
      badge: '100+ Q&A Guides',
      features: ['Search Any Topic', 'Categories & Tips', 'Shareable Links'],
      gradient: 'from-amber-500/15 via-amber-400/5 to-transparent',
      borderColor: 'border-amber-200'
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-14" itemScope itemType="https://schema.org/EducationalOrganization">
      {showMaintenanceNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950 shadow-xs"
        >
          <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p className="flex-1 text-xs sm:text-sm leading-relaxed">
            <strong className="font-bold">Maintenance Notice:</strong> Login, signup, and community features are temporarily unavailable for scheduled maintenance and will be back by <strong>1:30 PM IST (Dec 24)</strong>. All flute tools, ragas, song notations, guides, and PDF purchases continue to work normally.
          </p>
          <button
            type="button"
            onClick={() => setShowMaintenanceNotice(false)}
            aria-label="Dismiss maintenance notice"
            className="p-1 rounded-lg text-amber-700 hover:bg-amber-200/60 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SECTION 1: Welcome Purpose Banner */}
      <section className="rounded-3xl p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-bamboo-950 via-bamboo-900 to-amber-950 text-white relative overflow-hidden shadow-md border border-amber-900/60">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-bamboo-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-amber-400/20 text-amber-200 border border-amber-400/30 text-[11px] sm:text-xs font-bold px-3.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
                <Wind className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Your Flute Journey Starts Here</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white leading-tight" itemProp="name">
                Learn Flute, Connect with Flutists Worldwide
              </h1>

              <p className="text-xs sm:text-base text-amber-100/90 leading-relaxed font-sans max-w-2xl" itemProp="description">
                <strong>FluteSangam</strong> is an open platform for learning flute, exploring classical ragas, practicing sargam notations, using practice tools, and connecting with flutists worldwide. Explore practical guides, practice resources, and a growing collection of flute-related content for learners at different stages.
              </p>
            </div>

            {/* Quick Action Box */}
            <div className="bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20 shadow-lg space-y-3 shrink-0 lg:w-72 text-center lg:text-left">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-300 block">Start Learning Now</span>
                <p className="text-xs text-white font-semibold">Join a growing community of flute lovers</p>
              </div>

              <div className="space-y-2">
                <a
                  href={VIEW_URLS['learn_dashboard'] || '/learn'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange('learn_dashboard');
                  }}
                  className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-bamboo-950 font-black text-xs rounded-xl transition shadow-md flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer text-center"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Explore Learning Hub</span>
                </a>
                <a
                  href={VIEW_URLS['community'] || '/community'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange('community');
                  }}
                  className="w-full py-2 px-4 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl border border-white/20 transition flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
                  <span>Explore Community Feed</span>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Nav Pills Bar */}
          <div className="pt-4 border-t border-amber-800/60">
            <div className="bg-black/25 backdrop-blur-sm border border-white/10 rounded-2xl p-3 sm:p-3.5 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span className="text-[11px] sm:text-xs font-bold text-amber-300 uppercase tracking-widest font-display whitespace-nowrap">Quick Navigation:</span>
              </div>
              
              <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar w-full sm:w-auto flex-nowrap sm:flex-wrap">
                <a 
                  href="#learn-flute-section" 
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 active:bg-white/25 text-amber-50 rounded-xl text-xs font-semibold border border-white/15 transition flex items-center justify-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
                  <span>Learn Flute</span>
                </a>

                <a 
                  href="#explore-raagas-section" 
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 active:bg-white/25 text-amber-50 rounded-xl text-xs font-semibold border border-white/15 transition flex items-center justify-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <Music className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
                  <span>Explore Raagas</span>
                </a>

                <a 
                  href="#flute-notations-section" 
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 active:bg-white/25 text-amber-50 rounded-xl text-xs font-semibold border border-white/15 transition flex items-center justify-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
                  <span>Flute Notations</span>
                </a>

                <a 
                  href="#daily-practice-section" 
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 active:bg-white/25 text-amber-50 rounded-xl text-xs font-semibold border border-white/15 transition flex items-center justify-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <Sliders className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
                  <span>Daily Practice</span>
                </a>

                <a 
                  href="#latest-articles-section" 
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 active:bg-white/25 text-amber-50 rounded-xl text-xs font-semibold border border-white/15 transition flex items-center justify-center gap-2 group whitespace-nowrap shrink-0"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-300 transition-transform group-hover:scale-110 shrink-0" />
                  <span>Flute Articles</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* SECTION: Why Learn the Flute & Connecting with Community */}
      <section className="space-y-6 bg-linear-to-br from-amber-50/70 via-white to-bamboo-50/50 p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs">
        <div className="max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-200/90 shadow-2xs">
            The Art &amp; Science of Flute Playing
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-bamboo-950 tracking-tight">
            Why Learn the Flute/Bansuri?
          </h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            The flute—particularly the Indian bamboo Bansuri—is one of humanity's oldest and most evocative acoustic instruments. The music produced is an intimate sonic projection of your own breath (<span className="italic font-semibold text-amber-900">Prana</span>), making learning the flute both a fulfilling musical pursuit and a transformative mindfulness practice.
          </p>
        </div>

        {/* 4 Core Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/95 p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-2xs hover:border-amber-300 transition-colors space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Wind className="w-5 h-5 text-amber-700" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Breath &amp; Yogic Health</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Playing flute acts as active <span className="font-semibold text-amber-900">Pranayama</span>, expanding lung capacity, training steady diaphragmatic breathing, and inducing profound nervous system relaxation.
            </p>
          </div>

          <div className="bg-white/95 p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-2xs hover:border-amber-300 transition-colors space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-bamboo-100 text-bamboo-800 flex items-center justify-center font-bold">
              <Target className="w-5 h-5 text-bamboo-700" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Pitch &amp; Ear Mastery (Sur)</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Without frets or fixed keys, pitch accuracy depends on micro-adjustments of your breath angle and half-hole finger placement, sharpening your musical ear and intonation (<span className="italic">Shruti</span>).
            </p>
          </div>

          <div className="bg-white/95 p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-2xs hover:border-amber-300 transition-colors space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-800 flex items-center justify-center font-bold">
              <Heart className="w-5 h-5 text-orange-700" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Meditative Riyaz &amp; Focus</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Holding long sustained notes (<span className="font-semibold text-amber-900">Kharaj Sadhana</span>) quiets racing thoughts, sharpens neuro-cognitive focus, and relieves daily stress through acoustic vibration.
            </p>
          </div>

          <div className="bg-white/95 p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-2xs hover:border-amber-300 transition-colors space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Music className="w-5 h-5 text-emerald-700" />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Expressive Versatility</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              From evocative classical Ragas (<span className="italic">Meend, Gamak, Murki</span>) to serene devotional bhajans, folk songs, and popular film melodies, the flute adapts effortlessly to any genre.
            </p>
          </div>
        </div>

        {/* Community Connection & Shared Experience Spotlight */}
        <div className="bg-gradient-to-r from-bamboo-900 via-amber-950 to-bamboo-950 text-amber-50 p-5 sm:p-6 rounded-2xl border border-amber-600/30 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-400/20 text-amber-300 rounded-lg border border-amber-400/30">
                <Users className="w-4 h-4" />
              </span>
              <h3 className="text-base font-bold text-amber-200">
                Connecting with Other Flutists Accelerates Your Learning
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
              Self-learning a wind instrument can feel isolating—subtle aspects like lip aperture angle, tonal airiness, or half-hole finger tension cannot be fully diagnosed alone. Exchanging real practice experiences, listening to peer audio recordings, and asking questions in a supportive community helps you troubleshoot sticking points quickly, stay motivated during long Riyaz cycles, and discover authentic styling nuances from practitioners worldwide.
            </p>
          </div>
          <a
            href={VIEW_URLS['community'] || '/community'}
            onClick={(e) => {
              e.preventDefault();
              onViewChange('community');
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-bamboo-950 font-bold text-xs rounded-xl shadow-md transition self-start md:self-center shrink-0 cursor-pointer group"
          >
            <MessageSquare className="w-4 h-4 text-bamboo-900" />
            <span>Join Community</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </section>


      {/* SECTION 2: Learn Flute (Step-by-Step Fundamentals) */}
      <section id="learn-flute-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bamboo-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
              <BookOpen className="w-3.5 h-3.5 text-amber-700" />
              Structured Curriculum
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
              Learn Flute &amp; Bansuri Fundamentals
            </h2>
            <p className="text-xs text-gray-600">
              Step-by-step learning modules designed for beginners, self-learners, and classical students.
            </p>
          </div>
          <a
            href={VIEW_URLS['learn_dashboard'] || '/learn'}
            onClick={(e) => {
              e.preventDefault();
              onViewChange('learn_dashboard');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition self-start sm:self-center cursor-pointer shadow-2xs group"
          >
            <span>View All Modules</span>
            <ArrowRight className="w-4 h-4 text-amber-700 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {learningModules.map((module, idx) => {
            const IconComp = module.icon;
            const targetUrl = VIEW_URLS[module.view] || '/learn';
            return (
              <motion.a 
                key={module.id}
                href={targetUrl}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                onClick={(e) => {
                  e.preventDefault();
                  onViewChange(module.view);
                }}
                className="bg-gradient-to-b from-white to-amber-50/30 rounded-2xl p-5 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group flex flex-col justify-between space-y-4 relative overflow-hidden text-left"
              >
                {/* Subtle background glow */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-400/5 rounded-full blur-xl group-hover:bg-amber-400/15 transition-all pointer-events-none" />

                <div className="space-y-3 relative">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-900 flex items-center justify-center font-bold text-sm border border-amber-200 group-hover:bg-amber-800 group-hover:text-amber-100 transition-colors">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100/60 px-2.5 py-0.5 rounded-full border border-amber-200/60">
                      {module.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-bamboo-950 text-base group-hover:text-amber-900 transition-colors leading-snug">
                      {module.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mt-1.5">
                      {module.description}
                    </p>
                  </div>

                  {/* Highlights checklist */}
                  <div className="pt-2 space-y-1.5 border-t border-amber-100/80">
                    {module.highlights.map((item, hIdx) => (
                      <div key={hIdx} className="flex items-center gap-1.5 text-[11px] text-gray-600 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-800 group-hover:text-amber-950 transition-colors">
                  <span>Explore Module</span>
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-800 group-hover:bg-amber-800 group-hover:text-amber-100 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: Popular Ragas (Hindustani Classical Raga Directory) */}
      <section id="explore-raagas-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bamboo-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
              <Music className="w-3.5 h-3.5 text-amber-700" />
              Popular Ragas
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
              Popular Classical Ragas
            </h2>
            <p className="text-xs text-gray-600">
              In-depth guides featuring swara notes, Aaroh, Avaroh, Pakad, Chalan, Alankars, and practice compositions.
            </p>
          </div>
          <a
            href={VIEW_URLS['learn_raagas'] || '/learn/raagas'}
            onClick={(e) => {
              e.preventDefault();
              onViewChange('learn_raagas');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition self-start sm:self-center cursor-pointer shadow-2xs group"
          >
            <span>View All Ragas</span>
            <ArrowRight className="w-4 h-4 text-amber-700 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredRaagas.map((raga, idx) => {
            const targetUrl = VIEW_URLS[raga.view] || '/learn/raagas';
            return (
              <motion.a
                key={raga.name}
                href={targetUrl}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={(e) => {
                  e.preventDefault();
                  onViewChange(raga.view);
                }}
                className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group space-y-4 flex flex-col justify-between relative overflow-hidden text-left"
              >
                {/* Header Badge Strip */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100/80 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200">
                      {raga.badge}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      raga.difficulty === 'Beginner' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-blue-50 text-blue-800 border-blue-200'
                    }`}>
                      {raga.difficulty}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-bamboo-950 text-xl group-hover:text-amber-900 transition-colors font-display">
                      {raga.name}
                    </h3>
                    <p className="text-[11px] text-amber-800 font-medium italic mt-0.5">
                      Mood: {raga.mood}
                    </p>
                  </div>

                  {/* Raaga Quick Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-amber-50/70 p-3 rounded-xl border border-amber-100/80">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Thaat</span>
                      <strong className="text-bamboo-950 font-semibold">{raga.thaat}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Jati</span>
                      <strong className="text-bamboo-950 font-semibold">{raga.jati}</strong>
                    </div>
                  </div>

                  {/* Swara Notes Preview */}
                  <div className="bg-bamboo-950 text-amber-200 p-2.5 rounded-xl text-[11px] font-mono space-y-1.5 border border-amber-800/40">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-sans font-bold shrink-0">Aaroh:</span>
                      <span className="font-bold tracking-wider text-right">{raga.notes}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-amber-900/60 pt-1.5">
                      <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-sans font-bold shrink-0">Avaroh:</span>
                      <span className="font-bold tracking-wider text-right">{raga.avaroh}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-600 flex items-center gap-1.5 pt-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{raga.time}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-800 group-hover:text-amber-950 transition-colors">
                  <span>Explore {raga.name} Guide</span>
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-800 group-hover:bg-amber-800 group-hover:text-amber-100 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>
      </section>

      {/* SECTION 4: Flute Notation (Song Notations & Sargam Library) */}
      <section id="flute-notations-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bamboo-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
              <FileText className="w-3.5 h-3.5 text-amber-700" />
              Flute Notations
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
              Flute Notation
            </h2>
            <p className="text-xs text-gray-600">
              Learn popular songs and melodies on flute with clear Sargam and Western notes, octave markings, and practical playing tips.
            </p>
          </div>
          <a
            href={VIEW_URLS['notation_requests'] || '/notations'}
            onClick={(e) => {
              e.preventDefault();
              onViewChange('notation_requests');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition self-start sm:self-center cursor-pointer shadow-2xs group"
          >
            <span>Browse All Notations</span>
            <ArrowRight className="w-4 h-4 text-amber-700 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredSongNotations.map((song, idx) => {
            const targetUrl = VIEW_URLS[song.view] || '/notations';
            return (
              <motion.a
                key={song.title}
                href={targetUrl}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={(e) => {
                  e.preventDefault();
                  onViewChange(song.view);
                }}
                className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group space-y-4 flex flex-col justify-between relative overflow-hidden text-left"
              >
                {/* Header Badges */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100/80 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200">
                      {song.badge}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                      song.difficulty === 'Beginner' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-blue-50 text-blue-800 border-blue-200'
                    }`}>
                      {song.difficulty}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-bamboo-950 text-lg group-hover:text-amber-900 transition-colors font-display leading-snug">
                      {song.title}
                    </h3>
                    <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                      {song.subtitle}
                    </p>
                  </div>

                  {/* Key Swar & Flute Info */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-amber-50/70 p-2.5 rounded-xl border border-amber-100/80">
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Suggested Flute</span>
                      <strong className="text-bamboo-950 font-semibold truncate block">{song.suggestedFlute}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block text-[10px] uppercase font-bold tracking-wider">Start Note</span>
                      <strong className="text-bamboo-950 font-semibold truncate block">{song.startingSwar}</strong>
                    </div>
                  </div>

                  {/* Notation Preview */}
                  <div className="bg-bamboo-950 text-amber-200 p-2.5 rounded-xl text-[11px] font-mono space-y-1.5 border border-amber-800/40">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-sans font-bold shrink-0">Sargam:</span>
                      <span className="font-bold tracking-wider text-right truncate ml-2">{song.openingSargam}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-amber-900/60 pt-1.5">
                      <span className="text-[10px] text-amber-400/80 uppercase tracking-widest font-sans font-bold shrink-0">Western:</span>
                      <span className="font-bold tracking-wider text-right truncate ml-2 text-amber-300/90">{song.openingWestern}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-600 flex items-center gap-1.5 pt-1">
                    <span className="line-clamp-1">{song.tips}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-800 group-hover:text-amber-950 transition-colors">
                  <span>View Full Notation</span>
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-800 group-hover:bg-amber-800 group-hover:text-amber-100 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: Daily Practice & Interactive Tools (Sadhana Hub) */}
      <section id="daily-practice-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bamboo-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
              <Sliders className="w-3.5 h-3.5 text-amber-700" />
              Sadhana &amp; Interactive Tools
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
              Daily Practice Routine &amp; Interactive Tools
            </h2>
            <p className="text-xs text-gray-600">
              Elevate your daily flute practice with real-time tuner, alankar generator, and structured sadhana routines.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {interactiveTools.map((tool, idx) => {
            const IconComp = tool.icon;
            const targetUrl = VIEW_URLS[tool.view] || '/tuner';
            return (
              <motion.a 
                key={tool.title}
                href={targetUrl}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                onClick={(e) => {
                  e.preventDefault();
                  onViewChange(tool.view);
                }}
                className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group space-y-4 flex flex-col justify-between relative overflow-hidden text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2.5 bg-amber-100/80 text-amber-900 rounded-xl border border-amber-200 group-hover:bg-amber-800 group-hover:text-amber-100 transition-colors">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100/60 px-2.5 py-0.5 rounded-full border border-amber-200/60">
                      {tool.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-bamboo-950 text-base group-hover:text-amber-900 transition-colors leading-snug">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed mt-1.5">
                      {tool.description}
                    </p>
                  </div>

                  {/* Features list */}
                  <div className="pt-2 space-y-1.5 border-t border-amber-100/80">
                    {tool.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-1.5 text-[11px] text-gray-600 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-800 group-hover:text-amber-950 transition-colors">
                  <span>Launch Tool</span>
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-800 group-hover:bg-amber-800 group-hover:text-amber-100 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: Latest Articles & Educational Flute Guides */}
      <section id="latest-articles-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-bamboo-200/80 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
              <FileText className="w-3.5 h-3.5 text-amber-700" />
              Educational Flute Articles
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950">
              Latest Articles &amp; Detailed Flute Guides
            </h2>
            <p className="text-xs text-gray-600">
              In-depth articles covering technique, instrument care, classical theory, and practice optimization.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {latestArticles.map((article, idx) => {
            const targetUrl = VIEW_URLS[article.targetView] || '/learn';
            return (
              <motion.article
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                onClick={() => onViewChange(article.targetView)}
                className="bg-white rounded-2xl p-6 border border-amber-200/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group space-y-4 flex flex-col justify-between relative overflow-hidden"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-amber-900 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-200">
                      {article.category}
                    </span>
                    <div className="flex items-center gap-2 text-gray-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-amber-600" />
                        {article.date}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        {article.readTime}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-bold text-bamboo-950 text-lg sm:text-xl group-hover:text-amber-900 transition-colors leading-snug font-display">
                    {article.title}
                  </h3>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {article.excerpt}
                  </p>

                  {/* Article Highlights */}
                  <div className="pt-2 flex flex-wrap gap-2">
                    {article.highlights.map((tag, tIdx) => (
                      <span key={tIdx} className="text-[10px] font-semibold text-bamboo-900 bg-amber-50/80 border border-amber-100 px-2 py-0.5 rounded-md">
                        ✓ {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={targetUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange(article.targetView);
                  }}
                  className="pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-800 group-hover:text-amber-950 transition-colors cursor-pointer"
                >
                  <span>{article.category === 'Practice Tool' ? 'Launch Tuner Tool' : article.category === 'Knowledge Base' ? 'Browse FAQ Knowledge Base' : 'Read Full Guide'}</span>
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-800 group-hover:bg-amber-800 group-hover:text-amber-100 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </a>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: Quality & Trust Banner */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold font-display text-bamboo-950 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-amber-600 shrink-0" />
              Why FluteSangam?
            </h2>
            <p className="text-xs text-gray-600 max-w-2xl">
              FluteSangam provides practical learning resources for flute and bansuri players, including notation, raga guides, blowing exercises, and interactive practice tools.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={VIEW_URLS['about_us'] || '/about'}
              onClick={(e) => {
                e.preventDefault();
                onViewChange('about_us');
              }}
              className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-bamboo-900 border border-amber-200 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              About FluteSangam
            </a>
            <a
              href={VIEW_URLS['founder'] || '/founder'}
              onClick={(e) => {
                e.preventDefault();
                onViewChange('founder');
              }}
              className="px-3.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Founder Profile
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-2">
            <h3 className="font-bold text-bamboo-900 text-sm flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-amber-600" />
              Original Educational Content
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Every raga guide contains original swara notes, audio previews, alankars, and structured practice compositions created strictly for bamboo flute learners.
            </p>
          </div>

          <div className="p-4 bg-bamboo-50/50 rounded-2xl border border-bamboo-100 space-y-2">
            <h3 className="font-bold text-bamboo-900 text-sm flex items-center gap-1.5">
              <Users className="w-4 h-4 text-bamboo-600" />
              Growing Flute-Learning Community
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Connect with fellow learners, share audio recitals, ask technical questions, and receive constructive feedback on your daily sadhana.
            </p>
          </div>

          <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 space-y-2">
            <h3 className="font-bold text-bamboo-900 text-sm flex items-center gap-1.5">
              Free Interactive Tools
            </h3>
            <p className="text-gray-600 leading-relaxed">
              Access real-time flute tuning tools, interactive fingering charts, and alankar drill generators with no cost or paywalls.
            </p>
          </div>
        </div>
      </section>

      {/* Native Banner Ad */}
    </div>
  );
}

