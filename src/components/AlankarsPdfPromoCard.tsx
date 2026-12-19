import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Mail } from 'lucide-react';
import { AppView } from '../types';
import { ALANKARS_PDF_PRODUCT } from '../data/storeProducts';
import { useStorePricing } from '../hooks/useStorePricing';

interface AlankarsPdfPromoCardProps {
  onViewChange?: (view: AppView) => void;
  contextLabel?: string;
  compact?: boolean;
}

export const AlankarsPdfPromoCard: React.FC<AlankarsPdfPromoCardProps> = ({
  onViewChange,
  contextLabel,
  compact = false,
}) => {
  const pricing = useStorePricing();
  const handleClick = (e: React.MouseEvent) => {
    if (onViewChange && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onViewChange('store_alankars_pdf');
    }
  };

  return (
    <aside
      aria-label="100 Bansuri Alankars PDF Offer"
      className="relative rounded-3xl overflow-hidden shadow-lg border-2 border-amber-400/90 bg-gradient-to-br from-[#2b1407] via-[#4a220b] to-[#6b3310] text-white"
    >
      {/* Subtle warm glow */}
      <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-orange-500/15 blur-3xl" />

      <div
        className={`relative z-10 flex flex-col md:flex-row items-center gap-5 md:gap-7 ${
          compact ? 'p-4 sm:p-6' : 'p-5 sm:p-8'
        }`}
      >
        {/* Crisp Printed Workbook Mockup */}
        <Link
          to={ALANKARS_PDF_PRODUCT.slug}
          onClick={handleClick}
          className="relative shrink-0 w-24 sm:w-28 md:w-32 rounded-lg overflow-hidden shadow-2xl border-2 border-amber-300/80 bg-white -rotate-2 hover:rotate-0 transition-transform duration-300 block"
          aria-label="Preview 100 Bansuri Alankars PDF"
        >
          <img
            src="/assets/store/alankars-preview/page-1.png"
            alt="100 Bansuri Alankars PDF cover"
            className="w-full h-auto object-contain block"
            loading="lazy"
          />
          <span className="absolute bottom-0 inset-x-0 bg-amber-500 text-bamboo-950 text-[9px] font-black uppercase tracking-wider text-center py-0.5">
            20 Pages PDF
          </span>
        </Link>

        {/* Offer Copy */}
        <div className="flex-1 space-y-2.5 text-center md:text-left min-w-0">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider">
            <span className="inline-flex items-center gap-1 bg-amber-400 text-bamboo-950 px-2.5 py-0.5 rounded-md shadow-xs">
              {contextLabel || 'Special Launch Offer'}
            </span>
            <span className="inline-flex items-center gap-1 bg-white/10 border border-amber-300/30 text-amber-200 px-2.5 py-0.5 rounded-md">
              <BookOpen className="w-3 h-3" /> {pricing.perAlankarLong}
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl font-display font-black text-white leading-tight tracking-tight">
            100 Bansuri Alankars PDF{' '}
            <span className="text-amber-300 whitespace-nowrap">— Just {pricing.displayPrice}</span>
          </h2>

          <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed max-w-2xl">
            60 Beginner + 40 Intermediate structured paltas, 6-hole Hindustani fingering chart, BPM ladders, riyaz tips for every exercise &amp; a printable 30-day practice log—all in one clean 20-page PDF.
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 text-[11px] font-semibold text-amber-200 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Free sample preview inside
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-amber-300" /> Emailed immediately after payment
            </span>
          </div>
        </div>

        {/* High-Contrast Price + CTA */}
        <div className="w-full md:w-auto flex flex-col items-center gap-2 shrink-0 bg-white/10 border border-amber-300/30 rounded-2xl px-5 py-4 backdrop-blur-xs">
          <div className="text-center leading-none">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 block mb-1">
              One-Time Price
            </span>
            <div className="flex items-baseline justify-center gap-1.5">
              <span className="text-3xl font-display font-black text-white">{pricing.displayPrice}</span>
              <span className="text-xs font-medium text-amber-200/80">{pricing.currency}</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-semibold block mt-1">
              {pricing.perAlankarShort}
            </span>
          </div>

          <Link
            to={ALANKARS_PDF_PRODUCT.slug}
            onClick={handleClick}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-bamboo-950 font-display font-black text-xs sm:text-sm shadow-md hover:shadow-xl transition-all hover:scale-[1.02] whitespace-nowrap"
          >
            <span>Preview &amp; Grab Offer</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default AlankarsPdfPromoCard;
