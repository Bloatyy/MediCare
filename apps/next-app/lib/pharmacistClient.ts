import { PHARMACIST_DASHBOARD_ROUTES, PHARMACIST_ROUTES } from '@medicare/shared';
import type {
  PharmacistDashboardOverview,
  PrescriptionQueuePayload,
  StaffOrdersPayload,
} from '@medicare/shared';

import { apiRequest, PUBLIC_API_BASE_URL } from './api';
import { ensureCsrfToken, fetchCsrfToken } from './authClient';

const BROWSER_OPTIONS = {
  baseUrl: PUBLIC_API_BASE_URL,
  credentials: 'include' as RequestCredentials,
};

interface CustomRequestInit {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** A plain object: apiRequest() serialises it to JSON exactly once. */
  body?: unknown;
  headers?: Record<string, string>;
}

async function csrfRequest<TData>(path: string, init: CustomRequestInit = {}): Promise<TData> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const send = (token: string) => {
    headers['x-csrf-token'] = token;
    return apiRequest<TData>(path, {
      ...BROWSER_OPTIONS,
      ...init,
      headers,
    });
  };

  try {
    const token = await ensureCsrfToken();
    return await send(token);
  } catch {
    const token = await fetchCsrfToken();
    return await send(token);
  }
}

export async function getPharmacistOverviewClient(): Promise<PharmacistDashboardOverview> {
  return await apiRequest<PharmacistDashboardOverview>(
    PHARMACIST_DASHBOARD_ROUTES.overview,
    BROWSER_OPTIONS,
  );
}

export async function listPrescriptionsClient(
  status?: string | null,
): Promise<PrescriptionQueuePayload> {
  const url = `${PHARMACIST_ROUTES.prescriptions}${status ? `?status=${status}` : ''}`;
  return await apiRequest<PrescriptionQueuePayload>(url, BROWSER_OPTIONS);
}

export async function reviewPrescriptionClient(
  id: string,
  decision: 'approve' | 'reject',
  rejectionReason?: string,
): Promise<void> {
  await csrfRequest(`${PHARMACIST_ROUTES.prescriptions}/${encodeURIComponent(id)}/review`, {
    method: 'PATCH',
    body: { decision, rejectionReason },
  });
}

export async function listStaffOrdersClient(): Promise<StaffOrdersPayload> {
  return await apiRequest<StaffOrdersPayload>(PHARMACIST_DASHBOARD_ROUTES.orders, BROWSER_OPTIONS);
}

export async function updateOrderStatusClient(
  orderId: string,
  status: string,
  note?: string,
): Promise<void> {
  await csrfRequest(`/staff/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: { status, note },
  });
}
