import {
  StoreCurrency,
  StoreEnv,
  TIP_LIMITS,
  TIP_PRODUCT_ID,
  buildRazorpayAuthHeader,
  getCountryFromRequest,
  isValidEmail,
  jsonResponse,
  sanitizeText,
} from './_utils';

interface CreateTipOrderRequest {
  amountMajor?: number | string;
  currency?: string;
  name?: string;
  email?: string;
  note?: string;
}

function resolveTipCurrency(request: Request, requestedCurrency?: string): {
  currency: StoreCurrency;
  country: string | null;
} {
  const country = getCountryFromRequest(request);
  if (country) {
    return { currency: country === 'IN' ? 'INR' : 'USD', country };
  }
  const reqCur = requestedCurrency?.trim().toUpperCase();
  return { currency: reqCur === 'USD' ? 'USD' : 'INR', country: null };
}

export const onRequestPost = async (context: {
  request: Request;
  env: StoreEnv;
}): Promise<Response> => {
  try {
    const keyId = context.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = context.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return jsonResponse(
        {
          success: false,
          error: 'Tip checkout is temporarily unavailable. Please try again shortly.',
        },
        503
      );
    }

    let body: CreateTipOrderRequest = {};
    try {
      body = (await context.request.json()) as CreateTipOrderRequest;
    } catch {
      return jsonResponse({ success: false, error: 'Invalid JSON request body.' }, 400);
    }

    const { currency, country } = resolveTipCurrency(context.request, body.currency);
    const limits = TIP_LIMITS[currency];

    const parsedMajor =
      typeof body.amountMajor === 'number'
        ? body.amountMajor
        : typeof body.amountMajor === 'string'
          ? Number(body.amountMajor.trim())
          : NaN;

    if (!Number.isFinite(parsedMajor)) {
      return jsonResponse({ success: false, error: 'Please enter a valid support amount.' }, 400);
    }

    const amountMinor = Math.round(parsedMajor * 100);
    if (!Number.isInteger(amountMinor) || amountMinor < limits.minMinor || amountMinor > limits.maxMinor) {
      return jsonResponse(
        {
          success: false,
          error: `Please choose an amount between ${limits.minLabel} and ${limits.maxLabel}.`,
        },
        400
      );
    }

    const supporterName = sanitizeText(body.name, 80);
    const supporterNote = sanitizeText(body.note, 160);
    const rawEmail = sanitizeText(body.email, 254).toLowerCase();
    const supporterEmail = rawEmail && isValidEmail(rawEmail) ? rawEmail : '';

    if (rawEmail && !supporterEmail) {
      return jsonResponse(
        { success: false, error: 'Please enter a valid email address or leave it blank.' },
        400
      );
    }

    const receipt = `fs_tip_${Date.now().toString(36)}`;
    const notes: Record<string, string> = {
      product: TIP_PRODUCT_ID,
      productName: 'FluteSangam Creator Support Tip',
      supporterName: supporterName || 'Flute Learner',
      country: country || 'unknown',
      currency,
    };
    if (supporterEmail) notes.supporterEmail = supporterEmail;
    if (supporterNote) notes.note = supporterNote;

    const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: buildRazorpayAuthHeader(keyId, keySecret),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountMinor,
        currency,
        receipt,
        notes,
      }),
    });

    if (!razorpayRes.ok) {
      const errText = await razorpayRes.text().catch(() => '');
      console.error(
        `[Tip Create Order Error] status=${razorpayRes.status} currency=${currency} body=${errText.slice(0, 200)}`
      );
      return jsonResponse(
        { success: false, error: 'Unable to start support checkout right now. Please try again.' },
        502
      );
    }

    const order = (await razorpayRes.json()) as {
      id: string;
      amount: number;
      currency: string;
    };

    return jsonResponse({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch {
    return jsonResponse(
      { success: false, error: 'Something went wrong while creating the support order.' },
      500
    );
  }
};
