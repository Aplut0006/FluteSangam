import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Coffee, X, ShieldCheck, CheckCircle2, AlertCircle, Loader2, Heart } from 'lucide-react';
import { useStorePricing } from '../hooks/useStorePricing';

interface TipModalContextValue {
  openTipModal: (defaultAmount?: number) => void;
  closeTipModal: () => void;
}

const TipModalContext = createContext<TipModalContextValue>({
  openTipModal: () => {},
  closeTipModal: () => {},
});

export const useTipModal = () => useContext(TipModalContext);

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

interface TipReceipt {
  paymentId: string;
  displayAmount: string;
}

export const TipModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pricing = useStorePricing();
  const isUsd = pricing.isUsd;
  const presets = isUsd ? [2, 5, 10] : [29, 49, 99];
  const minAmount = isUsd ? 1 : 20;
  const maxAmount = isUsd ? 100 : 5000;
  const symbol = isUsd ? '$' : '₹';

  const [isOpen, setIsOpen] = useState(false);
  const [amountInput, setAmountInput] = useState<string>('49');
  const [supporterName, setSupporterName] = useState('');
  const [supporterNote, setSupporterNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState<TipReceipt | null>(null);

  useEffect(() => {
    if (isOpen && !receipt) {
      setAmountInput(isUsd ? '5' : '49');
    }
  }, [isUsd, isOpen, receipt]);

  const openTipModal = useCallback(
    (defaultAmount?: number) => {
      setErrorMsg('');
      setReceipt(null);
      setIsProcessing(false);
      if (typeof defaultAmount === 'number' && defaultAmount >= minAmount && defaultAmount <= maxAmount) {
        setAmountInput(String(defaultAmount));
      } else {
        setAmountInput(isUsd ? '5' : '49');
      }
      setIsOpen(true);
    },
    [isUsd, minAmount, maxAmount]
  );

  const closeTipModal = useCallback(() => {
    if (!isProcessing) {
      setIsOpen(false);
    }
  }, [isProcessing]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isProcessing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const numericAmount = Number(amountInput.trim());
    if (!Number.isFinite(numericAmount) || numericAmount < minAmount || numericAmount > maxAmount) {
      setErrorMsg(`Please enter an amount between ${symbol}${minAmount} and ${symbol}${maxAmount}.`);
      return;
    }

    setIsProcessing(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setErrorMsg('Could not load Razorpay checkout. Please check your connection and try again.');
        setIsProcessing(false);
        return;
      }

      const orderRes = await fetch('/api/razorpay/create-tip-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountMajor: numericAmount,
          currency: pricing.currency,
          name: supporterName.trim(),
          note: supporterNote.trim(),
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData?.success || !orderData?.orderId || !orderData?.keyId) {
        setErrorMsg(orderData?.error || 'Could not start support checkout right now. Please try again.');
        setIsProcessing(false);
        return;
      }

      const razorpay = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || pricing.currency,
        name: 'FluteSangam',
        description: 'Support FluteSangam (Creator Tip)',
        image: '/flutesangam_icon_compressed.png',
        order_id: orderData.orderId,
        prefill: {
          name: supporterName.trim() || undefined,
        },
        notes: {
          product: 'creator_support_tip',
          note: supporterNote.trim(),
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
            const verifyRes = await fetch('/api/razorpay/verify-tip', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData?.success) {
              setReceipt({
                paymentId: verifyData.paymentId || paymentResponse.razorpay_payment_id || '',
                displayAmount: verifyData.displayAmount || `${symbol}${numericAmount}`,
              });
            } else {
              setErrorMsg(
                verifyData?.error ||
                  `Thank you! We could not confirm your tip immediately (Ref: ${paymentResponse.razorpay_payment_id || ''}).`
              );
            }
          } catch {
            setErrorMsg(
              `Payment completed, but verification timed out (Ref: ${paymentResponse.razorpay_payment_id || ''}).`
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
      setErrorMsg('Something went wrong connecting to Razorpay. Please try again.');
      setIsProcessing(false);
    }
  };

  const parsedPreview = Number(amountInput);
  const validPreview = Number.isFinite(parsedPreview) && parsedPreview >= minAmount && parsedPreview <= maxAmount;

  return (
    <TipModalContext.Provider value={{ openTipModal, closeTipModal }}>
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-[1200] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-tip-modal-title"
          onClick={closeTipModal}
        >
          <div
            className="bg-white rounded-3xl border border-amber-200 shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            data-clarity-mask="true"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#fff8ec] to-amber-50/90 border-b border-amber-200/80 px-5 py-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300/80 text-amber-800 flex items-center justify-center shrink-0">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="support-tip-modal-title" className="text-base sm:text-lg font-display font-bold text-bamboo-950 leading-tight">
                    Support FluteSangam
                  </h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Optional creator tip to keep lessons &amp; tools free
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeTipModal}
                disabled={isProcessing}
                aria-label="Close support dialog"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-amber-100/70 transition cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {receipt ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-display font-bold text-bamboo-950">
                    Thank you so much!
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Your generous support of <strong className="text-bamboo-950">{receipt.displayAmount}</strong> helps keep FluteSangam notations and practice tools 100% free for every learner.
                  </p>
                </div>
                {receipt.paymentId && (
                  <p className="text-[11px] font-mono text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 inline-block">
                    Ref: {receipt.paymentId}
                  </p>
                )}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-bamboo-900 hover:bg-bamboo-800 text-white font-bold text-sm transition cursor-pointer"
                  >
                    Back to Practice
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
                {/* Suggested amount chips */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-bamboo-900 block">
                    Choose an amount ({pricing.currency})
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {presets.map((amt) => {
                      const active = Number(amountInput) === amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setAmountInput(String(amt));
                            setErrorMsg('');
                          }}
                          className={`py-2.5 px-3 rounded-xl font-display font-bold text-sm border transition cursor-pointer ${
                            active
                              ? 'bg-amber-600 border-amber-700 text-white shadow-xs'
                              : 'bg-amber-50/70 border-amber-200 text-bamboo-950 hover:bg-amber-100 hover:border-amber-400'
                          }`}
                        >
                          {symbol}{amt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom amount */}
                <div className="space-y-1">
                  <label htmlFor="tip-custom-amount" className="block text-[11px] font-bold uppercase tracking-wider text-gray-600">
                    Or enter any amount (min {symbol}{minAmount})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-500 text-sm">
                      {symbol}
                    </span>
                    <input
                      id="tip-custom-amount"
                      type="number"
                      min={minAmount}
                      max={maxAmount}
                      step={isUsd ? '0.5' : '1'}
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setErrorMsg('');
                      }}
                      className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-white border border-amber-300 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-amber-500/35 focus:border-amber-600"
                    />
                  </div>
                </div>

                {/* Optional name & note */}
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="tip-supporter-name" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Name (optional)
                    </label>
                    <input
                      id="tip-supporter-name"
                      type="text"
                      maxLength={80}
                      placeholder="Your name"
                      value={supporterName}
                      onChange={(e) => setSupporterName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="tip-supporter-note" className="block text-[11px] font-semibold text-gray-600 mb-1">
                      Short note (optional)
                    </label>
                    <input
                      id="tip-supporter-note"
                      type="text"
                      maxLength={160}
                      placeholder="Favorite song or wish"
                      value={supporterNote}
                      onChange={(e) => setSupporterNote(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-2.5 text-xs font-medium" role="alert">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 disabled:opacity-70 text-white font-display font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Opening Razorpay...
                    </>
                  ) : (
                    <>
                      <Heart className="w-4 h-4" />
                      Send {validPreview ? `${symbol}${parsedPreview}` : 'Support'} Tip
                    </>
                  )}
                </button>

                <p className="text-[10px] text-gray-500 text-center leading-relaxed flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>
                    Secured by Razorpay &bull; Voluntary creator tip (not a tax-exempt donation)
                  </span>
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </TipModalContext.Provider>
  );
};

export default TipModalProvider;
