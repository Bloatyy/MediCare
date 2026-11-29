import { vi } from 'vitest';
import type { Mock } from 'vitest';

import type {
  CartItem,
  CartPayload,
  CartTotals,
  CheckoutIssue,
  CheckoutSummaryPayload,
  Order,
  OrderConfirmationPayload,
  PublicUser,
} from '@medicare/shared';

import { errorResponse, jsonResponse, TEST_USER } from './apiMock';

/** The id of the medicine the mocked cart holds. */
export const CART_MEDICINE_ID = '507f1f77bcf86cd7994390aa';

/** The number of the order the mocked checkout creates. */
export const MOCK_ORDER_NUMBER = 'MCX-20260101-AB12CD34';

/** Builds the totals of a list of cart lines. */
export function buildCartTotals(items: CartItem[]): CartTotals {
  const subtotal = items.reduce((total, item) => total + item.lineTotal, 0);

  return {
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal,
    shipping: 0,
    total: subtotal,
  };
}

/** Builds one line of the mocked cart. */
export function buildCartItem(overrides: Partial<CartItem> = {}): CartItem {
  const price = overrides.price ?? 120;
  const quantity = overrides.quantity ?? 2;

  return {
    medicineId: CART_MEDICINE_ID,
    name: 'Amoxycillin 500 Capsules',
    brand: 'MediCare Generics',
    slug: 'amoxycillin-500-capsules',
    price,
    mrp: 150,
    quantity,
    lineTotal: price * quantity,
    stock: 20,
    inStock: true,
    available: true,
    requiresPrescription: true,
    dosageForm: 'capsule',
    strength: '500 mg',
    packSize: '10 capsules',
    addedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

/** Builds the payload of the mocked cart. */
export function buildCartPayload(items: CartItem[]): CartPayload {
  return { items, totals: buildCartTotals(items) };
}

/** The parts of the summary a test may decide about. */
export interface CheckoutSummaryOverrides extends Omit<
  Partial<CheckoutSummaryPayload>,
  'items' | 'totals'
> {
  /** The lines the summary shows. */
  items?: CartItem[];
}

/** Builds the summary of the mocked checkout. */
export function buildCheckoutSummary(
  overrides: CheckoutSummaryOverrides = {},
): CheckoutSummaryPayload {
  const items = overrides.items ?? [buildCartItem()];

  return {
    deliveryAddress: null,
    paymentMethods: [{ method: 'cod', label: 'Cash on delivery' }],
    approvedPrescriptionCount: 1,
    prescriptionItemCount: items.filter((item) => item.requiresPrescription).length,
    issues: [],
    canCheckout: true,
    ...overrides,
    items: items.map((item) => ({
      ...item,
      prescriptionReadiness: item.requiresPrescription ? 'approved' : 'not-required',
    })),
    totals: buildCartTotals(items),
  };
}

/** Builds the order the mocked checkout creates. */
export function buildOrder(overrides: Partial<Order> = {}): Order {
  const items = overrides.items ?? [
    {
      medicineId: CART_MEDICINE_ID,
      name: 'Amoxycillin 500 Capsules',
      brand: 'MediCare Generics',
      slug: 'amoxycillin-500-capsules',
      price: 120,
      quantity: 2,
      lineTotal: 240,
      requiresPrescription: true,
      prescriptionId: '507f1f77bcf86cd7994390bb',
    },
  ];

  return {
    id: '507f1f77bcf86cd799439001',
    orderNumber: MOCK_ORDER_NUMBER,
    status: 'placed',
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    items,
    deliveryAddress: {
      fullName: 'Ada Lovelace',
      phone: '+91 80000 00000',
      line1: '12 Baker Street',
      line2: null,
      city: 'Pune',
      state: 'Maharashtra',
      postalCode: '411001',
      country: 'India',
    },
    subtotal: 240,
    shipping: 0,
    total: 240,
    itemCount: 2,
    statusHistory: [
      {
        status: 'placed',
        changedAt: '2026-01-01T10:00:00.000Z',
        note: 'Order placed by customer',
      },
    ],
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    ...overrides,
  };
}

export interface CartApiMockOptions {
  /** The account the current session belongs to. */
  user?: PublicUser | null;
  /** The lines the mocked cart starts with. */
  items?: CartItem[];
  /** The summary the mocked checkout answers with. */
  summary?: CheckoutSummaryPayload;
  /** The order the mocked checkout creates. */
  order?: Order;
  /** The reasons why the mocked checkout refuses the order. */
  issues?: CheckoutIssue[];
  /** The error the cart endpoint answers with. */
  cartError?: { status: number; code: string; message: string };
  /** The error the checkout endpoint answers with. */
  checkoutError?: { status: number; code: string; message: string };
}

/**
 * Creates a fetch mock that speaks the cart and the checkout part of the API.
 *
 * The mock keeps the cart in memory, so a quantity change or a removal
 * really changes the cart the next request answers with.
 */
export function createCartFetchMock(options: CartApiMockOptions = {}): Mock {
  const currentUser = options.user === undefined ? TEST_USER : options.user;
  let items = options.items ?? [buildCartItem()];
  const lastSummary = options.summary ?? null;
  const lastOrder = options.order ?? buildOrder();

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();

    if (url.includes('/auth/csrf')) {
      return jsonResponse({ success: true, data: { csrfToken: 'test-csrf-token' } });
    }

    if (url.includes('/auth/me')) {
      if (!currentUser) {
        return errorResponse(401, 'AUTH_REQUIRED', 'You must be signed in to continue.');
      }

      return jsonResponse({ success: true, data: { user: currentUser } });
    }

    if (url.includes('/checkout/summary') && method === 'GET') {
      if (options.cartError) {
        return errorResponse(
          options.cartError.status,
          options.cartError.code,
          options.cartError.message,
        );
      }

      return jsonResponse({
        success: true,
        data: lastSummary ?? buildCheckoutSummary({ items }),
      });
    }

    if (url.includes('/checkout') && method === 'POST') {
      if (options.checkoutError) {
        return errorResponse(
          options.checkoutError.status,
          options.checkoutError.code,
          options.checkoutError.message,
        );
      }

      const payload: OrderConfirmationPayload = { order: lastOrder, duplicate: false };

      items = [];

      return jsonResponse({ success: true, data: payload }, 201);
    }

    if (url.includes('/orders/') && method === 'GET') {
      if (options.checkoutError) {
        return errorResponse(
          options.checkoutError.status,
          options.checkoutError.code,
          options.checkoutError.message,
        );
      }

      return jsonResponse({ success: true, data: { order: lastOrder } });
    }

    if (url.includes('/cart/items') && method === 'POST') {
      if (options.cartError) {
        return errorResponse(
          options.cartError.status,
          options.cartError.code,
          options.cartError.message,
        );
      }

      const body = JSON.parse(String(init?.body ?? '{}')) as {
        medicineId?: string;
        quantity?: number;
      };
      const quantity = body.quantity ?? 1;
      const existing = items.find((item) => item.medicineId === body.medicineId);

      if (existing) {
        existing.quantity += quantity;
        existing.lineTotal = existing.price * existing.quantity;
      } else {
        items = [
          ...items,
          buildCartItem({ medicineId: body.medicineId ?? CART_MEDICINE_ID, quantity }),
        ];
      }

      return jsonResponse({ success: true, data: buildCartPayload(items) });
    }

    if (url.includes('/cart/items/') && method === 'PATCH') {
      if (options.cartError) {
        return errorResponse(
          options.cartError.status,
          options.cartError.code,
          options.cartError.message,
        );
      }

      const medicineId = decodeURIComponent(url.split('/cart/items/')[1]?.split('?')[0] ?? '');
      const body = JSON.parse(String(init?.body ?? '{}')) as { quantity?: number };

      items = items.map((item) =>
        item.medicineId === medicineId
          ? {
              ...item,
              quantity: body.quantity ?? item.quantity,
              lineTotal: item.price * (body.quantity ?? item.quantity),
            }
          : item,
      );

      return jsonResponse({ success: true, data: buildCartPayload(items) });
    }

    if (url.includes('/cart/items/') && method === 'DELETE') {
      if (options.cartError) {
        return errorResponse(
          options.cartError.status,
          options.cartError.code,
          options.cartError.message,
        );
      }

      const medicineId = decodeURIComponent(url.split('/cart/items/')[1]?.split('?')[0] ?? '');

      items = items.filter((item) => item.medicineId !== medicineId);

      return jsonResponse({ success: true, data: buildCartPayload(items) });
    }

    if (url.includes('/cart') && method === 'DELETE') {
      items = [];

      return jsonResponse({ success: true, data: buildCartPayload(items) });
    }

    if (url.includes('/cart') && method === 'GET') {
      if (options.cartError) {
        return errorResponse(
          options.cartError.status,
          options.cartError.code,
          options.cartError.message,
        );
      }

      return jsonResponse({ success: true, data: buildCartPayload(items) });
    }

    return errorResponse(404, 'ROUTE_NOT_FOUND', 'Route not found');
  });

  return fetchMock;
}
