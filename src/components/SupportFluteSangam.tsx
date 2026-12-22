import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, BookOpen } from 'lucide-react';
import { AppView } from '../types';
import { ALANKARS_PDF_PRODUCT } from '../data/storeProducts';
import { useTipModal } from './TipModalContext';

interface SupportNotationCardProps {
  onViewChange?: (view: AppView) => void;
}

/**
 * Clean, quiet support card placed directly beneath the Continuous Sargam Sheet
 * on song notation pages. Non-intrusive, calm styling, zero animations.
 */
export const SupportNotationCard: React.FC<SupportNotationCardProps> = ({ onViewChange }) => {
  const { openTipModal } = useTipModal();

  const handleWorkbookClick = (e: React.MouseEvent) => {
    if (onViewChange && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onViewChange('store_alankars_pdf');
    }
  };

  return (
    <aside
      aria-label="Support FluteSangam"
      className="bg-amber-50/55 border border-amber-200/80 rounded-2xl px-4 py-4 sm:px-6 sm:py-5 text-center space-y-3"
    >
      <div className="space-y-1.5 max-w-2xl mx-auto">
        <h3 className="text-sm sm:text-base font-display font-bold text-bamboo-950">
          Enjoyed playing this song?
        </h3>
        <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed">
          Every notation and practice tool on FluteSangam is transcribed by hand and kept 100% free for learners everywhere. If this page helped your practice today, the best way to support my work is grabbing the 100-Alankar Riyaz Workbook—or leaving a small tip to help keep new songs coming.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pt-0.5 text-xs sm:text-[13px] font-semibold">
        <Link
          to={ALANKARS_PDF_PRODUCT.slug}
          onClick={handleWorkbookClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-bamboo-900 hover:bg-bamboo-800 text-white transition shadow-2xs"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>Get the Workbook</span>
        </Link>

        <span aria-hidden="true" className="hidden sm:inline text-amber-400 font-bold">
          &middot;
        </span>

        <button
          type="button"
          onClick={() => openTipModal()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-amber-100/70 text-amber-900 border border-amber-300 transition cursor-pointer"
        >
          <Coffee className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>Send a Small Tip</span>
        </button>
      </div>
    </aside>
  );
};

interface SupportQuietLineProps {
  variant?: 'light' | 'dark';
}

/**
 * Single subtle support line for the global footer and beneath free practice tools
 * (Tanpura, Tuner, Metronome).
 */
export const SupportQuietLine: React.FC<SupportQuietLineProps> = ({ variant = 'light' }) => {
  const { openTipModal } = useTipModal();

  if (variant === 'dark') {
    return (
      <p className="text-[11px] sm:text-xs text-bamboo-200/90 text-center leading-relaxed">
        Built and maintained solo to keep bansuri learning free.{' '}
        <button
          type="button"
          onClick={() => openTipModal()}
          className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 decoration-amber-400/60 transition cursor-pointer"
        >
          <span>Support FluteSangam with a chai</span>
          <Coffee className="w-3 h-3 shrink-0" aria-hidden="true" />
        </button>
      </p>
    );
  }

  return (
    <div className="pt-2 pb-1 text-center">
      <p className="text-xs text-gray-600 leading-relaxed">
        Built and maintained solo to keep bansuri learning free.{' '}
        <button
          type="button"
          onClick={() => openTipModal()}
          className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-2 decoration-amber-500/60 transition cursor-pointer"
        >
          <span>Support FluteSangam with a chai</span>
          <Coffee className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
        </button>
      </p>
    </div>
  );
};
