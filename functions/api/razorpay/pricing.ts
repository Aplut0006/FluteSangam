import { StoreEnv, jsonResponse, resolvePriceFromRequest } from './_utils';

export const onRequestGet = async (context: {
  request: Request;
  env: StoreEnv;
}): Promise<Response> => {
  const url = new URL(context.request.url);
  const queryCurrency = url.searchParams.get('currency') || undefined;
  const { price, country } = resolvePriceFromRequest(context.request, queryCurrency);

  return jsonResponse({
    currency: price.currency,
    amount: price.amount,
    displayPrice: price.displayPrice,
    receiptLabel: price.receiptLabel,
    country,
  });
};
