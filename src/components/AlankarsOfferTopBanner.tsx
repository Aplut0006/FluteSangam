import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { AppView } from '../types';
import { ALANKARS_PDF_PRODUCT } from '../data/storeProducts';
import { useStorePricing } from '../hooks/useStorePricing';

interface AlankarsOfferTopBannerProps {
  currentView: AppView;
  onViewChange?: (view: AppView) => void;
}

const DISMISS_KEY = 'fs_alankars_top_banner_dismissed';

export const AlankarsOfferTopBanner: React.FC<AlankarsOfferTopBannerProps> = ({
  currentView,
  onViewChange,
}) => {
  const pricing = useStorePricing();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === '1') {
        setDismissed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (dismissed || currentView === 'store_alankars_pdf') {
    return null;
  }

  const handleNavigate = (e: React.MouseEvent) => {
    if (onViewChange && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onViewChange('store_alankars_pdf');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const tickerText = (
    <span className="inline-flex items-center gap-2 pr-8 whitespace-nowrap">
      <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
      <span className="px-1.5 py-0.5 rounded bg-amber-400 text-bamboo-950 font-black uppercase tracking-wider text-[10px] leading-none">
        Offer
      </span>
      <span className="font-bold text-white">100 Bansuri Alankars PDF</span>
      <span className="text-amber-300 font-black">— Just {pricing.displayPrice}</span>
      <span className="text-amber-100/85">• Unique swara patterns • Fingering chart • BPM ladders • Riyaz tips</span>
      <span className="inline-flex items-center gap-1 font-extrabold text-amber-300 underline decoration-amber-400/70 underline-offset-2">
        Get PDF <ArrowRight className="w-3 h-3" />
      </span>
    </span>
  );

  return (
    <div
      role="region"
      aria-label="100 Bansuri Alankars PDF Offer"
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#2b1407] via-[#59270c] to-[#2b1407] text-amber-50 border-b border-amber-400/40 z-50"
      id="alankars-top-offer-banner"
    >
      {/* Animated warm golden shimmer sweep */}
      <div
        aria-hidden="true"
        className="offer-banner-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/20 to-transparent"
      />

      <div className="relative flex items-center pr-8 sm:pr-10">
        {/* Entire banner area is a clickable link to the buy page */}
        <Link
          to={ALANKARS_PDF_PRODUCT.slug}
          onClick={handleNavigate}
          className="group flex-1 min-w-0 py-2 sm:py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-inset"
        >
          {/* Mobile: Smooth continuous scrolling marquee */}
          <div className="sm:hidden overflow-hidden text-xs">
            <div className="offer-banner-marquee">
              {tickerText}
              {tickerText}
            </div>
          </div>

          {/* Tablet / Desktop: Clean centered offer bar */}
          <div className="hidden sm:flex items-center justify-center gap-2.5 md:gap-3 px-4 text-xs md:text-[13px] whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-400 text-bamboo-950 font-black uppercase tracking-wider text-[10px] leading-none shrink-0 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-bamboo-950 animate-pulse" />
              Special Offer
            </span>

            <span className="inline-flex items-center gap-1.5 font-bold text-white shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              100 Bansuri Alankars PDF
            </span>

            <span className="font-display font-black text-amber-300 text-sm shrink-0">
              Just {pricing.displayPrice}
            </span>

            <span className="hidden lg:inline text-amber-100/85 font-medium">
              Unique swara patterns &bull; Fingering chart &bull; BPM ladders &bull; Riyaz tips
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-orange-400 text-bamboo-950 font-black text-[11px] group-hover:from-amber-300 group-hover:to-orange-300 transition shrink-0 shadow-xs">
              Get PDF
              <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          </div>
        </Link>

        {/* Subtle close button */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss offer banner"
          className="absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-amber-200/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>
    </div>
  );
};

export default AlankarsOfferTopBanner;
