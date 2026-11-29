import { PHARMACIST_DASHBOARD_ROUTES } from '@medicare/shared';
import type { PharmacistDashboardOverview, StaffOrdersPayload } from '@medicare/shared';

import { apiRequest } from './apiClient';
import { csrfRequest } from './auth';

export async function getPharmacistOverview(
  signal?: AbortSignal,
): Promise<PharmacistDashboardOverview> {
  const response = await apiRequest<PharmacistDashboardOverview>(
    PHARMACIST_DASHBOARD_ROUTES.overview,
    signal ? { signal } : {},
  );
  return response.data;
}

export async function listStaffOrders(
  options: { page?: number; limit?: number; status?: string; search?: string } = {},
  signal?: AbortSignal,
): Promise<StaffOrdersPayload> {
  const params = new URLSearchParams();
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));
  if (options.status) params.set('status', options.status);
  if (options.search) params.set('search', options.search);

  const query = params.toString();
  const url = `${PHARMACIST_DASHBOARD_ROUTES.orders}${query ? `?${query}` : ''}`;

  const response = await apiRequest<StaffOrdersPayload>(url, signal ? { signal } : {});
  return response.data;
}

export async function updateOrderStatus(
  orderIdOrNumber: string,
  status: string,
  note?: string,
): Promise<void> {
  await csrfRequest(`/staff/orders/${encodeURIComponent(orderIdOrNumber)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  });
}
