import { createContext, useContext } from 'react';

import type { CartPayload } from '@medicare/shared';

/** The state of the cart of the signed-in customer. */
export interface CartContextValue {
  /** The cart of the customer, or null while it is unknown. */
  cart: CartPayload | null;
  /** The number of units in the cart. */
  itemCount: number;
  /** True while the cart is being read. */
  isLoading: boolean;
  /** The message of the last failure, if there was one. */
  error: string | null;
  /** Reads the cart from the API again. */
  reload: () => void;
  /** Applies a cart that the API already returned. */
  applyCart: (cart: CartPayload) => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

/**
 * The empty cart.
 *
 * A component can be rendered on its own - in a test or in a preview - so
 * the hook falls back to an empty cart instead of throwing.
 */
const EMPTY_CART: CartContextValue = {
  cart: null,
  itemCount: 0,
  isLoading: false,
  error: null,
  reload: () => undefined,
  applyCart: () => undefined,
};

/** Reads the cart state of the storefront. */
export function useCart(): CartContextValue {
  return useContext(CartContext) ?? EMPTY_CART;
}
