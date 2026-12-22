import {
  StoreEnv,
  TIP_LIMITS,
  TIP_PRODUCT_ID,
  fetchRazorpayOrder,
  fetchRazorpayPayment,
  hmacSha256Hex,
  jsonResponse,
  sanitizeText,
  timingSafeEqualStr,
} from './_utils';

interface VerifyTipRequest {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
}

export const onRequestPost = async (context: {
  request: Request;
  env: StoreEnv;
}): Promise<Response> => {
  try {
    const keySecret = context.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return jsonResponse(
        { success: false, error: 'Support verification is temporarily unavailable.' },
        503
      );
    }

    let body: VerifyTipRequest = {};
    try {
      body = (await context.request.json()) as VerifyTipRequest;
    } catch {
      return jsonResponse({ success: false, error: 'Invalid request payload.' }, 400);
    }

    const orderId = sanitizeText(body.razorpay_order_id, 100);
    const paymentId = sanitizeText(body.razorpay_payment_id, 100);
    const signature = sanitizeText(body.razorpay_signature, 200);

    if (!orderId || !paymentId || !signature) {
      return jsonResponse(
        { success: false, error: 'Missing required payment verification details.' },
        400
      );
    }

    if (!/^order_[A-Za-z0-9]+$/.test(orderId) || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
      return jsonResponse({ success: false, error: 'Invalid payment identifier format.' }, 400);
    }

    const expectedSignature = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
    if (!timingSafeEqualStr(expectedSignature.toLowerCase(), signature.toLowerCase())) {
      return jsonResponse({ success: false, error: 'Invalid payment signature.' }, 400);
    }

    const [order, payment] = await Promise.all([
      fetchRazorpayOrder(context.env, orderId),
      fetchRazorpayPayment(context.env, paymentId),
    ]);

    const paymentCurrency = (payment.currency || '').toUpperCase();
    const orderCurrency = (order.currency || '').toUpperCase();

    if (
      order.notes?.product !== TIP_PRODUCT_ID ||
      payment.order_id !== orderId ||
      paymentCurrency !== orderCurrency ||
      (paymentCurrency !== 'INR' && paymentCurrency !== 'USD') ||
      payment.amount !== order.amount ||
      (payment.status !== 'captured' && payment.status !== 'authorized')
    ) {
      return jsonResponse(
        { success: false, error: 'Support payment could not be verified.' },
        400
      );
    }

    const limits = TIP_LIMITS[paymentCurrency];
    if (payment.amount < limits.minMinor || payment.amount > limits.maxMinor) {
      return jsonResponse({ success: false, error: 'Payment amount is outside supported bounds.' }, 400);
    }

    const displayAmount =
      paymentCurrency === 'USD'
        ? `$${(payment.amount / 100).toFixed(payment.amount % 100 === 0 ? 0 : 2)}`
        : `₹${(payment.amount / 100).toFixed(payment.amount % 100 === 0 ? 0 : 2)}`;

    return jsonResponse({
      success: true,
      paymentId,
      orderId,
      currency: paymentCurrency,
      amount: payment.amount,
      displayAmount,
    });
  } catch {
    return jsonResponse(
      { success: false, error: 'Unable to verify support payment right now.' },
      500
    );
  }
};
