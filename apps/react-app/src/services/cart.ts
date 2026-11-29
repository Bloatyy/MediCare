import { CART_ROUTES } from '@medicare/shared';
import type { CartPayload } from '@medicare/shared';

import { apiRequest } from './apiClient';
import { csrfRequest } from './auth';

/** Builds the path of the route of one cart line. */
function cartItemPath(medicineId: string): string {
  return CART_ROUTES.item.replace(':medicineId', encodeURIComponent(medicineId));
}

/**
 * Cart access layer.
 *
 * Every function talks to the Express API and shares the response types of
 * the @medicare/shared package. The cart belongs to the signed-in customer:
 * the API decides which cart is served, the browser never names one.
 */
export async function getCart(signal?: AbortSignal): Promise<CartPayload> {
  const response = await apiRequest<CartPayload>(CART_ROUTES.collection, signal ? { signal } : {});

  return response.data;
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
    body: JSON.stringify({ medicineId, quantity }),
  });
}

/** Changes the quantity of one cart line. */
export async function updateCartItem(medicineId: string, quantity: number): Promise<CartPayload> {
  return csrfRequest<CartPayload>(cartItemPath(medicineId), {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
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
