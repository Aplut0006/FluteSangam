import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, SlidersHorizontal, X } from 'lucide-react';

export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  advertising: boolean;
  updatedAt: number;
}

const STORAGE_KEY = 'flutesangam_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'flutesangam:open-cookie-settings';

function readSavedPreferences(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.advertising !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      analytics: parsed.analytics,
      advertising: parsed.advertising,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

function applyGoogleConsent(prefs: CookiePreferences): void {
  const win = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  const consentPayload = {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.advertising ? 'granted' : 'denied',
    ad_user_data: prefs.advertising ? 'granted' : 'denied',
    ad_personalization: prefs.advertising ? 'granted' : 'denied',
  };

  if (typeof win.gtag === 'function') {
    win.gtag('consent', 'update', consentPayload);
  } else if (Array.isArray(win.dataLayer)) {
    win.dataLayer.push(['consent', 'update', consentPayload]);
  }
}

const EEA_UK_CH_TIMEZONES = new Set([
  'Europe/Amsterdam', 'Europe/Andorra', 'Europe/Athens', 'Europe/Berlin',
  'Europe/Bratislava', 'Europe/Brussels', 'Europe/Bucharest', 'Europe/Budapest',
  'Europe/Busingen', 'Europe/Copenhagen', 'Europe/Dublin', 'Europe/Gibraltar',
  'Europe/Guernsey', 'Europe/Helsinki', 'Europe/Isle_of_Man', 'Europe/Jersey',
  'Europe/Lisbon', 'Europe/Ljubljana', 'Europe/London', 'Europe/Luxembourg',
  'Europe/Madrid', 'Europe/Malta', 'Europe/Monaco', 'Europe/Nicosia',
  'Europe/Oslo', 'Europe/Paris', 'Europe/Prague', 'Europe/Riga', 'Europe/Rome',
  'Europe/San_Marino', 'Europe/Sofia', 'Europe/Stockholm', 'Europe/Tallinn',
  'Europe/Vaduz', 'Europe/Vatican', 'Europe/Vienna', 'Europe/Vilnius',
  'Europe/Warsaw', 'Europe/Zagreb', 'Europe/Zurich',
  'Atlantic/Azores', 'Atlantic/Canary', 'Atlantic/Faroe',
  'Atlantic/Madeira', 'Atlantic/Reykjavik',
]);

interface GoogleCmpWindow {
  __tcfapi?: (
    command: string,
    version: number,
    callback: (tcData: { gdprApplies?: boolean } | null, success: boolean) => void
  ) => void;
  googlefc?: {
    showRevocationMessage?: () => void;
  };
}

function isLikelyEeaUkChVisitor(): boolean {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Boolean(tz && EEA_UK_CH_TIMEZONES.has(tz));
  } catch {
    return false;
  }
}

function isGoogleCmpPresentInDom(): boolean {
  try {
    return Boolean(
      document.querySelector('.fc-consent-root, .fc-dialog-container, iframe[name="googlefcPresent"]')
    );
  } catch {
    return false;
  }
}

export function openCookieSettings(): void {
  if (typeof window === 'undefined') return;
  const win = window as unknown as GoogleCmpWindow;
  if (
    (isLikelyEeaUkChVisitor() || isGoogleCmpPresentInDom()) &&
    typeof win.googlefc?.showRevocationMessage === 'function'
  ) {
    win.googlefc.showRevocationMessage();
    return;
  }
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}

export function hasAdvertisingConsent(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = readSavedPreferences();
  return saved ? saved.advertising : true;
}

export default function CookieConsentBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [advertisingEnabled, setAdvertisingEnabled] = useState(true);

  const persistPreferences = useCallback((analytics: boolean, advertising: boolean) => {
    const prefs: CookiePreferences = {
      essential: true,
      analytics,
      advertising,
      updatedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota or private-mode errors
    }
    applyGoogleConsent(prefs);
    setAnalyticsEnabled(analytics);
    setAdvertisingEnabled(advertising);
    setShowCustomize(false);
    setIsVisible(false);
  }, []);

  useEffect(() => {
    const saved = readSavedPreferences();
    if (saved) {
      applyGoogleConsent(saved);
      setAnalyticsEnabled(saved.analytics);
      setAdvertisingEnabled(saved.advertising);
      return;
    }

    // Avoid showing a duplicate banner where Google's certified European regulations CMP runs
    if (isLikelyEeaUkChVisitor()) {
      return;
    }

    // Slight delay after initial paint so banner never competes with LCP/FCP
    const timer = window.setTimeout(() => {
      if (isGoogleCmpPresentInDom()) return;

      const win = window as unknown as GoogleCmpWindow;
      if (typeof win.__tcfapi === 'function') {
        let settled = false;
        const fallback = window.setTimeout(() => {
          if (!settled && !isGoogleCmpPresentInDom()) {
            settled = true;
            setIsVisible(true);
          }
        }, 400);

        win.__tcfapi('getTCData', 2, (tcData, success) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(fallback);
          if (success && tcData?.gdprApplies) return;
          if (!isGoogleCmpPresentInDom()) setIsVisible(true);
        });
        return;
      }

      setIsVisible(true);
    }, 1500);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      const saved = readSavedPreferences();
      if (saved) {
        setAnalyticsEnabled(saved.analytics);
        setAdvertisingEnabled(saved.advertising);
      }
      setShowCustomize(true);
      setIsVisible(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpen);
  }, []);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Cookie preferences"
      role="dialog"
      aria-live="polite"
      className="fixed bottom-3 left-3 right-3 sm:left-5 sm:right-auto sm:bottom-5 sm:max-w-md z-[1002] rounded-2xl border border-amber-300/90 bg-[#fffdf8]/98 backdrop-blur-md shadow-2xl p-4 sm:p-5 text-bamboo-950"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4 text-amber-800" aria-hidden="true" />
          </div>
          <h2 className="text-sm font-display font-bold text-bamboo-950">
            Cookie Preferences
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setIsVisible(false)}
          aria-label="Dismiss cookie banner"
          className="p-1 rounded-lg text-gray-500 hover:text-bamboo-950 hover:bg-amber-100/70 transition cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-gray-700">
        We use essential cookies to keep FluteSangam working smoothly, plus optional cookies for analytics (Google Analytics &amp; Clarity) and advertising. Read our{' '}
        <Link
          to="/privacy-policy"
          onClick={() => setIsVisible(false)}
          className="font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-950"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {showCustomize && (
        <div className="mt-3 space-y-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 p-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-bold text-bamboo-950">Essential Cookies</p>
              <p className="text-[11px] text-gray-600">Sign-in, preferences, and core security.</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded shrink-0">
              Always On
            </span>
          </div>

          <label className="flex items-center justify-between gap-3 pt-2 border-t border-amber-200/60 cursor-pointer">
            <div>
              <p className="font-bold text-bamboo-950">Analytics</p>
              <p className="text-[11px] text-gray-600">Helps us improve lessons and practice tools.</p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="w-4 h-4 accent-amber-700 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 pt-2 border-t border-amber-200/60 cursor-pointer">
            <div>
              <p className="font-bold text-bamboo-950">Advertising</p>
              <p className="text-[11px] text-gray-600">Allows Google to show relevant ads.</p>
            </div>
            <input
              type="checkbox"
              checked={advertisingEnabled}
              onChange={(e) => setAdvertisingEnabled(e.target.checked)}
              className="w-4 h-4 accent-amber-700 cursor-pointer shrink-0"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {showCustomize ? (
          <>
            <button
              type="button"
              onClick={() => persistPreferences(analyticsEnabled, advertisingEnabled)}
              className="flex-1 min-w-[120px] px-3 py-2 rounded-xl bg-bamboo-900 hover:bg-amber-800 text-white text-xs font-bold transition cursor-pointer"
            >
              Save Preferences
            </button>
            <button
              type="button"
              onClick={() => persistPreferences(false, false)}
              className="px-3 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold transition cursor-pointer"
            >
              Reject All
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => persistPreferences(true, true)}
              className="flex-1 min-w-[100px] px-3 py-2 rounded-xl bg-bamboo-900 hover:bg-amber-800 text-white text-xs font-bold transition cursor-pointer"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => persistPreferences(false, false)}
              className="px-3 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold transition cursor-pointer"
            >
              Reject Non-Essential
            </button>
            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-amber-900 hover:bg-amber-100/80 text-xs font-bold transition cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customize</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
