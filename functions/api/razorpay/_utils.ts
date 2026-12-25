export interface StoreEnv {
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_BUCKET?: string;
  SUPABASE_PDF_PATH?: string;
  BREVO_API_KEY?: string;
  SENDER_EMAIL?: string;
  SENDER_NAME?: string;
  REPLY_TO_EMAIL?: string;
  EMAIL_ATTACHMENT_NAME?: string;
}

export type StoreCurrency = 'INR' | 'USD';

export interface StorePriceSpec {
  currency: StoreCurrency;
  amount: number;
  displayPrice: string;
  receiptLabel: string;
  receiptHtml: string;
}

export const STORE_PRICING: Record<StoreCurrency, StorePriceSpec> = {
  INR: {
    currency: 'INR',
    amount: 7900,
    displayPrice: '₹79',
    receiptLabel: '₹79 INR',
    receiptHtml: '&#8377;79 INR',
  },
  USD: {
    currency: 'USD',
    amount: 399,
    displayPrice: '$3.99',
    receiptLabel: '$3.99 USD',
    receiptHtml: '$3.99 USD',
  },
};

export const ALANKARS_PRODUCT = {
  id: '100_alankars_pdf',
  name: '100 Bansuri Alankars PDF',
  amountPaise: 7900,
  currency: 'INR',
  defaultBucket: 'pdfs',
  defaultPdfPath: '100-Bansuri-Alankars-FluteSangam.pdf',
  defaultAttachmentName: '100-Bansuri-Alankars-FluteSangam.pdf',
  defaultSenderEmail: 'orders@flutesangam.com',
  defaultReplyToEmail: 'contact@flutesangam.com',
  defaultSenderName: 'FluteSangam',
} as const;

export const TIP_PRODUCT_ID = 'creator_support_tip';

export const TIP_LIMITS: Record<
  StoreCurrency,
  { minMinor: number; maxMinor: number; minLabel: string; maxLabel: string }
> = {
  INR: { minMinor: 2000, maxMinor: 500000, minLabel: '₹20', maxLabel: '₹5,000' },
  USD: { minMinor: 100, maxMinor: 10000, minLabel: '$1', maxLabel: '$100' },
};

export function getCountryFromRequest(request: Request): string | null {
  const raw = request.headers.get('cf-ipcountry')?.trim().toUpperCase();
  if (!raw || raw.length !== 2 || raw === 'XX' || raw === 'T1') {
    return null;
  }
  return raw;
}

export function resolvePriceFromRequest(
  request: Request,
  requestedCurrency?: string
): { price: StorePriceSpec; country: string | null } {
  const country = getCountryFromRequest(request);

  // When Cloudflare provides a verified visitor country, strictly enforce geo-pricing
  if (country) {
    const currency: StoreCurrency = country === 'IN' ? 'INR' : 'USD';
    return { price: STORE_PRICING[currency], country };
  }

  // Fallback when cf-ipcountry is unavailable (e.g., local dev/preview)
  const reqCur = requestedCurrency?.trim().toUpperCase();
  if (reqCur === 'USD') {
    return { price: STORE_PRICING.USD, country: null };
  }
  return { price: STORE_PRICING.INR, country: null };
}

export function isValidProductOrderAmount(currency: string, amount: number): boolean {
  const cur = currency?.trim().toUpperCase();
  if (cur === 'INR') return amount === STORE_PRICING.INR.amount;
  if (cur === 'USD') return amount === STORE_PRICING.USD.amount;
  return false;
}

export function getPriceSpecByCurrency(currency?: string): StorePriceSpec {
  return currency?.trim().toUpperCase() === 'USD' ? STORE_PRICING.USD : STORE_PRICING.INR;
}

export function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function sanitizeText(value: unknown, maxLen = 100): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t<>]/g, ' ').trim().slice(0, maxLen);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  const bytes = new Uint8Array(sig);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function buildRazorpayAuthHeader(keyId: string, keySecret: string): string {
  return `Basic ${btoa(`${keyId}:${keySecret}`)}`;
}

function getSafeSupabaseBaseUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Invalid SUPABASE_URL protocol');
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host === '127.0.0.1' || host === '169.254.169.254') {
    throw new Error('Invalid SUPABASE_URL host');
  }
  return parsed.origin;
}

function encodeStoragePath(objectPath: string): string {
  return objectPath
    .split('/')
    .map((segment) => encodeURIComponent(segment.trim()))
    .filter(Boolean)
    .join('/');
}

export async function fetchPrivatePdfBase64(env: StoreEnv): Promise<string> {
  const rawUrl = env.SUPABASE_URL?.trim();
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!rawUrl || !serviceKey) {
    throw new Error('Supabase storage environment variables are missing');
  }

  const baseUrl = getSafeSupabaseBaseUrl(rawUrl);
  const bucket = encodeURIComponent((env.SUPABASE_BUCKET || ALANKARS_PRODUCT.defaultBucket).trim());
  const pdfPath = encodeStoragePath(env.SUPABASE_PDF_PATH || ALANKARS_PRODUCT.defaultPdfPath);

  if (!bucket || !pdfPath || pdfPath.includes('..')) {
    throw new Error('Invalid storage bucket or PDF path');
  }

  const storageHeaders: Record<string, string> = {
    apikey: serviceKey,
  };
  if (!serviceKey.startsWith('sb_secret_')) {
    storageHeaders.Authorization = `Bearer ${serviceKey}`;
  }

  const res = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${pdfPath}`, {
    method: 'GET',
    headers: storageHeaders,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch PDF from private storage (status ${res.status})`);
  }

  const pdfBuffer = await res.arrayBuffer();
  if (!pdfBuffer.byteLength) {
    throw new Error('Fetched PDF file is empty');
  }

  return arrayBufferToBase64(pdfBuffer);
}

export async function sendAlankarsPdfEmail(
  env: StoreEnv,
  params: {
    email: string;
    name?: string;
    paymentId: string;
    orderId: string;
    currency?: string;
    amount?: number;
  }
): Promise<void> {
  const brevoApiKey = env.BREVO_API_KEY?.trim();
  if (!brevoApiKey) {
    throw new Error('BREVO_API_KEY is missing');
  }

  const rawSenderEmail = (env.SENDER_EMAIL || '').trim();
  const senderEmail =
    !rawSenderEmail || rawSenderEmail.toLowerCase() === 'flutesangam@gmail.com'
      ? ALANKARS_PRODUCT.defaultSenderEmail
      : rawSenderEmail;
  const replyToEmail = (env.REPLY_TO_EMAIL || ALANKARS_PRODUCT.defaultReplyToEmail).trim();
  const senderName = (env.SENDER_NAME || ALANKARS_PRODUCT.defaultSenderName).trim();
  const attachmentName = (env.EMAIL_ATTACHMENT_NAME || ALANKARS_PRODUCT.defaultAttachmentName).trim();

  console.log(`[Store Email] Preparing Brevo send: from=${senderEmail}, replyTo=${replyToEmail}`);

  const pdfBase64 = await fetchPrivatePdfBase64(env);

  const safeName = escapeHtml(params.name?.trim() || 'Flute Learner');
  const safePaymentId = escapeHtml(params.paymentId);
  const safeOrderId = escapeHtml(params.orderId);
  const safeSupportEmail = escapeHtml(replyToEmail);
  const priceSpec = getPriceSpecByCurrency(params.currency);

  const htmlContent = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 24px; background: #fffcf7; border: 1px solid #f5deb3; border-radius: 16px;">
    <div style="border-bottom: 2px solid #d97706; padding-bottom: 14px; margin-bottom: 20px;">
      <h1 style="margin: 0; font-size: 22px; color: #431407;">Thank you for your purchase!</h1>
      <p style="margin: 6px 0 0; font-size: 13px; color: #92400e;">FluteSangam &bull; 100 Bansuri Alankars</p>
    </div>

    <p style="font-size: 15px; line-height: 1.6;">Namaste <strong>${safeName}</strong>,</p>
    <p style="font-size: 14px; line-height: 1.6;">
      Your payment of <strong>${priceSpec.receiptHtml}</strong> has been verified successfully. Your full 30-page workbook (<strong>${escapeHtml(attachmentName)}</strong>) is attached directly to this email.
    </p>

    <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 12px; padding: 14px 16px; margin: 20px 0; font-size: 13px; color: #78350f;">
      <p style="margin: 0 0 6px;"><strong>Order Summary</strong></p>
      <p style="margin: 2px 0;">Product: 100 Bansuri Alankars PDF (60 Beginner + 40 Intermediate)</p>
      <p style="margin: 2px 0;">Amount Paid: ${priceSpec.receiptHtml}</p>
      <p style="margin: 2px 0;">Payment ID: <code>${safePaymentId}</code></p>
      <p style="margin: 2px 0;">Order ID: <code>${safeOrderId}</code></p>
    </div>

    <p style="font-size: 14px; line-height: 1.6;">
      <strong>Quick Riyaz Tip:</strong> Pair this PDF with the free <a href="https://flutesangam.com/tools/tanpura" style="color: #b45309; font-weight: 600;">Online Tanpura</a>, <a href="https://flutesangam.com/tuner" style="color: #b45309; font-weight: 600;">Flute Tuner</a>, and <a href="https://flutesangam.com/tools/metronome" style="color: #b45309; font-weight: 600;">Metronome</a> on FluteSangam for daily practice.
    </p>

    <p style="font-size: 13px; color: #4b5563; line-height: 1.6; margin-top: 24px; border-top: 1px solid #e5e7eb; padding-top: 14px;">
      Need help opening the attachment or want us to resend it? Reply directly or write to <a href="mailto:${safeSupportEmail}" style="color: #b45309; font-weight: 600;">${safeSupportEmail}</a> with your Payment ID above.
    </p>
    <p style="font-size: 12px; color: #6b7280; margin: 12px 0 0;">Happy Riyaz,<br/><strong>FluteSangam Team</strong> &bull; flutesangam.com</p>
  </div>`;

  const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': brevoApiKey,
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      replyTo: {
        name: senderName,
        email: replyToEmail,
      },
      to: [
        {
          email: params.email.trim(),
          name: params.name?.trim() || 'Flute Learner',
        },
      ],
      subject: 'Your 100 Bansuri Alankars PDF - FluteSangam',
      htmlContent,
      attachment: [
        {
          name: attachmentName,
          content: pdfBase64,
        },
      ],
    }),
  });

  if (!brevoRes.ok) {
    const errText = await brevoRes.text().catch(() => '');
    throw new Error(`Brevo email API failed (status ${brevoRes.status}): ${errText.slice(0, 200)}`);
  }
}

export interface RazorpayOrderDetails {
  id: string;
  amount: number;
  currency: string;
  status: string;
  notes?: Record<string, string>;
}

export interface RazorpayPaymentDetails {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  email?: string;
  notes?: Record<string, string>;
}

export async function fetchRazorpayOrder(
  env: StoreEnv,
  orderId: string
): Promise<RazorpayOrderDetails> {
  const keyId = env.RAZORPAY_KEY_ID?.trim();
  const keySecret = env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are missing');
  }
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
    method: 'GET',
    headers: {
      Authorization: buildRazorpayAuthHeader(keyId, keySecret),
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Razorpay order (status ${res.status})`);
  }
  return (await res.json()) as RazorpayOrderDetails;
}

export async function fetchRazorpayPayment(
  env: StoreEnv,
  paymentId: string
): Promise<RazorpayPaymentDetails> {
  const keyId = env.RAZORPAY_KEY_ID?.trim();
  const keySecret = env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are missing');
  }
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: buildRazorpayAuthHeader(keyId, keySecret),
    },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Razorpay payment (status ${res.status})`);
  }
  return (await res.json()) as RazorpayPaymentDetails;
}
