import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { AppView } from '../types';
import { ALANKARS_PDF_PRODUCT } from '../data/storeProducts';
import { useStorePricing } from '../hooks/useStorePricing';

const DISMISS_KEY = 'fs_sale_bar_dismissed_v1';

interface SaleAnnouncementBarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
}

export const SaleAnnouncementBar: React.FC<SaleAnnouncementBarProps> = ({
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
      // Ignore storage access errors
    }
  }, []);

  // Hide when dismissed or when already viewing the PDF store page
  if (dismissed || currentView === 'store_alankars_pdf') {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
  };

  const handleNavigate = (e: React.MouseEvent) => {
    if (!e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onViewChange('store_alankars_pdf');
    }
  };

  return (
    <div
      role="region"
      aria-label="Christmas and New Year Sale Announcement"
      id="sale-announcement-bar"
      className="relative w-full bg-gradient-to-r from-[#2c1306] via-[#4a2009] to-[#2c1306] text-amber-50 border-b border-amber-400/40"
    >
      <div className="max-w-(--breakpoint-2xl) mx-auto px-2.5 sm:px-6 lg:px-8 py-2 pr-9 sm:pr-10 flex items-center justify-center">
        <Link
          to={ALANKARS_PDF_PRODUCT.slug}
          onClick={handleNavigate}
          className="group inline-flex items-center justify-center gap-1.5 sm:gap-2.5 text-[11px] sm:text-xs font-medium leading-tight text-center min-w-0 hover:text-white transition-colors"
        >
          <span className="hidden sm:inline font-bold text-amber-300 whitespace-nowrap shrink-0">
            {pricing.saleLabel}:
          </span>
          <span className="sm:hidden font-bold text-amber-300 whitespace-nowrap shrink-0">
            {pricing.saleShortLabel}:
          </span>
          <span className="whitespace-nowrap text-amber-50/95">
            Alankars Workbook
          </span>
          <span className="inline-flex items-baseline gap-1 whitespace-nowrap shrink-0">
            <span className="line-through text-amber-200/70">
              {pricing.originalDisplayPrice}
            </span>
            <strong className="text-yellow-300 font-black">
              {pricing.displayPrice}
            </strong>
          </span>
          <span className="shrink-0 inline-flex items-center gap-0.5 sm:gap-1 px-2 py-0.5 rounded-md bg-amber-400/95 group-hover:bg-yellow-300 text-bamboo-950 font-bold text-[10px] sm:text-[11px] whitespace-nowrap transition-colors">
            <span className="sm:hidden">View</span>
            <span className="hidden sm:inline">View PDF</span>
            <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss sale announcement"
        id="dismiss-sale-bar-btn"
        className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-amber-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default SaleAnnouncementBar;
