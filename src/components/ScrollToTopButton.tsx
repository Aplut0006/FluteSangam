import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

interface ScrollToTopButtonProps {
  isHidden?: boolean;
}

export default function ScrollToTopButton({ isHidden = false }: ScrollToTopButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = window.innerHeight;
      const totalScrollable = scrollHeight - clientHeight;
      // Show button only when user has scrolled down to at least half the scrollable height of the page
      const halfPageThreshold = totalScrollable > 0 ? Math.max(300, totalScrollable / 2) : 300;

      if (window.scrollY >= halfPageThreshold) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });
    window.addEventListener('resize', toggleVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', toggleVisibility);
      window.removeEventListener('resize', toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (isHidden || !isVisible) return null;

  return (
    <button
      id="scroll-to-top-button"
      onClick={scrollToTop}
      title="Scroll back to top"
      aria-label="Scroll to top of page"
      className="fixed left-4 md:left-6 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-6 z-[1001] flex items-center justify-center p-3 rounded-full bg-white hover:bg-amber-50 text-bamboo-900 border border-amber-300 shadow-xl backdrop-blur-md transition-all duration-200 cursor-pointer group hover:scale-110 active:scale-95"
    >
      <ArrowUp className="w-5 h-5 text-bamboo-800 group-hover:-translate-y-0.5 transition-transform" />
      <span className="sr-only">Scroll to top</span>
    </button>
  );
}
