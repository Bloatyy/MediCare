import {
  CART_ROUTES,
  CHECKOUT_IDEMPOTENCY_HEADER,
  CHECKOUT_ROUTES,
  CSRF_HEADER_NAME,
} from '@medicare/shared';
import type {
  CartPayload,
  CheckoutInput,
  CheckoutSummaryPayload,
  DeliveryAddress,
  Order,
  OrderConfirmationPayload,
  RazorpayOrderPayload,
} from '@medicare/shared';

import { apiRequest, ApiRequestError, PUBLIC_API_BASE_URL } from './api';
import { ensureCsrfToken, fetchCsrfToken } from './authClient';

/**
 * The browser always talks to the API directly and sends its cookies.
 *
 * The session lives in the HTTP-only cookie of the API, so the Next.js app
 * never handles a session token of its own.
 */
const BROWSER_OPTIONS = {
  baseUrl: PUBLIC_API_BASE_URL,
  credentials: 'include' as RequestCredentials,
};

/** The parts of a request the cart endpoints use. */
interface CartRequestInit {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** A plain object: apiRequest() serialises it to JSON exactly once. */
  body?: unknown;
  headers?: Record<string, string>;
}

/**
 * Sends a state-changing request with the CSRF token.
 *
 * A rejected token is refreshed once and the request is repeated, so an
 * expired token never surfaces as an error in the interface.
 */
export async function csrfRequest<TData>(
  path: string,
  init: CartRequestInit = {},
): Promise<TData> {
  const send = (token: string) =>
    apiRequest<TData>(path, {
      ...BROWSER_OPTIONS,
      ...init,
      headers: { ...(init.headers ?? {}), [CSRF_HEADER_NAME]: token },
    });

  try {
    return await send(await ensureCsrfToken());
  } catch (error) {
    if (error instanceof ApiRequestError && error.code === 'CSRF_TOKEN_INVALID') {
      return await send(await fetchCsrfToken());
    }

    throw error;
  }
}

/** Builds the path of the route of one cart line. */
function cartItemPath(medicineId: string): string {
  return CART_ROUTES.item.replace(':medicineId', encodeURIComponent(medicineId));
}

/** Reads the cart of the signed-in customer. */
export async function getCart(): Promise<CartPayload> {
  return apiRequest<CartPayload>(CART_ROUTES.collection, BROWSER_OPTIONS);
}

/**
 * Adds a medicine to the cart.
 *
 * The body carries the medicine and the quantity only: the price, the name
 * and the stock are read from the catalogue by the API.
 */
export async function addCartItem(medicineId: string, quantity: number): Promise<CartPayload> {
  return csrfRequest<CartPayload>(CART_ROUTES.items, {
    method: 'POST',
    body: { medicineId, quantity },
  });
}

/** Changes the quantity of one cart line. */
export async function updateCartItem(medicineId: string, quantity: number): Promise<CartPayload> {
  return csrfRequest<CartPayload>(cartItemPath(medicineId), {
    method: 'PATCH',
    body: { quantity },
  });
}

/** Removes one medicine from the cart. */
export async function removeCartItem(medicineId: string): Promise<CartPayload> {
  return csrfRequest<CartPayload>(cartItemPath(medicineId), { method: 'DELETE' });
}

/** Empties the cart. */
export async function clearCart(): Promise<CartPayload> {
  return csrfRequest<CartPayload>(CART_ROUTES.collection, { method: 'DELETE' });
}

/** Reads the summary of the checkout. */
export async function getCheckoutSummary(): Promise<CheckoutSummaryPayload> {
  return apiRequest<CheckoutSummaryPayload>(CHECKOUT_ROUTES.summary, BROWSER_OPTIONS);
}

/** Initiates a Razorpay order for the authenticated customer's cart. */
export async function createRazorpayOrder(
  deliveryAddress: DeliveryAddress,
): Promise<RazorpayOrderPayload> {
  return csrfRequest<RazorpayOrderPayload>(CHECKOUT_ROUTES.razorpayOrder, {
    method: 'POST',
    body: { deliveryAddress },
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
    body: input,
  });
}

/** Reads one order of the signed-in customer. */
export async function getOrder(orderNumber: string): Promise<Order> {
  const data = await apiRequest<{ order: Order }>(
    '/orders/' + encodeURIComponent(orderNumber),
    BROWSER_OPTIONS,
  );

  return data.order;
}

/** The outcome of adding the lines of a past order back to the cart. */
export interface ReorderResult {
  /** The cart after the last successful addition, or null if none worked. */
  cart: CartPayload | null;
  /** The names of the medicines that could not be added, with the reason. */
  skipped: { name: string; reason: string }[];
}

/**
 * Adds every line of a past order to the cart again.
 *
 * Each line goes through the normal add-to-cart endpoint, so the API still
 * applies today's price, stock and cart limits. A line that fails (sold
 * out, withdrawn, cart full) is reported instead of aborting the others.
 * The lines are sent one after another because each answer is a full cart.
 */
export async function reorderItems(
  items: readonly { medicineId: string; name: string; quantity: number }[],
): Promise<ReorderResult> {
  let cart: CartPayload | null = null;
  const skipped: ReorderResult['skipped'] = [];

  for (const item of items) {
    try {
      cart = await addCartItem(item.medicineId, item.quantity);
    } catch (error) {
      skipped.push({
        name: item.name,
        reason: error instanceof Error ? error.message : 'It could not be added.',
      });
    }
  }

  return { cart, skipped };
}
