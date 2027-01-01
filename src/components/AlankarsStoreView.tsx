import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Lock,
  CheckCircle2,
  Mail,
  BookOpen,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  ZoomIn,
  X,
  AlertCircle,
  Loader2,
  Music,
  Printer,
  HelpCircle,
  Clock,
  Zap,
} from 'lucide-react';
import { AppView, UserProfile } from '../types';
import { ALANKARS_PDF_PRODUCT, PreviewPageItem } from '../data/storeProducts';
import { useStorePricing } from '../hooks/useStorePricing';
import { useIstCountdown } from '../hooks/useIstCountdown';
import AboutAuthorSection from './AboutAuthorSection';

interface AlankarsStoreViewProps {
  currentUser?: UserProfile | null;
  onViewChange?: (view: AppView) => void;
}

interface PurchaseReceipt {
  paymentId: string;
  orderId: string;
  email: string;
  emailSent: boolean;
  receiptLabel?: string;
  message?: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.getElementById('razorpay-checkout-js');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const UNLOCKED_PAGES = ALANKARS_PDF_PRODUCT.previewPages.filter(
  (p): p is PreviewPageItem & { imageUrl: string } => p.isUnlocked && Boolean(p.imageUrl)
);

export const AlankarsStoreView: React.FC<AlankarsStoreViewProps> = ({
  currentUser,
  onViewChange,
}) => {
  const pricing = useStorePricing();
  const countdown = useIstCountdown();
  const [buyerName, setBuyerName] = useState(currentUser?.displayName || '');
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || '');
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [lightboxPage, setLightboxPage] = useState<(PreviewPageItem & { imageUrl: string }) | null>(null);
  const [lightboxActiveNum, setLightboxActiveNum] = useState<number>(UNLOCKED_PAGES[0]?.pageNumber ?? 1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<PurchaseReceipt | null>(null);
  const [copiedPaymentId, setCopiedPaymentId] = useState(false);

  const checkoutCardRef = useRef<HTMLDivElement>(null);
  const roadmapSectionRef = useRef<HTMLElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const lightboxScrollRef = useRef<HTMLDivElement>(null);
  const lightboxPageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    if (currentUser?.email && !buyerEmail) {
      setBuyerEmail(currentUser.email);
    }
    if (currentUser?.displayName && !buyerName) {
      setBuyerName(currentUser.displayName);
    }
  }, [currentUser?.email, currentUser?.displayName]);

  // Lock background scroll, support Escape key, and jump to clicked page inside scrollable reader
  useEffect(() => {
    if (!lightboxPage) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setLightboxActiveNum(lightboxPage.pageNumber);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPage(null);
    };
    window.addEventListener('keydown', onKeyDown);

    // Jump straight to the clicked page once mounted
    const targetNum = lightboxPage.pageNumber;
    const rafId = window.requestAnimationFrame(() => {
      const container = lightboxScrollRef.current;
      const targetEl = lightboxPageRefs.current[targetNum];
      if (!container || !targetEl) return;
      if (targetNum === UNLOCKED_PAGES[0]?.pageNumber) {
        container.scrollTop = 0;
      } else {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxPage]);

  const scrollLightboxToPage = (pageNumber: number) => {
    const targetEl = lightboxPageRefs.current[pageNumber];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setLightboxActiveNum(pageNumber);
    }
  };

  const handleLightboxScroll = () => {
    const container = lightboxScrollRef.current;
    if (!container) return;
    const containerTop = container.getBoundingClientRect().top;
    let closestPage = UNLOCKED_PAGES[0]?.pageNumber ?? 1;
    let smallestDist = Number.POSITIVE_INFINITY;

    for (const p of UNLOCKED_PAGES) {
      const el = lightboxPageRefs.current[p.pageNumber];
      if (!el) continue;
      const dist = Math.abs(el.getBoundingClientRect().top - containerTop - 24);
      if (dist < smallestDist) {
        smallestDist = dist;
        closestPage = p.pageNumber;
      }
    }
    if (closestPage !== lightboxActiveNum) {
      setLightboxActiveNum(closestPage);
    }
  };

  const scrollToCheckout = () => {
    checkoutCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      emailInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const scrollToRoadmap = () => {
    roadmapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopyPaymentId = (paymentId: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(paymentId).catch(() => {});
    }
    setCopiedPaymentId(true);
    setTimeout(() => setCopiedPaymentId(false), 2000);
  };

  const handleNav = (e: React.MouseEvent, view: AppView) => {
    if (onViewChange && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      onViewChange(view);
    }
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = buyerEmail.trim().toLowerCase();
    const trimmedName = buyerName.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address—we will send your PDF directly there.');
      emailInputRef.current?.focus();
      return;
    }

    setIsProcessing(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setErrorMsg('Could not load Razorpay checkout. Please check your internet connection and try again.');
        setIsProcessing(false);
        return;
      }

      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          name: trimmedName,
          currency: pricing.currency,
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData?.success || !orderData?.orderId || !orderData?.keyId) {
        setErrorMsg(
          orderData?.error ||
            'Unable to start checkout right now. Please try again in a moment or contact contact@flutesangam.com.'
        );
        setIsProcessing(false);
        return;
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'FluteSangam',
        description: `${ALANKARS_PDF_PRODUCT.headline} (${ALANKARS_PDF_PRODUCT.totalPages} Pages)`,
        image: '/flutesangam_icon_compressed.png',
        order_id: orderData.orderId,
        prefill: {
          name: trimmedName || undefined,
          email: trimmedEmail,
        },
        notes: {
          product: ALANKARS_PDF_PRODUCT.id,
          buyerEmail: trimmedEmail,
        },
        theme: {
          color: '#b45309',
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        handler: async (paymentResponse: {
          razorpay_order_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                email: trimmedEmail,
                name: trimmedName,
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData?.success) {
              setReceipt({
                paymentId: verifyData.paymentId || paymentResponse.razorpay_payment_id || '',
                orderId: verifyData.orderId || paymentResponse.razorpay_order_id || '',
                email: verifyData.email || trimmedEmail,
                emailSent: Boolean(verifyData.emailSent),
                receiptLabel: verifyData.receiptLabel || pricing.receiptLabel,
                message: verifyData.message,
              });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setErrorMsg(
                verifyData?.error ||
                  `Payment verification failed. If money was deducted, please email ${ALANKARS_PDF_PRODUCT.supportEmail} with Payment ID ${paymentResponse.razorpay_payment_id || ''}.`
              );
            }
          } catch {
            setErrorMsg(
              `Payment completed, but we could not verify delivery right now. Please email ${ALANKARS_PDF_PRODUCT.supportEmail} with Payment ID ${paymentResponse.razorpay_payment_id || ''}.`
            );
          } finally {
            setIsProcessing(false);
          }
        },
      });

      razorpay.on('payment.failed', (resp) => {
        setErrorMsg(resp?.error?.description || 'Payment was not completed. No amount has been charged.');
        setIsProcessing(false);
      });

      razorpay.open();
    } catch {
      setErrorMsg('Something went wrong while connecting to payment services. Please try again.');
      setIsProcessing(false);
    }
  };

  const activePreview = UNLOCKED_PAGES[activePreviewIdx] || UNLOCKED_PAGES[0];

  const handlePrevPreview = () => {
    setActivePreviewIdx((prev) => (prev === 0 ? UNLOCKED_PAGES.length - 1 : prev - 1));
  };

  const handleNextPreview = () => {
    setActivePreviewIdx((prev) => (prev === UNLOCKED_PAGES.length - 1 ? 0 : prev + 1));
  };

  const supportMailtoHref = receipt
    ? `mailto:${ALANKARS_PDF_PRODUCT.supportEmail}?subject=${encodeURIComponent(
        `Alankars PDF Delivery Help — ${receipt.paymentId}`
      )}&body=${encodeURIComponent(
        `Hi FluteSangam Team,\n\nI purchased the 100 Bansuri Alankars PDF (${receipt.receiptLabel || pricing.receiptLabel}) but did not receive the email.\n\nEmail used: ${receipt.email}\nPayment ID: ${receipt.paymentId}\nOrder ID: ${receipt.orderId}\n\nPlease resend the PDF.\n\nThank you!`
      )}`
    : `mailto:${ALANKARS_PDF_PRODUCT.supportEmail}`;

  return (
    <div className="max-w-6xl mx-auto py-3 sm:py-8 px-1 sm:px-4 space-y-6 sm:space-y-12" id="alankars-store-page">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="px-2 sm:px-0 text-[11px] sm:text-xs font-semibold text-bamboo-800/80 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        <Link to="/" onClick={(e) => handleNav(e, 'home')} className="hover:text-amber-700 transition shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3 h-3 text-bamboo-400 shrink-0" />
        <Link to="/learn/alankaras" onClick={(e) => handleNav(e, 'learn_alankaras')} className="hover:text-amber-700 transition shrink-0">
          Alankars
        </Link>
        <ChevronRight className="w-3 h-3 text-bamboo-400 shrink-0" />
        <span className="text-bamboo-950 font-bold truncate" aria-current="page">
          100 Bansuri Alankars PDF
        </span>
      </nav>

      {/* Post-Payment Success Screen */}
      {receipt && (
        <section
          aria-live="polite"
          className="bg-gradient-to-br from-emerald-50 via-white to-amber-50/70 rounded-3xl border-2 border-emerald-300 shadow-lg p-6 sm:p-10 space-y-6"
          id="purchase-success-card"
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2 flex-1">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                Payment Successful &bull; {receipt.receiptLabel || pricing.receiptLabel}
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-black text-bamboo-950 leading-tight">
                {receipt.emailSent
                  ? 'Your PDF has been sent to your email!'
                  : 'Payment Confirmed — Email Support Ready'}
              </h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed max-w-2xl">
                {receipt.emailSent ? (
                  <>
                    We have emailed <strong>{ALANKARS_PDF_PRODUCT.emailFilename}</strong> ({ALANKARS_PDF_PRODUCT.totalPages} pages, {ALANKARS_PDF_PRODUCT.fileSizeLabel}) to{' '}
                    <strong className="text-bamboo-950 underline decoration-amber-400">{receipt.email}</strong>. Please check your <strong>Inbox</strong> and{' '}
                    <strong>Spam / Promotions</strong> folder.
                  </>
                ) : (
                  receipt.message ||
                  `Your payment succeeded. Please email ${ALANKARS_PDF_PRODUCT.supportEmail} with your Payment ID below and we will send your PDF promptly.`
                )}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 bg-white rounded-2xl border border-emerald-200/80 p-4 sm:p-5">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                Razorpay Payment ID
              </span>
              <div className="flex items-center gap-2">
                <code className="text-xs sm:text-sm font-mono font-bold text-bamboo-950 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg break-all">
                  {receipt.paymentId}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyPaymentId(receipt.paymentId)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-bamboo-50 hover:bg-bamboo-100 text-bamboo-900 border border-bamboo-200 transition cursor-pointer shrink-0"
                >
                  {copiedPaymentId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedPaymentId ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">
                Order ID
              </span>
              <code className="inline-block text-xs sm:text-sm font-mono font-semibold text-gray-700 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg break-all">
                {receipt.orderId}
              </code>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 border-t border-emerald-100">
            <p className="text-xs sm:text-sm text-gray-600">
              Not received within 5 minutes? Please mail{' '}
              <a href={supportMailtoHref} className="font-bold text-amber-800 underline hover:text-amber-950">
                {ALANKARS_PDF_PRODUCT.supportEmail}
              </a>{' '}
              with your Payment ID above.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={supportMailtoHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-bamboo-800 hover:bg-bamboo-900 text-white font-bold text-xs transition shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                Mail Support
              </a>
              <Link
                to="/tools/tanpura"
                onClick={(e) => handleNav(e, 'tanpura')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs border border-amber-300 transition"
              >
                <Music className="w-3.5 h-3.5" />
                Open Tanpura Drone
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Hero Product & Offer Checkout Section */}
      <section className="rounded-3xl border-2 border-amber-300/90 shadow-xl overflow-hidden bg-white">
        {/* Top Offer Ribbon */}
        <div className="bg-gradient-to-r from-[#2b1407] via-[#4d240c] to-[#2b1407] text-amber-100 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] sm:text-xs font-bold tracking-wide text-center">
          <span className="inline-flex items-center gap-1 bg-rose-600 text-white px-2.5 py-0.5 rounded uppercase tracking-wider text-[10px] sm:text-[11px]">
            <Zap className="w-3 h-3 fill-amber-300 text-amber-300 shrink-0" />
            {pricing.saleLabel} &bull; {pricing.discountPercent}% Off
          </span>
          <span className="inline-flex items-center gap-1.5 bg-black/35 border border-amber-400/40 px-2.5 py-0.5 rounded text-white">
            <Clock className="w-3 h-3 text-rose-400 shrink-0" />
            <span className="text-amber-200">Ends Jan 1 (12 AM IST):</span>
            <span className="font-mono tabular-nums font-black text-amber-300">
              {countdown.expired ? 'Offer Ended' : `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`}
            </span>
          </span>
          <span className="hidden md:inline text-amber-500/70">&bull;</span>
          <span>
            <span className="line-through text-amber-200/70 mr-1">{pricing.originalDisplayPrice}</span>
            <strong className="text-white">{pricing.displayPrice}</strong> ({pricing.perExercise})
          </span>
          <span className="hidden lg:inline text-amber-500/70">&bull;</span>
          <span className="hidden sm:inline text-emerald-300">Instant Email Delivery</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left: Crisp Printed Workbook Visual */}
          <div className="lg:col-span-5 bg-gradient-to-br from-amber-50 via-[#fff5e4] to-orange-50/70 p-4 sm:p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-amber-200/80">
            <button
              type="button"
              onClick={() => setLightboxPage(UNLOCKED_PAGES[0])}
              className="group relative w-full max-w-[168px] sm:max-w-[230px] lg:max-w-[290px] rounded-xl overflow-hidden shadow-xl sm:shadow-2xl border-2 border-amber-300 bg-white transition-transform duration-300 hover:-translate-y-1 hover:shadow-amber-900/20 cursor-pointer block"
              aria-label={`Preview all ${UNLOCKED_PAGES.length} free sample pages starting at Page 1`}
            >
              <img
                src="/assets/store/alankars-preview/page-1.png"
                alt="100 Bansuri Alankars PDF Page 1 preview"
                className="w-full h-auto object-contain block"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bamboo-950/90 via-bamboo-950/55 to-transparent p-2 sm:p-3 flex items-center justify-between gap-1 text-white">
                <span className="text-[10px] sm:text-[11px] font-bold">{UNLOCKED_PAGES.length} Free Pages</span>
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black bg-amber-400 text-bamboo-950 px-1.5 sm:px-2 py-0.5 rounded-md group-hover:bg-amber-300 transition shrink-0">
                  <ZoomIn className="w-3 h-3" /> Preview
                </span>
              </div>
            </button>

            <div className="mt-3.5 sm:mt-5 grid grid-cols-2 gap-2 w-full max-w-[300px] lg:max-w-[290px]">
              <div className="bg-white/90 border border-amber-200 rounded-xl p-2 sm:p-2.5 text-center shadow-3xs">
                <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block">Bonus #1</span>
                <span className="text-[10px] sm:text-[11px] font-bold text-bamboo-950 leading-tight block">6-Hole Fingering Chart</span>
              </div>
              <div className="bg-white/90 border border-amber-200 rounded-xl p-2 sm:p-2.5 text-center shadow-3xs">
                <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block">Bonus #2</span>
                <span className="text-[10px] sm:text-[11px] font-bold text-bamboo-950 leading-tight block">30-Day Riyaz Log</span>
              </div>
            </div>
          </div>

          {/* Right: Title, Highlights & Attractive Checkout Box */}
          <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 space-y-4 sm:space-y-5 flex flex-col justify-center">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1">
                  FluteSangam Official Workbook
                </span>
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                  Print-Ready PDF &bull; {ALANKARS_PDF_PRODUCT.fileSizeLabel}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-display font-black text-bamboo-950 tracking-tight leading-tight">
                {ALANKARS_PDF_PRODUCT.headline}
              </h1>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {ALANKARS_PDF_PRODUCT.subtitle}
              </p>
            </div>

            {/* Key Specs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-center">
                <span className="text-xl font-display font-black text-bamboo-950 block leading-none">100</span>
                <span className="text-[11px] text-gray-600 font-semibold mt-1 block">Unique Alankars</span>
              </div>
              <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 text-center">
                <span className="text-xl font-display font-black text-emerald-900 block leading-none">60+40</span>
                <span className="text-[11px] text-gray-600 font-semibold mt-1 block">Beg. + Interm.</span>
              </div>
              <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-center">
                <span className="text-xl font-display font-black text-bamboo-950 block leading-none">{ALANKARS_PDF_PRODUCT.totalPages}</span>
                <span className="text-[11px] text-gray-600 font-semibold mt-1 block">PDF Pages</span>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl p-3 text-center shadow-sm">
                <div className="flex items-baseline justify-center gap-1 leading-none">
                  <span className="text-xs font-bold text-amber-100/85 line-through">{pricing.originalDisplayPrice}</span>
                  <span className="text-xl font-display font-black">{pricing.displayPrice}</span>
                </div>
                <span className="text-[11px] text-amber-50 font-bold mt-1 block">{pricing.discountPercent}% Off &bull; Flash Sale</span>
              </div>
            </div>

            {/* What's Inside Checklist */}
            <ul className="grid sm:grid-cols-2 gap-2 text-xs sm:text-sm text-gray-700">
              {ALANKARS_PDF_PRODUCT.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* High-Contrast Offer Checkout Box */}
            <div
              ref={checkoutCardRef}
              className="bg-gradient-to-br from-[#fff8ec] via-amber-50/90 to-orange-50/80 border-2 border-amber-400 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm"
              id="alankars-checkout-box"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded">
                      <Zap className="w-2.5 h-2.5 fill-amber-700 text-amber-700 shrink-0" />
                      {pricing.saleLabel} &bull; {pricing.discountPercent}% Off
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-white bg-rose-600 px-2 py-0.5 rounded font-mono tabular-nums">
                      <Clock className="w-2.5 h-2.5 shrink-0" />
                      <span className="font-sans normal-case font-bold">Ends Jan 1 (12 AM IST):</span>
                      <span>{countdown.expired ? 'Offer Ended' : `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`}</span>
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                    <span className="text-lg sm:text-xl font-display font-bold text-gray-500 line-through leading-none">{pricing.originalDisplayPrice}</span>
                    <span className="text-3xl sm:text-4xl font-display font-black text-bamboo-950 leading-none">{pricing.displayPrice}</span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                      {pricing.currency} &bull; One-Time Payment
                    </span>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-bamboo-900 bg-white border border-amber-200 px-2.5 py-1 rounded-lg shadow-3xs">
                    <Mail className="w-3.5 h-3.5 text-amber-700" /> Sent straight to your email
                  </span>
                  <span className="text-[10px] text-gray-600 font-medium block mt-1">
                    No subscription &bull; Print anytime
                  </span>
                </div>
              </div>

              <form onSubmit={handlePurchase} className="space-y-3" data-clarity-mask="true">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="buyer-name-input" className="block text-[11px] font-bold text-bamboo-950 uppercase tracking-wider mb-1">
                      Your Name (optional)
                    </label>
                    <input
                      id="buyer-name-input"
                      type="text"
                      autoComplete="name"
                      placeholder="e.g. Rohan Sharma"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="buyer-email-input" className="block text-[11px] font-bold text-bamboo-950 uppercase tracking-wider mb-1">
                      Email to Receive PDF *
                    </label>
                    <input
                      ref={emailInputRef}
                      id="buyer-email-input"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@gmail.com"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 text-xs font-medium" role="alert">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isProcessing}
                  id="purchase-alankars-pdf-btn"
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-600 hover:from-amber-700 hover:via-orange-700 hover:to-amber-700 disabled:opacity-70 text-white font-display font-black text-sm sm:text-base shadow-lg hover:shadow-xl transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Opening Secure Checkout...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-5 h-5" />
                      Get All 100 Alankars PDF — {pricing.displayPrice}
                    </>
                  )}
                </button>
              </form>

              <p className="text-[11px] text-gray-600 text-center leading-relaxed">
                Secured by <strong>Razorpay</strong> &bull; {pricing.paymentMethodsNote}
              </p>
              <p className="text-[10px] text-gray-500 text-center leading-relaxed -mt-2">
                By purchasing, you agree to our{' '}
                <Link to="/terms-of-service" className="underline hover:text-bamboo-900 font-medium">Terms</Link>,{' '}
                <Link to="/terms-of-service#refund-policy" className="underline hover:text-bamboo-900 font-medium">No-Refund Policy</Link>{' '}
                (final once sent), and{' '}
                <Link to="/privacy-policy" className="underline hover:text-bamboo-900 font-medium">Privacy Policy</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Look-Inside Preview Section */}
      <section className="space-y-4 sm:space-y-6" id="pdf-preview-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-amber-700 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Look Inside Before You Buy
            </span>
            <h2 className="text-xl sm:text-3xl font-display font-black text-bamboo-950">
              Free Sample Preview (Pages {UNLOCKED_PAGES.map((p) => p.pageNumber).join(', ')})
            </h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Tap any preview page to zoom to full A4 clarity. The remaining {ALANKARS_PDF_PRODUCT.totalPages - UNLOCKED_PAGES.length} pages are unlocked in your complete {ALANKARS_PDF_PRODUCT.totalPages}-page PDF after purchase.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={scrollToRoadmap}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-bold text-xs transition cursor-pointer"
            >
              Curriculum Roadmap ↓
            </button>
            <button
              type="button"
              onClick={scrollToCheckout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-bamboo-900 to-amber-900 hover:from-bamboo-800 hover:to-amber-800 text-white font-bold text-xs transition cursor-pointer shadow-sm"
            >
              Unlock All {ALANKARS_PDF_PRODUCT.totalPages} Pages — {pricing.displayPrice}
            </button>
          </div>
        </div>

        {/* Active Preview Viewer */}
        <div className="bg-white rounded-3xl border border-amber-200/80 shadow-sm p-3 sm:p-6 space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-gray-100 pb-2.5 sm:pb-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 shrink-0">
                  Page {activePreview.pageNumber} of {ALANKARS_PDF_PRODUCT.totalPages}
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-amber-800 truncate">
                  {activePreview.section}
                </span>
              </div>
              <h3 className="text-sm sm:text-lg font-bold text-bamboo-950 mt-1 leading-snug">
                {activePreview.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-gray-600 line-clamp-1 sm:line-clamp-none">{activePreview.subtitle}</p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {UNLOCKED_PAGES.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrevPreview}
                  className="p-1.5 sm:p-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-bamboo-900 transition cursor-pointer"
                  aria-label="Previous preview page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxPage(activePreview)}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-bamboo-900 text-[11px] sm:text-xs font-bold transition cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" /> Full Size
              </button>
              {UNLOCKED_PAGES.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextPreview}
                  className="p-1.5 sm:p-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-bamboo-900 transition cursor-pointer"
                  aria-label="Next preview page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-b from-amber-50/40 to-stone-100/70 rounded-2xl p-2.5 sm:p-6 border border-amber-100">
            <button
              type="button"
              onClick={() => setLightboxPage(activePreview)}
              className="w-full max-w-[245px] sm:max-w-[460px] lg:max-w-[680px] mx-auto rounded-xl overflow-hidden shadow-md sm:shadow-lg border border-gray-200 bg-white cursor-zoom-in block relative"
            >
              <img
                src={activePreview.imageUrl}
                alt={`Preview of page ${activePreview.pageNumber}: ${activePreview.title}`}
                className="w-full h-auto object-contain block select-none"
                draggable={false}
              />
              <span className="sm:hidden absolute bottom-2 right-2 inline-flex items-center gap-1 bg-bamboo-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                <ZoomIn className="w-3 h-3" /> Tap to zoom
              </span>
            </button>
          </div>

          {/* Unlocked Page Switcher Tabs */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2.5">
            {UNLOCKED_PAGES.map((page, idx) => {
              const isActive = idx === activePreviewIdx;
              return (
                <button
                  key={page.pageNumber}
                  type="button"
                  onClick={() => setActivePreviewIdx(idx)}
                  className={`rounded-xl p-1.5 sm:p-2.5 border transition cursor-pointer flex flex-col sm:flex-row items-center gap-1 sm:gap-2.5 text-center sm:text-left ${
                    isActive
                      ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/30 shadow-xs'
                      : 'bg-gray-50/70 border-gray-200 hover:border-amber-300 hover:bg-amber-50/40'
                  }`}
                >
                  <div className="w-8 sm:w-10 shrink-0 rounded border border-gray-200 overflow-hidden bg-white">
                    <img
                      src={page.imageUrl}
                      alt={`Thumbnail page ${page.pageNumber}`}
                      className="w-full h-auto object-contain block"
                      draggable={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-bold text-bamboo-950 block whitespace-nowrap">
                      <span className="sm:hidden">P.{page.pageNumber}</span>
                      <span className="hidden sm:inline">Page {page.pageNumber}</span>
                    </span>
                    <span className="hidden sm:block text-[10px] text-gray-600 line-clamp-2 leading-snug">{page.section}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Complete 30-Page Map: Horizontal swipe strip on mobile, full grid on tablet/desktop */}
        <div className="space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base sm:text-lg font-display font-bold text-bamboo-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-700 shrink-0" />
              All {ALANKARS_PDF_PRODUCT.totalPages} Pages Overview
            </h3>
            <span className="text-[10px] sm:text-[11px] font-semibold text-gray-600 shrink-0">
              {UNLOCKED_PAGES.length} Free &bull; {ALANKARS_PDF_PRODUCT.totalPages - UNLOCKED_PAGES.length} Locked
            </span>
          </div>

          <p className="sm:hidden text-[11px] font-medium text-amber-800/90 flex items-center justify-between px-0.5">
            <span>Swipe horizontally to browse all {ALANKARS_PDF_PRODUCT.totalPages} pages &rarr;</span>
            <button
              type="button"
              onClick={scrollToRoadmap}
              className="underline font-bold text-bamboo-900 cursor-pointer"
            >
              Skip to Roadmap
            </button>
          </p>

          <div className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:snap-none sm:grid sm:grid-cols-4 lg:grid-cols-5 sm:gap-3">
            {ALANKARS_PDF_PRODUCT.previewPages.map((page) => {
              if (page.isUnlocked && page.imageUrl) {
                const idx = UNLOCKED_PAGES.findIndex((u) => u.pageNumber === page.pageNumber);
                return (
                  <button
                    key={page.pageNumber}
                    type="button"
                    onClick={() => {
                      if (idx >= 0) setActivePreviewIdx(idx);
                      setLightboxPage(page as PreviewPageItem & { imageUrl: string });
                    }}
                    className="w-[118px] sm:w-auto shrink-0 snap-start bg-white rounded-xl sm:rounded-2xl border-2 border-emerald-300 hover:border-emerald-500 p-2 sm:p-2.5 text-left shadow-xs hover:shadow-md transition flex flex-col gap-1.5 sm:gap-2 cursor-pointer group"
                  >
                    <div className="relative rounded-md sm:rounded-lg overflow-hidden border border-gray-200 aspect-[1239/1754] bg-white w-full">
                      <img
                        src={page.imageUrl}
                        alt={`Page ${page.pageNumber} preview`}
                        className="w-full h-full object-contain block"
                        draggable={false}
                      />
                      <span className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 bg-emerald-600 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                        Preview
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] sm:text-xs font-bold text-bamboo-950 block">Page {page.pageNumber}</span>
                      <span className="text-[9px] sm:text-[10px] text-gray-600 line-clamp-2 leading-tight">{page.title}</span>
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={page.pageNumber}
                  type="button"
                  onClick={scrollToCheckout}
                  className="w-[118px] sm:w-auto shrink-0 snap-start bg-stone-50 rounded-xl sm:rounded-2xl border border-stone-200 hover:border-amber-400 p-2 sm:p-2.5 text-left transition flex flex-col gap-1.5 sm:gap-2 cursor-pointer group"
                  aria-label={`Page ${page.pageNumber} is locked. Click to purchase PDF.`}
                >
                  <div className="relative rounded-md sm:rounded-lg overflow-hidden border border-dashed border-stone-300 aspect-[1239/1754] bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-200/70 flex flex-col items-center justify-center p-1.5 sm:p-2 text-center w-full">
                    <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/90 border border-stone-300 flex items-center justify-center shadow-xs mb-1 sm:mb-1.5 group-hover:bg-amber-100 group-hover:border-amber-400 transition">
                      <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-stone-600 group-hover:text-amber-800" />
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold text-stone-700 uppercase tracking-wide">
                      Locked
                    </span>
                    <span className="text-[8px] sm:text-[9px] text-stone-500 mt-0.5 leading-tight">
                      In Full PDF
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] sm:text-xs font-bold text-stone-800 block">Page {page.pageNumber}</span>
                    <span className="text-[9px] sm:text-[10px] text-gray-500 line-clamp-2 leading-tight">{page.title}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curriculum Roadmap Table */}
      <section
        ref={roadmapSectionRef}
        id="curriculum-roadmap"
        className="scroll-mt-20 bg-white rounded-3xl border border-amber-200/80 shadow-sm p-4 sm:p-8 space-y-4 sm:space-y-5"
      >
        <div className="space-y-1">
          <h2 className="text-lg sm:text-2xl font-display font-black text-bamboo-950">
            Curriculum Roadmap — All 100 Unique Alankars
          </h2>
          <p className="text-xs sm:text-sm text-gray-600">
            Organized progressively across 9 structured modules from foundational Shuddha scales to intermediate paltas, Komal/Tivra thaats, and ornaments.
          </p>
        </div>

        {/* Mobile Stacked Module List (zero horizontal scroll) */}
        <div className="sm:hidden divide-y divide-amber-100 rounded-2xl border border-amber-200/70 overflow-hidden bg-white">
          {ALANKARS_PDF_PRODUCT.modules.map((mod) => (
            <div key={mod.code} className="p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-black text-white bg-bamboo-900 px-2 py-0.5 rounded-md shrink-0">
                    {mod.code}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-bamboo-900 whitespace-nowrap">
                    {mod.range}
                  </span>
                </div>
                <span
                  className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md shrink-0 ${
                    mod.level === 'Beginner'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {mod.level}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-0.5">
                <p className="text-xs font-semibold text-gray-800 leading-snug">{mod.title}</p>
                <span className="text-[10px] font-medium text-gray-500 whitespace-nowrap shrink-0">{mod.bpm}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet & Desktop Table */}
        <div className="hidden sm:block overflow-x-auto rounded-2xl border border-amber-200/70">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-bamboo-900 text-white">
              <tr>
                <th className="px-4 py-3 font-bold">Module</th>
                <th className="px-4 py-3 font-bold">Focus Area</th>
                <th className="px-4 py-3 font-bold">Alankars</th>
                <th className="px-4 py-3 font-bold">Target BPM</th>
                <th className="px-4 py-3 font-bold">Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100">
              {ALANKARS_PDF_PRODUCT.modules.map((mod) => (
                <tr key={mod.code} className="hover:bg-amber-50/50 transition">
                  <td className="px-4 py-3 font-mono font-bold text-bamboo-950">{mod.code}</td>
                  <td className="px-4 py-3 font-medium text-gray-800">{mod.title}</td>
                  <td className="px-4 py-3 font-mono text-gray-700 whitespace-nowrap">{mod.range}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{mod.bpm}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${
                        mod.level === 'Beginner'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {mod.level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#2b1407] to-[#5a2b0d] text-white rounded-2xl p-5 sm:p-6 shadow-md">
          <div className="flex items-start gap-3">
            <Printer className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-extrabold text-white text-base">Ready to transform your daily riyaz?</p>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-0.5">All {ALANKARS_PDF_PRODUCT.totalPages} printable pages, 100 alankars &amp; the 30-Day Practice Log — <span className="line-through text-amber-200/70">{pricing.originalDisplayPrice}</span> <strong className="text-amber-300">{pricing.displayPrice} one-time</strong> ({pricing.discountPercent}% off {pricing.saleLabel}). <strong className="text-rose-200 font-mono tabular-nums">Ends Jan 1, 12 AM IST ({countdown.expired ? 'Offer Ended' : `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`})</strong></p>
            </div>
          </div>
          <button
            type="button"
            onClick={scrollToCheckout}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-bamboo-950 font-display font-black text-xs sm:text-sm transition shadow-md shrink-0 cursor-pointer"
          >
            Get Complete PDF — {pricing.displayPrice}
          </button>
        </div>
      </section>

      {/* Quick FAQ */}
      <section className="bg-white rounded-3xl border border-amber-200/80 shadow-sm p-5 sm:p-8 space-y-4">
        <h2 className="text-xl font-display font-bold text-bamboo-950 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-amber-700" />
          Frequently Asked Questions
        </h2>
        <div className="grid md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
            <h3 className="font-bold text-bamboo-950">How will I receive the PDF after paying?</h3>
            <p className="text-gray-600 leading-relaxed">
              Immediately after your Razorpay payment is verified, <strong>{ALANKARS_PDF_PRODUCT.emailFilename}</strong> is sent as an email attachment to the address you entered.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
            <h3 className="font-bold text-bamboo-950">What if I don&apos;t see the email?</h3>
            <p className="text-gray-600 leading-relaxed">
              Check your <strong>Spam</strong> or <strong>Promotions</strong> folder first. If it hasn&apos;t arrived within 5 minutes, email{' '}
              <a href={`mailto:${ALANKARS_PDF_PRODUCT.supportEmail}`} className="font-bold text-amber-800 underline">
                {ALANKARS_PDF_PRODUCT.supportEmail}
              </a>{' '}
              with your Razorpay Payment ID and we&apos;ll resend it right away.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
            <h3 className="font-bold text-bamboo-950">Which flute scales does this work for?</h3>
            <p className="text-gray-600 leading-relaxed">
              Every exercise is written in universal Sargam notation and includes a standard 6-hole Hindustani Bansuri fingering chart—so it works identically on C Middle, E Bass, G Bass, or any 6-hole bamboo/PVC bansuri.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
            <h3 className="font-bold text-bamboo-950">Can I print it for my music stand?</h3>
            <p className="text-gray-600 leading-relaxed">
              Yes! The PDF is cleanly formatted for both mobile/tablet reading and personal home printing—including a dedicated 30-Day Riyaz Practice Log on Page {ALANKARS_PDF_PRODUCT.totalPages}.
            </p>
          </div>
        </div>
      </section>

      <AboutAuthorSection onViewChange={onViewChange} />

      {/* Full-Size Scrollable Multi-Page Preview Reader (All 6 Free Sample Pages) */}
      {lightboxPage &&
        typeof document !== 'undefined' &&
        createPortal(
          (() => {
            const activeMeta =
              UNLOCKED_PAGES.find((p) => p.pageNumber === lightboxActiveNum) || lightboxPage;
            const activeOrder = UNLOCKED_PAGES.findIndex(
              (p) => p.pageNumber === activeMeta.pageNumber
            );
            return (
              <div
                className="fixed inset-x-0 top-14 sm:top-16 bottom-[max(4.5rem,calc(4rem+env(safe-area-inset-bottom,0px)))] md:bottom-0 z-[1005] bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
                role="dialog"
                aria-modal="true"
                aria-label={`Free sample preview reader (${UNLOCKED_PAGES.length} pages)`}
                onClick={() => setLightboxPage(null)}
              >
                <div
                  className="relative bg-white rounded-xl sm:rounded-2xl max-w-4xl w-full h-full sm:h-auto sm:max-h-full overflow-hidden shadow-2xl border border-amber-200/80 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Sticky Header with Active Page Info & Quick-Jump Tabs */}
                  <div className="px-3 py-2 sm:px-4 sm:py-3 border-b border-amber-200 bg-amber-50 shrink-0 space-y-1.5 sm:space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-bamboo-950 truncate">
                          Sample {activeOrder + 1} of {UNLOCKED_PAGES.length} &bull; Page {activeMeta.pageNumber} of {ALANKARS_PDF_PRODUCT.totalPages}
                        </p>
                        <p className="text-[10px] sm:text-[11px] text-gray-600 truncate">
                          {activeMeta.title} &bull; Scroll to view all {UNLOCKED_PAGES.length} free pages
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLightboxPage(null)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 text-xs font-bold cursor-pointer shrink-0 shadow-2xs"
                        aria-label="Close preview"
                      >
                        <X className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="sm:hidden">Close</span>
                      </button>
                    </div>

                    {/* Quick-jump pills for all unlocked pages */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {UNLOCKED_PAGES.map((p) => {
                        const isCurrent = p.pageNumber === activeMeta.pageNumber;
                        return (
                          <button
                            key={p.pageNumber}
                            type="button"
                            onClick={() => scrollLightboxToPage(p.pageNumber)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition whitespace-nowrap shrink-0 cursor-pointer border ${
                              isCurrent
                                ? 'bg-bamboo-900 text-white border-bamboo-900 shadow-xs'
                                : 'bg-white text-bamboo-900 border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            Page {p.pageNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Vertically Scrollable Stack of All 6 Free Preview Pages */}
                  <div
                    ref={lightboxScrollRef}
                    onScroll={handleLightboxScroll}
                    className="overflow-y-auto overflow-x-hidden p-2.5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6 bg-stone-200/90 flex-1 min-h-0 space-y-4 sm:space-y-6 overscroll-contain touch-pan-y touch-pinch-zoom"
                  >
                    {UNLOCKED_PAGES.map((page, idx) => (
                      <div
                        key={page.pageNumber}
                        ref={(el) => {
                          lightboxPageRefs.current[page.pageNumber] = el;
                        }}
                        className="mx-auto w-full max-w-[760px] scroll-mt-3 space-y-1.5 sm:space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 px-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-600 text-white shrink-0">
                              Page {page.pageNumber}
                            </span>
                            <span className="text-[11px] sm:text-xs font-bold text-stone-800 truncate">
                              {page.title}
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold text-stone-600 shrink-0">
                            {idx + 1}/{UNLOCKED_PAGES.length}
                          </span>
                        </div>
                        <img
                          src={page.imageUrl}
                          alt={`Full preview of page ${page.pageNumber}: ${page.title}`}
                          className="w-full h-auto object-contain block rounded-lg shadow-lg border border-gray-300 bg-white select-none"
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          draggable={false}
                        />
                      </div>
                    ))}

                    {/* End-of-Sample CTA */}
                    <div className="mx-auto w-full max-w-[760px] bg-gradient-to-br from-[#2b1407] to-[#5a2b0d] text-white rounded-2xl p-4 sm:p-6 text-center space-y-2.5 sm:space-y-3 shadow-lg">
                      <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-300">
                        End of Free Preview ({UNLOCKED_PAGES.length} of {ALANKARS_PDF_PRODUCT.totalPages} Pages)
                      </p>
                      <h3 className="text-base sm:text-xl font-display font-black leading-snug">
                        Want the remaining {ALANKARS_PDF_PRODUCT.totalPages - UNLOCKED_PAGES.length} pages &amp; all 100 Alankars?
                      </h3>
                      <p className="text-xs sm:text-sm text-amber-100/90 max-w-lg mx-auto">
                        Get the complete print-ready PDF emailed instantly — <span className="line-through text-amber-200/70">{pricing.originalDisplayPrice}</span>{' '}
                        <strong className="text-amber-300">{pricing.displayPrice} one-time</strong>.{' '}
                        <strong className="text-rose-200">New Year Flash Sale ends Jan 1 night 12:00 AM IST ({countdown.expired ? 'Offer Ended' : `${countdown.hours}:${countdown.minutes}:${countdown.seconds}`})!</strong>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxPage(null);
                          setTimeout(() => scrollToCheckout(), 120);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-bamboo-950 font-display font-black text-xs sm:text-sm transition shadow-md cursor-pointer"
                      >
                        Unlock All {ALANKARS_PDF_PRODUCT.totalPages} Pages — {pricing.displayPrice}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })(),
          document.body
        )}
    </div>
  );
};

export default AlankarsStoreView;
