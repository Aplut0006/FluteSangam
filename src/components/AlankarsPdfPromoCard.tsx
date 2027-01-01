import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Zap } from 'lucide-react';
import { AppView } from '../types';
import { ALANKARS_PDF_PRODUCT } from '../data/storeProducts';
import { useStorePricing } from '../hooks/useStorePricing';
import { useIstCountdown } from '../hooks/useIstCountdown';

interface AlankarsPdfPromoCardProps {
  onViewChange?: (view: AppView) => void;
  contextLabel?: string;
  compact?: boolean;
}

export const AlankarsPdfPromoCard: React.FC<AlankarsPdfPromoCardProps> = ({
  onViewChange,
}) => {
  const pricing = useStorePricing();
  const countdown = useIstCountdown();
  const handleClick = (e: React.MouseEvent) => {
    if (onViewChange && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onViewChange('store_alankars_pdf');
    }
  };

  return (
    <aside
      aria-label="100 Bansuri Alankars PDF Workbook — New Year Flash Sale"
      className="rounded-2xl border-2 border-amber-300/90 bg-gradient-to-br from-[#fffdf9] via-amber-50/70 to-orange-50/50 shadow-xs hover:border-amber-500 hover:shadow-sm transition-all overflow-hidden"
    >
      {/* Top Flash Sale Strip */}
      <div className="bg-gradient-to-r from-[#2b1407] via-[#4d240c] to-[#2b1407] text-amber-100 px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold">
        <span className="inline-flex items-center gap-1 text-amber-300 uppercase tracking-wider">
          <Zap className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
          New Year Flash Sale &bull; {pricing.discountPercent}% Off
        </span>
        <span className="inline-flex items-center gap-1.5 text-white font-mono tabular-nums">
          <Clock className="w-3 h-3 text-rose-400 shrink-0" />
          <span className="text-rose-200 font-sans">Ends Jan 1 (12 AM IST):</span>
          <span className="bg-rose-600/90 text-white px-1.5 py-0.5 rounded text-[10px] font-extrabold tracking-tight">
            {countdown.expired ? 'Offer Ended' : countdown.compact}
          </span>
        </span>
      </div>

      <Link
        to={ALANKARS_PDF_PRODUCT.slug}
        onClick={handleClick}
        className="group flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 p-3.5 sm:p-5 text-left"
      >
        {/* Fixed aspect-ratio PDF page preview for zero layout shift (CLS = 0) */}
        <div className="flex items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
          <div className="shrink-0 w-14 sm:w-16 aspect-[210/297] rounded-lg overflow-hidden border border-amber-200/90 bg-white shadow-xs group-hover:shadow-md transition-shadow">
            <img
              src="/assets/store/alankars-preview/page-1.png"
              alt="100 Bansuri Alankars PDF workbook cover preview"
              width={64}
              height={91}
              className="w-full h-full object-cover block"
              loading="lazy"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/90 border border-amber-200/80 px-2 py-0.5 rounded-md">
                <BookOpen className="w-3 h-3 text-amber-700 shrink-0" />
                <span>30-Page PDF</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200/90 px-2 py-0.5 rounded-md">
                <span className="font-normal text-slate-600 line-through">
                  {pricing.originalDisplayPrice}
                </span>
                <span className="text-emerald-700 font-black">{pricing.displayPrice}</span>
              </span>
            </div>

            <h3 className="text-sm sm:text-base font-display font-bold text-bamboo-950 leading-snug group-hover:text-amber-900 transition-colors">
              100 Bansuri Alankars Workbook
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
              Build finger speed &amp; breath control in 30 days — 30 printable pages with 6-hole charts, BPM ladders &amp; riyaz log.
            </p>
          </div>
        </div>

        {/* Low-friction sample-first CTA */}
        <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-1 sm:pt-0 border-t sm:border-t-0 border-amber-200/60">
          <span className="text-[11px] font-bold text-rose-700 sm:text-right">
            Save {pricing.discountPercent}% before Jan 1 Midnight
          </span>
          <span className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-bamboo-900 group-hover:bg-amber-800 text-white font-display font-bold text-xs shadow-2xs transition-colors whitespace-nowrap">
            <span>See Free Samples</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Link>
    </aside>
  );
};

export default AlankarsPdfPromoCard;
