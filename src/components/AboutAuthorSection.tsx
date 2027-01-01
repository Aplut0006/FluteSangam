import React from 'react';
import { User, ArrowRight } from 'lucide-react';
import { AppView } from '../types';

interface AboutAuthorSectionProps {
  onViewChange?: (view: AppView) => void;
  className?: string;
}

export default function AboutAuthorSection({ onViewChange, className = '' }: AboutAuthorSectionProps) {
  const handleFounderClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onViewChange) {
      onViewChange('founder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = '/founder';
    }
  };

  const handleAboutUsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onViewChange) {
      onViewChange('about_us');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.href = '/about';
    }
  };

  return (
    <div 
      aria-label="About the Author"
      className={`bg-gradient-to-br from-amber-50/90 via-white to-bamboo-50/60 rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-3xs relative overflow-hidden my-6 transition-all hover:shadow-xs ${className}`}
    >
      {/* Decorative accent */}
      <div className="absolute top-0 right-0 w-28 h-28 bg-amber-200/20 rounded-full blur-xl pointer-events-none -mr-8 -mt-8"></div>

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4">
        {/* Author Avatar / Badge */}
        <div className="flex-shrink-0 relative">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-amber-400 ring-2 ring-amber-300/40 bg-white shadow-sm flex items-center justify-center p-0.5 sm:p-1">
            <img 
              src="/founder_photo.jpeg" 
              alt="Aplut - Founder & Author" 
              className="w-full h-full object-contain object-top origin-top scale-110 rounded-full"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-amber-500 text-bamboo-950 text-[8px] font-extrabold px-1.5 py-0.5 rounded-md shadow-2xs uppercase tracking-wider flex items-center gap-0.5 border border-amber-300">
            Author
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm sm:text-base font-bold text-bamboo-950 font-display">
              About the Author
            </h4>
            
            <div className="flex items-center gap-1.5">
              <a
                href="/founder"
                onClick={handleFounderClick}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-bamboo-950 bg-amber-200/90 hover:bg-amber-300 px-2.5 py-1 rounded-lg border border-amber-400/80 transition cursor-pointer shadow-3xs"
                title="Read Aplut's Founder story"
              >
                <span>Founder Story</span>
              </a>
              <a
                href="/about"
                onClick={handleAboutUsClick}
                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-bamboo-800 hover:text-bamboo-950 bg-amber-100/90 hover:bg-amber-200 px-2.5 py-1 rounded-lg border border-amber-300/80 transition cursor-pointer shadow-3xs"
                title="Learn more on About Us page"
              >
                <span>About Us</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-700" />
              </a>
            </div>
          </div>

          <p className="text-xs text-gray-700 leading-relaxed font-sans">
            Written and practice-tested by <strong>Aplut</strong>, a software engineer and bansuri practitioner based in Jharkhand, India, who has been learning the bansuri since 2020 and continuously practicing after starting his career as a software engineer. Content is built on direct practice experience and careful research into classical traditions. Because musical lineages and fingering conventions vary, suggestions and corrections are always welcomed via our contact page or at <a href="mailto:contact@flutesangam.com" className="text-amber-800 font-medium underline">contact@flutesangam.com</a>. First-hand instrument experience is identified clearly whenever gear is reviewed.
          </p>
        </div>
      </div>
    </div>
  );
}
