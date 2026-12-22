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
      className="promo-card-glow relative rounded-2xl overflow-hidden border-2 border-amber-400/95 bg-gradient-to-r from-[#2c1306] via-[#59260b] to-[#3a1907] text-white transition-transform duration-200 hover:-translate-y-0.5"
    >
      {/* Animated golden shimmer sweep across card */}
      <div
        aria-hidden="true"
        className="offer-banner-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/25 to-transparent"
      />

      {/* Warm subtle spotlight glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-10 w-36 h-36 rounded-full bg-amber-400/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 right-8 w-44 h-44 rounded-full bg-yellow-400/20 blur-2xl"
      />

      <Link
        to={ALANKARS_PDF_PRODUCT.slug}
        onClick={handleClick}
        className="group relative z-10 flex items-center gap-3 sm:gap-4 px-3 py-2.5 sm:px-4 sm:py-3 hover:bg-white/[0.04] transition-colors"
      >
        {/* Crisp slightly tilted PDF cover thumbnail */}
        <div className="shrink-0 w-11 sm:w-12 rounded-md overflow-hidden shadow-[0_4px_14px_rgba(251,191,36,0.38)] ring-2 ring-amber-300/90 bg-white -rotate-3 group-hover:rotate-0 transition-transform duration-300">
          <img
            src="/assets/store/alankars-preview/page-1.png"
            alt="100 Bansuri Alankars PDF cover"
            className="w-full h-auto object-contain block"
            loading="lazy"
          />
        </div>

        {/* Concise high-contrast copy */}
        <div className="flex-1 min-w-0 space-y-0.5 text-left">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-300 text-bamboo-950 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded leading-none shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-700 animate-pulse" />
              <span className="sm:hidden">{pricing.saleShortLabel}</span>
              <span className="hidden sm:inline">{pricing.saleLabel} &bull; {pricing.saleShortLabel}</span>
            </span>
            {contextLabel && (
              <span className="hidden lg:inline-flex items-center text-[9px] font-bold uppercase tracking-wider text-amber-200/90 border border-amber-300/35 bg-white/5 px-1.5 py-0.5 rounded leading-none">
                {contextLabel}
              </span>
            )}
            <h2 className="text-[13px] sm:text-base font-display font-black text-white leading-snug tracking-tight">
              100 Bansuri Alankars PDF{' '}
              <span className="whitespace-nowrap inline-flex items-baseline gap-1.5">
                <span className="text-amber-200/75 line-through font-bold text-[11px] sm:text-xs">
                  {pricing.originalDisplayPrice}
                </span>
                <span className="text-yellow-300 drop-shadow-[0_1px_8px_rgba(253,224,71,0.45)]">
                  {pricing.displayPrice}
                </span>
              </span>
            </h2>
          </div>

          <p className="text-[11px] sm:text-xs text-amber-100/90 font-medium leading-snug line-clamp-1 sm:line-clamp-none">
            Unique patterns &bull; Fingering chart &bull; BPM ladders &bull; Riyaz tips
          </p>
        </div>

        {/* Compact right price + shining CTA button */}
        <div className="shrink-0 flex items-center gap-2.5 sm:gap-3">
          <div className="hidden md:flex flex-col items-end leading-none">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-bold text-amber-200/70 line-through">
                {pricing.originalDisplayPrice}
              </span>
              <span className="text-xl font-display font-black text-yellow-300 drop-shadow-[0_1px_10px_rgba(253,224,71,0.4)]">
                {pricing.displayPrice}
              </span>
            </div>
            <span className="text-[10px] text-emerald-300 font-bold mt-0.5">
              {pricing.discountPercent}% Off &bull; {pricing.perAlankarShort}
            </span>
          </div>

          <span className="relative overflow-hidden inline-flex items-center justify-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400 group-hover:from-yellow-200 group-hover:via-amber-300 group-hover:to-orange-300 text-bamboo-950 font-display font-black text-[11px] sm:text-xs shadow-[0_3px_14px_rgba(251,191,36,0.45)] transition-all whitespace-nowrap">
            {/* Diagonal light sweep across button */}
            <span
              aria-hidden="true"
              className="promo-btn-shine pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            <span className="relative sm:hidden">Get PDF</span>
            <span className="relative hidden sm:inline">Preview &amp; Buy</span>
            <ArrowRight className="relative w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </aside>
  );
};

export default AlankarsPdfPromoCard;
