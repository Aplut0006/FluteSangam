import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
      className="relative rounded-2xl overflow-hidden shadow-sm border border-amber-400/90 bg-gradient-to-r from-[#2b1407] via-[#4a220b] to-[#6b3310] text-white"
    >
      {/* Subtle warm glow */}
      <div className="pointer-events-none absolute -top-12 -right-10 w-40 h-40 rounded-full bg-amber-400/15 blur-2xl" />

      <Link
        to={ALANKARS_PDF_PRODUCT.slug}
        onClick={handleClick}
        className="group relative z-10 flex items-center gap-3 sm:gap-4 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-white/[0.03] transition-colors"
      >
        {/* Compact Thumbnail */}
        <div className="shrink-0 w-10 sm:w-12 rounded-md overflow-hidden shadow-md border border-amber-300/70 bg-white">
          <img
            src="/assets/store/alankars-preview/page-1.png"
            alt="100 Bansuri Alankars PDF cover"
            className="w-full h-auto object-contain block"
            loading="lazy"
          />
        </div>

        {/* Concise Copy */}
        <div className="flex-1 min-w-0 space-y-0.5 text-left">
          <div className="flex items-center gap-1.5 flex-wrap">
            {contextLabel && (
              <span className="hidden sm:inline-block bg-amber-400 text-bamboo-950 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded leading-none">
                {contextLabel}
              </span>
            )}
            <h2 className="text-[13px] sm:text-base font-display font-extrabold text-white leading-snug">
              100 Bansuri Alankars PDF{' '}
              <span className="text-amber-300 whitespace-nowrap">— Just {pricing.displayPrice}</span>
            </h2>
          </div>

          <p className="text-[11px] sm:text-xs text-amber-100/85 leading-snug line-clamp-1 sm:line-clamp-none">
            Unique patterns &bull; Fingering chart &bull; BPM ladders &bull; Riyaz tips
          </p>
        </div>

        {/* Compact Right Price + CTA */}
        <div className="shrink-0 flex items-center gap-2.5">
          <div className="hidden md:flex flex-col items-end leading-none">
            <span className="text-lg font-display font-black text-white">
              {pricing.displayPrice}
            </span>
            <span className="text-[10px] text-emerald-300 font-semibold mt-0.5">
              {pricing.perAlankarShort}
            </span>
          </div>

          <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 group-hover:from-amber-300 group-hover:to-orange-300 text-bamboo-950 font-display font-black text-[11px] sm:text-xs shadow-sm transition-all whitespace-nowrap">
            <span className="sm:hidden">View</span>
            <span className="hidden sm:inline">Preview &amp; Buy</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </aside>
  );
};

export default AlankarsPdfPromoCard;
