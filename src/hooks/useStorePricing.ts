import { useEffect, useState } from 'react';
import { ALANKARS_PDF_PRODUCT, StoreCurrency } from '../data/storeProducts';

export interface StorePricingState {
  currency: StoreCurrency;
  amount: number;
  displayPrice: string;
  originalDisplayPrice: string;
  discountPercent: number;
  saleLabel: string;
  saleShortLabel: string;
  saleUrgencyLabel: string;
  saleUrgencyShort: string;
  receiptLabel: string;
  perAlankarShort: string;
  perAlankarLong: string;
  perExercise: string;
  paymentMethodsNote: string;
  country: string | null;
  isUsd: boolean;
  ready: boolean;
}

const SESSION_CACHE_KEY = 'fs_store_pricing_v2';

const PRICING_BY_CURRENCY: Record<StoreCurrency, Omit<StorePricingState, 'country' | 'ready'>> = {
  INR: {
    currency: 'INR',
    amount: ALANKARS_PDF_PRODUCT.pricing.INR.amount,
    displayPrice: ALANKARS_PDF_PRODUCT.pricing.INR.displayPrice,
    originalDisplayPrice: ALANKARS_PDF_PRODUCT.pricing.INR.originalDisplayPrice,
    discountPercent: ALANKARS_PDF_PRODUCT.sale.discountPercent,
    saleLabel: ALANKARS_PDF_PRODUCT.sale.label,
    saleShortLabel: ALANKARS_PDF_PRODUCT.sale.shortLabel,
    saleUrgencyLabel: ALANKARS_PDF_PRODUCT.sale.urgencyLabel,
    saleUrgencyShort: ALANKARS_PDF_PRODUCT.sale.urgencyShort,
    receiptLabel: ALANKARS_PDF_PRODUCT.pricing.INR.receiptLabel,
    perAlankarShort: '₹0.49 / Alankar',
    perAlankarLong: 'Less than ₹0.50 per Alankar',
    perExercise: 'Just ₹0.49 per exercise',
    paymentMethodsNote:
      'Pay with UPI, GPay, PhonePe, Paytm, Cards or NetBanking. Your PDF is emailed automatically right after payment.',
    isUsd: false,
  },
  USD: {
    currency: 'USD',
    amount: ALANKARS_PDF_PRODUCT.pricing.USD.amount,
    displayPrice: ALANKARS_PDF_PRODUCT.pricing.USD.displayPrice,
    originalDisplayPrice: ALANKARS_PDF_PRODUCT.pricing.USD.originalDisplayPrice,
    discountPercent: ALANKARS_PDF_PRODUCT.sale.discountPercent,
    saleLabel: ALANKARS_PDF_PRODUCT.sale.label,
    saleShortLabel: ALANKARS_PDF_PRODUCT.sale.shortLabel,
    saleUrgencyLabel: ALANKARS_PDF_PRODUCT.sale.urgencyLabel,
    saleUrgencyShort: ALANKARS_PDF_PRODUCT.sale.urgencyShort,
    receiptLabel: ALANKARS_PDF_PRODUCT.pricing.USD.receiptLabel,
    perAlankarShort: '$0.025 / Alankar',
    perAlankarLong: 'Just 2.5¢ per Alankar',
    perExercise: 'Just 2.5¢ per exercise',
    paymentMethodsNote:
      'Pay securely with International Credit or Debit Cards (Visa, Mastercard, Amex). Your PDF is emailed automatically right after payment.',
    isUsd: true,
  },
};

let memoryCache: { currency: StoreCurrency; country: string | null } | null = null;
let inflightPromise: Promise<{ currency: StoreCurrency; country: string | null }> | null = null;

function buildState(currency: StoreCurrency, country: string | null, ready: boolean): StorePricingState {
  return {
    ...PRICING_BY_CURRENCY[currency],
    country,
    ready,
  };
}

function readCachedPricing(): { currency: StoreCurrency; country: string | null } | null {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { currency?: string; country?: string | null; ts?: number };
    if (
      (parsed.currency === 'INR' || parsed.currency === 'USD') &&
      typeof parsed.ts === 'number' &&
      Date.now() - parsed.ts < 30 * 60 * 1000
    ) {
      memoryCache = { currency: parsed.currency, country: parsed.country ?? null };
      return memoryCache;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveCachedPricing(currency: StoreCurrency, country: string | null) {
  memoryCache = { currency, country };
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SESSION_CACHE_KEY,
      JSON.stringify({ currency, country, ts: Date.now() })
    );
  } catch {
    // Ignore storage errors
  }
}

export function useStorePricing(): StorePricingState {
  const [state, setState] = useState<StorePricingState>(() => buildState('INR', null, false));

  useEffect(() => {
    const cached = readCachedPricing();
    if (cached) {
      setState(buildState(cached.currency, cached.country, true));
      return;
    }

    let cancelled = false;
    if (!inflightPromise) {
      inflightPromise = fetch('/api/razorpay/pricing', { cache: 'no-store' })
        .then(async (res) => {
          if (!res.ok) throw new Error('pricing fetch failed');
          const data = (await res.json()) as { currency?: string; country?: string | null };
          const currency: StoreCurrency = data.currency === 'USD' ? 'USD' : 'INR';
          const country = typeof data.country === 'string' ? data.country : null;
          saveCachedPricing(currency, country);
          return { currency, country };
        })
        .catch(() => {
          // Safe fallback if API is unreachable
          return { currency: 'INR' as StoreCurrency, country: null };
        })
        .finally(() => {
          inflightPromise = null;
        });
    }

    inflightPromise.then(({ currency, country }) => {
      if (!cancelled) {
        setState(buildState(currency, country, true));
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export default useStorePricing;
