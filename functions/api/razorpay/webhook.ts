import {
  ALANKARS_PRODUCT,
  StoreEnv,
  fetchRazorpayOrder,
  hmacSha256Hex,
  isValidEmail,
  isValidProductOrderAmount,
  jsonResponse,
  sanitizeText,
  sendAlankarsPdfEmail,
  timingSafeEqualStr,
} from './_utils';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        email?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

export const onRequestPost = async (context: {
  request: Request;
  env: StoreEnv;
}): Promise<Response> => {
  try {
    const webhookSecret = context.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      return jsonResponse({ ok: false, error: 'Webhook secret not configured.' }, 503);
    }

    const signature = context.request.headers.get('x-razorpay-signature')?.trim() || '';
    const rawBody = await context.request.text();

    if (!signature || !rawBody) {
      return jsonResponse({ ok: false, error: 'Missing webhook signature or payload.' }, 400);
    }

    const expected = await hmacSha256Hex(webhookSecret, rawBody);
    if (!timingSafeEqualStr(expected.toLowerCase(), signature.toLowerCase())) {
      return jsonResponse({ ok: false, error: 'Invalid webhook signature.' }, 400);
    }

    const data = JSON.parse(rawBody) as RazorpayWebhookPayload;
    if (data.event !== 'payment.captured') {
      return jsonResponse({ ok: true, ignored: true });
    }

    const payment = data.payload?.payment?.entity;
    const paymentCurrency = (payment?.currency || '').toUpperCase();
    if (
      !payment ||
      !payment.id ||
      !payment.order_id ||
      typeof payment.amount !== 'number' ||
      !isValidProductOrderAmount(paymentCurrency, payment.amount) ||
      payment.status !== 'captured'
    ) {
      return jsonResponse({ ok: true, ignored: true });
    }

    const order = await fetchRazorpayOrder(context.env, payment.order_id);
    if (order.notes?.product !== ALANKARS_PRODUCT.id) {
      return jsonResponse({ ok: true, ignored: true });
    }

    const buyerEmail =
      sanitizeText(order.notes?.buyerEmail, 254).toLowerCase() ||
      sanitizeText(payment.notes?.buyerEmail, 254).toLowerCase() ||
      sanitizeText(payment.email, 254).toLowerCase();

    const buyerName =
      sanitizeText(order.notes?.buyerName, 100) ||
      sanitizeText(payment.notes?.buyerName, 100) ||
      'Flute Learner';

    if (!isValidEmail(buyerEmail)) {
      return jsonResponse({ ok: true, skipped: 'no-valid-email' });
    }

    await sendAlankarsPdfEmail(context.env, {
      email: buyerEmail,
      name: buyerName,
      paymentId: payment.id,
      orderId: payment.order_id,
      currency: paymentCurrency,
      amount: payment.amount,
    });

    return jsonResponse({ ok: true, emailSent: true });
  } catch (err) {
    console.error(
      '[Store Webhook Error]',
      err instanceof Error ? err.message : String(err)
    );
    return jsonResponse({ ok: false, error: 'Webhook processing failed.' }, 500);
  }
};
