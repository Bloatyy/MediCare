import { buildApiUrl, ORDER_ROUTES } from '@medicare/shared';
import type {
  CustomerOrdersPayload,
  Order,
  OrderStatus,
  StaffOrdersPayload,
} from '@medicare/shared';

import { API_BASE_URL, apiRequest } from './apiClient';
import { csrfRequest } from './auth';

/**
 * The printable invoice of an order.
 *
 * It is opened as a normal browser navigation (the session cookie goes with
 * it), so the URL is built from the configured API origin instead of a
 * hard-coded localhost address.
 */
export function buildInvoiceUrl(orderNumber: string): string {
  return buildApiUrl(
    API_BASE_URL,
    ORDER_ROUTES.customerInvoice.replace(':id', encodeURIComponent(orderNumber)),
  );
}

/** Reads a paginated list of customer orders. */
export async function getCustomerOrders(
  page = 1,
  limit = 10,
  sort: 'asc' | 'desc' = 'desc',
  signal?: AbortSignal,
): Promise<CustomerOrdersPayload> {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sort,
  });

  const response = await apiRequest<CustomerOrdersPayload>(
    ORDER_ROUTES.customerList + '?' + query.toString(),
    signal ? { signal } : {},
  );

  return response.data;
}

/** Reads a single customer order by ID or orderNumber. */
export async function getCustomerOrderDetail(
  idOrOrderNumber: string,
  signal?: AbortSignal,
): Promise<Order> {
  const response = await apiRequest<{ order: Order }>(
    '/orders/' + encodeURIComponent(idOrOrderNumber),
    signal ? { signal } : {},
  );

  return response.data.order;
}

/** Cancels a customer order. */
export async function cancelCustomerOrder(
  idOrOrderNumber: string,
  reason?: string,
): Promise<Order> {
  const response = await csrfRequest<{ order: Order }>(
    '/orders/' + encodeURIComponent(idOrOrderNumber) + '/cancel',
    {
      method: 'POST',
      body: JSON.stringify({ reason }),
    },
  );

  return response.order;
}

/** Reads a paginated list of staff orders with filters. */
export async function getStaffOrders(
  options: {
    page?: number;
    limit?: number;
    status?: OrderStatus;
    search?: string;
  } = {},
  signal?: AbortSignal,
): Promise<StaffOrdersPayload> {
  const params = new URLSearchParams();
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));
  if (options.status) params.set('status', options.status);
  if (options.search) params.set('search', options.search);

  const response = await apiRequest<StaffOrdersPayload>(
    ORDER_ROUTES.staffList + (params.toString() ? '?' + params.toString() : ''),
    signal ? { signal } : {},
  );

  return response.data;
}

/** Staff updates order status. */
export async function updateStaffOrderStatus(
  idOrOrderNumber: string,
  status: OrderStatus,
  note?: string,
): Promise<Order> {
  const response = await csrfRequest<{ order: Order }>(
    '/staff/orders/' + encodeURIComponent(idOrOrderNumber) + '/status',
    {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    },
  );

  return response.order;
}
