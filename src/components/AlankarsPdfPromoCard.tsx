import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
      onViewChange('store_alankars_pdf');
    }
  };

  return (
    <aside
      aria-label="100 Bansuri Alankars PDF Workbook"
      className="rounded-2xl border border-amber-200 bg-gradient-to-br from-[#fffdf9] via-amber-50/60 to-orange-50/40 shadow-xs hover:border-amber-400 hover:shadow-sm transition-all"
    >
      <Link
        to={ALANKARS_PDF_PRODUCT.slug}
        onClick={handleClick}
        className="group flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 p-4 sm:p-5 text-left"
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
                <span>{contextLabel || 'Printable PDF'}</span>
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                {pricing.displayPrice}
                <span className="ml-1 font-normal text-slate-400 line-through">
                  {pricing.originalDisplayPrice}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                <Clock className="w-2.5 h-2.5 shrink-0" />
                <span>{pricing.saleUrgencyShort}</span>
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
          <span className="text-[11px] font-semibold text-rose-700 sm:text-right">
            Hurry — ends tomorrow (Jan 1)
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
