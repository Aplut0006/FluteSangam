import {
  StoreEnv,
  fetchRazorpayOrder,
  fetchRazorpayPayment,
  getPriceSpecByCurrency,
  hmacSha256Hex,
  isValidEmail,
  isValidProductOrderAmount,
  jsonResponse,
  sanitizeText,
  sendAlankarsPdfEmail,
  timingSafeEqualStr,
} from './_utils';

interface VerifyPaymentRequest {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  email?: string;
  name?: string;
}

export const onRequestPost = async (context: {
  request: Request;
  env: StoreEnv;
}): Promise<Response> => {
  try {
    const keySecret = context.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keySecret) {
      return jsonResponse(
        { success: false, error: 'Payment verification is not configured.' },
        503
      );
    }

    let body: VerifyPaymentRequest = {};
    try {
      body = (await context.request.json()) as VerifyPaymentRequest;
    } catch {
      return jsonResponse({ success: false, error: 'Invalid request payload.' }, 400);
    }

    const orderId = sanitizeText(body.razorpay_order_id, 100);
    const paymentId = sanitizeText(body.razorpay_payment_id, 100);
    const signature = sanitizeText(body.razorpay_signature, 200);
    const fallbackEmail = sanitizeText(body.email, 254).toLowerCase();
    const fallbackName = sanitizeText(body.name, 100);

    if (!orderId || !paymentId || !signature) {
      return jsonResponse(
        { success: false, error: 'Missing required payment verification details.' },
        400
      );
    }

    if (!/^order_[A-Za-z0-9]+$/.test(orderId) || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
      return jsonResponse({ success: false, error: 'Invalid payment identifier format.' }, 400);
    }

    // 1. Verify HMAC-SHA256 signature using server secret
    const expectedSignature = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
    if (!timingSafeEqualStr(expectedSignature.toLowerCase(), signature.toLowerCase())) {
      return jsonResponse({ success: false, error: 'Invalid payment signature.' }, 400);
    }

    // 2. Verify order & payment details directly against Razorpay API
    const [order, payment] = await Promise.all([
      fetchRazorpayOrder(context.env, orderId),
      fetchRazorpayPayment(context.env, paymentId),
    ]);

    const paymentCurrency = (payment.currency || '').toUpperCase();
    const orderCurrency = (order.currency || '').toUpperCase();

    if (
      payment.order_id !== orderId ||
      paymentCurrency !== orderCurrency ||
      payment.amount !== order.amount ||
      !isValidProductOrderAmount(paymentCurrency, payment.amount) ||
      (payment.status !== 'captured' && payment.status !== 'authorized')
    ) {
      return jsonResponse(
        { success: false, error: 'Payment amount or status could not be verified.' },
        400
      );
    }

    const priceSpec = getPriceSpecByCurrency(paymentCurrency);

    const noteEmail = sanitizeText(order.notes?.buyerEmail, 254).toLowerCase();
    const buyerEmail = isValidEmail(noteEmail)
      ? noteEmail
      : isValidEmail(fallbackEmail)
        ? fallbackEmail
        : sanitizeText(payment.email, 254).toLowerCase();

    const buyerName =
      sanitizeText(order.notes?.buyerName, 100) || fallbackName || 'Flute Learner';

    if (!isValidEmail(buyerEmail)) {
      return jsonResponse(
        {
          success: true,
          emailSent: false,
          paymentId,
          orderId,
          email: '',
          currency: priceSpec.currency,
          amount: priceSpec.amount,
          receiptLabel: priceSpec.receiptLabel,
          message:
            'Payment verified, but no valid email address was found. Please mail contact@flutesangam.com with your Payment ID to receive your PDF.',
        },
        200
      );
    }

    // 3. Fetch private PDF from Supabase and send via Brevo attachment
    try {
      await sendAlankarsPdfEmail(context.env, {
        email: buyerEmail,
        name: buyerName,
        paymentId,
        orderId,
        currency: priceSpec.currency,
        amount: priceSpec.amount,
      });

      return jsonResponse({
        success: true,
        emailSent: true,
        paymentId,
        orderId,
        email: buyerEmail,
        currency: priceSpec.currency,
        amount: priceSpec.amount,
        receiptLabel: priceSpec.receiptLabel,
      });
    } catch (err) {
      console.error(
        '[Store Verify Email Error]',
        err instanceof Error ? err.message : String(err)
      );
      return jsonResponse({
        success: true,
        emailSent: false,
        paymentId,
        orderId,
        email: buyerEmail,
        currency: priceSpec.currency,
        amount: priceSpec.amount,
        receiptLabel: priceSpec.receiptLabel,
        message:
          'Payment succeeded, but automated email delivery encountered a temporary issue. Please mail contact@flutesangam.com with your Payment ID and we will send your PDF promptly.',
      });
    }
  } catch {
    return jsonResponse(
      { success: false, error: 'Unable to verify payment right now. Please contact support.' },
      500
    );
  }
};
