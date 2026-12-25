import {
  ALANKARS_PRODUCT,
  StoreEnv,
  buildRazorpayAuthHeader,
  isValidEmail,
  jsonResponse,
  resolvePriceFromRequest,
  sanitizeText,
} from './_utils';

interface CreateOrderRequest {
  email?: string;
  name?: string;
  currency?: string;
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
          error: 'Payment gateway is not configured yet. Please contact contact@flutesangam.com.',
        },
        503
      );
    }

    let body: CreateOrderRequest = {};
    try {
      body = (await context.request.json()) as CreateOrderRequest;
    } catch {
      return jsonResponse({ success: false, error: 'Invalid JSON request body.' }, 400);
    }

    const email = sanitizeText(body.email, 254).toLowerCase();
    const name = sanitizeText(body.name, 100);

    if (!isValidEmail(email)) {
      return jsonResponse(
        { success: false, error: 'Please enter a valid email address to receive your PDF.' },
        400
      );
    }

    const { price, country } = resolvePriceFromRequest(context.request, body.currency);
    const receipt = `fs_alankars_${Date.now().toString(36)}`;

    const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: buildRazorpayAuthHeader(keyId, keySecret),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: price.amount,
        currency: price.currency,
        receipt,
        notes: {
          product: ALANKARS_PRODUCT.id,
          productName: ALANKARS_PRODUCT.name,
          buyerEmail: email,
          buyerName: name || 'Flute Learner',
          country: country || 'unknown',
          currency: price.currency,
        },
      }),
    });

    if (!razorpayRes.ok) {
      const errText = await razorpayRes.text().catch(() => '');
      console.error(
        `[Store Create Order Error] status=${razorpayRes.status} currency=${price.currency} body=${errText.slice(0, 200)}`
      );
      return jsonResponse(
        { success: false, error: 'Unable to initialize payment order. Please try again.' },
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
      displayPrice: price.displayPrice,
      keyId,
    });
  } catch {
    return jsonResponse(
      { success: false, error: 'Something went wrong while creating the payment order.' },
      500
    );
  }
};
