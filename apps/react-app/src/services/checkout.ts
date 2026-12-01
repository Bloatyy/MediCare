import { CHECKOUT_IDEMPOTENCY_HEADER, CHECKOUT_ROUTES } from '@medicare/shared';
import type {
  CheckoutInput,
  CheckoutSummaryPayload,
  DeliveryAddress,
  Order,
  OrderConfirmationPayload,
  RazorpayOrderPayload,
} from '@medicare/shared';

import { apiRequest } from './apiClient';
import { csrfRequest } from './auth';

/**
 * Builds the key of a checkout.
 *
 * The key makes a repeated submission answer with the order that already
 * exists instead of creating a second one. The browser never stores it: it
 * only lives as long as the checkout attempt.
 */
export function createIdempotencyKey(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);

  return 'mc-' + random.replace(/[^A-Za-z0-9]/g, '').slice(0, 100);
}

/** Reads the summary of the checkout. */
export async function getCheckoutSummary(signal?: AbortSignal): Promise<CheckoutSummaryPayload> {
  const response = await apiRequest<CheckoutSummaryPayload>(
    CHECKOUT_ROUTES.summary,
    signal ? { signal } : {},
  );

  return response.data;
}

/** Initiates a Razorpay Test Mode order for the customer's current cart. */
export async function createRazorpayOrder(
  deliveryAddress: DeliveryAddress,
): Promise<RazorpayOrderPayload> {
  return csrfRequest<RazorpayOrderPayload>(CHECKOUT_ROUTES.razorpayOrder, {
    method: 'POST',
    body: JSON.stringify({ deliveryAddress }),
  });
}

/**
 * Places the order.
 *
 * The API calculates the prices, the totals and the stock; the interface
 * only sends the address and the payment method.
 */
export async function placeOrder(
  input: CheckoutInput,
  idempotencyKey: string,
): Promise<OrderConfirmationPayload> {
  return csrfRequest<OrderConfirmationPayload>(CHECKOUT_ROUTES.create, {
    method: 'POST',
    headers: { [CHECKOUT_IDEMPOTENCY_HEADER]: idempotencyKey },
    body: JSON.stringify(input),
  });
}

/** Reads one order of the signed-in customer. */
export async function getOrder(orderNumber: string, signal?: AbortSignal): Promise<Order> {
  const response = await apiRequest<{ order: Order }>(
    '/orders/' + encodeURIComponent(orderNumber),
    signal ? { signal } : {},
  );

  return response.data.order;
}
