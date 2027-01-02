import React from 'react';
import { Link } from 'react-router-dom';
import { AppView } from '../types';
import { SupportQuietLine } from './SupportFluteSangam';
import { openCookieSettings } from './CookieConsentBanner';

interface FooterProps {
  onViewChange?: (view: AppView) => void;
  onSadhanaFeedClick?: (e: React.MouseEvent) => void;
}

export default function Footer({ onViewChange, onSadhanaFeedClick }: FooterProps) {
  const handleLinkClick = (view: AppView, e?: React.MouseEvent) => {
    if (onViewChange) {
      onViewChange(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-bamboo-900 border-t border-bamboo-800 text-white pt-12 pb-10" id="flutesangam-global-footer">
      <div className="w-full max-w-(--breakpoint-2xl) mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 space-y-10">
        
        {/* Brand & Community Banner */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-bamboo-700/60">
          <Link
            to="/"
            onClick={(e) => handleLinkClick('home', e)}
            className="flex items-center gap-3 text-left group"
          >
            <img
              src="/flutesangam_icon_compressed.png"
              alt="FluteSangam Logo"
              className="w-12 h-12 rounded-full border-2 border-amber-400/80 shadow-md group-hover:scale-105 transition-transform"
            />
            <div>
              <span className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-tight block">
                Flute<span className="text-amber-400">Sangam</span>
              </span>
              <span className="text-xs text-bamboo-300 block font-sans mt-0.5">
                Flute &amp; Bansuri Learning Community
              </span>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.facebook.com/FluteSangam/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#145DB8] hover:bg-[#0F4C99] text-white px-5 py-2 rounded-full font-semibold transition-all shadow-md hover:shadow-lg text-xs sm:text-sm tracking-wide hover:scale-105"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              <span>Follow Us on Facebook</span>
            </a>
            <a
              href="https://www.reddit.com/r/FluteSangam/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-amber-800 hover:bg-amber-700 text-white px-5 py-2 rounded-full font-semibold transition-all shadow-md hover:shadow-lg text-xs sm:text-sm tracking-wide hover:scale-105"
            >
              <span>Join Our Community on Reddit</span>
            </a>
          </div>
        </div>

        {/* Crawlable Internal Links Sitemap Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-xs pt-2">
          
          {/* Column 1: Flute Learning */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-amber-300 uppercase tracking-wider text-xs">
              Flute Learning
            </h3>
            <ul className="space-y-2 text-bamboo-200">
              <li>
                <Link to="/learn" onClick={(e) => handleLinkClick('learn_dashboard', e)} className="hover:text-amber-300 transition">
                  Learning Hub Overview
                </Link>
              </li>
              <li>
                <Link to="/learn/intro" onClick={(e) => handleLinkClick('learn_intro', e)} className="hover:text-amber-300 transition">
                  Introduction to Bansuri
                </Link>
              </li>
              <li>
                <Link to="/learn/choose-flute" onClick={(e) => handleLinkClick('learn_choose_flute', e)} className="hover:text-amber-300 transition">
                  Choose Right Flute
                </Link>
              </li>
              <li>
                <Link to="/learn/basics" onClick={(e) => handleLinkClick('learn_basics', e)} className="hover:text-amber-300 transition">
                  Bansuri Basics &amp; Fingering
                </Link>
              </li>
              <li>
                <Link to="/learn/fingering-chart" onClick={(e) => handleLinkClick('learn_fingering_chart', e)} className="hover:text-amber-300 transition">
                  Interactive Fingering Chart
                </Link>
              </li>
              <li>
                <Link to="/learn/raagas" onClick={(e) => handleLinkClick('learn_raagas', e)} className="hover:text-amber-300 transition">
                  Classical Raagas Library
                </Link>
              </li>
              <li>
                <Link to="/notations" onClick={(e) => handleLinkClick('notation_requests', e)} className="hover:text-amber-300 transition text-amber-300 font-semibold">
                  Song Notations Library
                </Link>
              </li>
              <li>
                <Link to="/faq" onClick={(e) => handleLinkClick('flute_faq', e)} className="hover:text-amber-300 transition text-amber-300 font-semibold">
                  Flute FAQ &amp; Help Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Practice & Tools */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-amber-300 uppercase tracking-wider text-xs">
              Practice Tools
            </h3>
            <ul className="space-y-2 text-bamboo-200">
              <li>
                <Link to="/learn/alankaras" onClick={(e) => handleLinkClick('learn_alankaras', e)} className="hover:text-amber-300 transition">
                  Alankar Sargam Drills
                </Link>
              </li>
              <li>
                <Link to="/learn/daily-practice-guide" onClick={(e) => handleLinkClick('learn_daily_practice', e)} className="hover:text-amber-300 transition text-amber-300 font-semibold">
                  Daily Flute Practice Guide
                </Link>
              </li>
              <li>
                <Link to="/learn/flute-scales-octaves" onClick={(e) => handleLinkClick('learn_scales_octaves', e)} className="hover:text-amber-300 transition text-amber-300 font-semibold">
                  Flute Scales &amp; Octaves
                </Link>
              </li>
              <li>
                <Link to="/alankar-generator" onClick={(e) => handleLinkClick('alankar_generator', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  Alankar Generator Engine
                </Link>
              </li>
              <li>
                <Link to="/tools/tanpura" onClick={(e) => handleLinkClick('tanpura', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  Online Tanpura Drone
                </Link>
              </li>
              <li>
                <Link to="/tools/metronome" onClick={(e) => handleLinkClick('metronome', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  Online Flute Metronome
                </Link>
              </li>
              <li>
                <Link to="/tools/flute-note-key-converter" onClick={(e) => handleLinkClick('note_key_converter', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  Flute Note &amp; Key Converter
                </Link>
              </li>
              <li>
                <Link to="/tools/flute-note-detector" onClick={(e) => handleLinkClick('flute_note_detector', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  Flute Note Detector
                </Link>
              </li>
              <li>
                <Link to="/tools/3d-bansuri-player" onClick={(e) => handleLinkClick('flute_3d', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  3D Bansuri Sargam Player
                </Link>
              </li>
              <li>
                <Link to="/tuner" onClick={(e) => handleLinkClick('learn_tuner', e)} className="hover:text-amber-300 transition">
                  Online Flute Tuner (440Hz)
                </Link>
              </li>
              <li>
                <Link to="/store/100_alankars-pdf" onClick={(e) => handleLinkClick('store_alankars_pdf', e)} className="hover:text-amber-300 transition font-bold text-amber-300">
                  100 Alankars PDF Workbook
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Community */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-amber-300 uppercase tracking-wider text-xs">
              Community &amp; Guides
            </h3>
            <ul className="space-y-2 text-bamboo-200">
              <li>
                <Link 
                  to="/community" 
                  rel="nofollow"
                  onClick={(e) => handleLinkClick('community', e)} 
                  className="hover:text-amber-300 transition cursor-pointer"
                >
                  Community &amp; Recitals
                </Link>
              </li>
              <li>
                <Link to="/learn/how-to-find-scale-of-a-song-on-flute" onClick={(e) => handleLinkClick('find_song_scale', e)} className="hover:text-amber-300 transition">
                  How to Find Song Scale
                </Link>
              </li>
              <li>
                <Link to="/learn/common-flute-mistakes" onClick={(e) => handleLinkClick('learn_common_mistakes', e)} className="hover:text-amber-300 transition">
                  Common Flute Mistakes
                </Link>
              </li>
              <li>
                <Link to="/learn/ma-to-pa-transition-on-flute" onClick={(e) => handleLinkClick('learn_ma_to_pa', e)} className="hover:text-amber-300 transition">
                  Ma to Pa Transition Guide
                </Link>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/FluteSangam/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition text-amber-200 font-medium"
                >
                  Official Facebook Page
                </a>
              </li>
              <li>
                <a
                  href="https://www.reddit.com/r/FluteSangam/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition text-amber-200 font-medium"
                >
                  Reddit Community (r/FluteSangam)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Support (Crawlable on every page) */}
          <div className="space-y-3">
            <h3 className="font-display font-bold text-amber-300 uppercase tracking-wider text-xs">
              Legal &amp; Support
            </h3>
            <ul className="space-y-2 text-bamboo-200">
              <li>
                <Link to="/about" onClick={(e) => handleLinkClick('about_us', e)} className="hover:text-amber-300 transition">
                  About FluteSangam
                </Link>
              </li>
              <li>
                <Link to="/founder" onClick={(e) => handleLinkClick('founder', e)} className="hover:text-amber-300 transition">
                  Founder Story (Aplut)
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={(e) => handleLinkClick('contact_us', e)} className="hover:text-amber-300 transition font-medium text-amber-200">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" onClick={(e) => handleLinkClick('privacy_policy', e)} className="hover:text-amber-300 transition font-medium text-amber-200">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-of-service" onClick={(e) => handleLinkClick('terms_of_service', e)} className="hover:text-amber-300 transition font-medium text-amber-200">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/copyright-policy" onClick={(e) => handleLinkClick('copyright_policy', e)} className="hover:text-amber-300 transition font-medium text-amber-200">
                  Copyright Policy &amp; DMCA
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom copyright & mission statement */}
        <div className="pt-6 border-t border-bamboo-700/60 text-center space-y-2.5">
          <SupportQuietLine variant="dark" />
          <p className="text-xs text-bamboo-300/80 max-w-xl mx-auto leading-relaxed">
            FluteSangam is a free learning platform for flute and Bansuri players. Learn step-by-step with beginner guides, alankars, ragas, fingering charts, practice routines, and connect with flute learners worldwide.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-bamboo-300 pt-1">
            <Link to="/contact" className="hover:text-amber-300 transition underline underline-offset-2">
              Contact
            </Link>
            <span>•</span>
            <Link to="/privacy-policy" className="hover:text-amber-300 transition underline underline-offset-2">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/terms-of-service" className="hover:text-amber-300 transition underline underline-offset-2">
              Terms of Service
            </Link>
            <span>•</span>
            <Link to="/copyright-policy" className="hover:text-amber-300 transition underline underline-offset-2">
              Copyright Policy &amp; DMCA
            </Link>
            <span>•</span>
            <button
              type="button"
              onClick={openCookieSettings}
              className="hover:text-amber-300 transition underline underline-offset-2 cursor-pointer"
            >
              Cookie Settings
            </button>
          </div>
          <p className="text-[11px] text-bamboo-400">
            © {new Date().getFullYear()} FluteSangam. All rights reserved.
          </p>
          <p className="text-[11px] text-bamboo-500 font-medium">
            Designed &amp; Developed by Aplut &bull; Jharkhand, India
          </p>
        </div>

      </div>
    </footer>
  );
}
