import { ADMIN_DASHBOARD_ROUTES } from '@medicare/shared';
import type {
  AdminMedicineInput,
  AdminOverviewMetrics,
  AdminReportsPayload,
  AdminUserListPayload,
  AdminUserQueryOptions,
  CreatePharmacistInput,
  Medicine,
  PublicUser,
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

export async function getAdminOverviewClient(): Promise<AdminOverviewMetrics> {
  return await apiRequest<AdminOverviewMetrics>(ADMIN_DASHBOARD_ROUTES.overview, BROWSER_OPTIONS);
}

export async function listAdminUsersClient(
  options: AdminUserQueryOptions = {},
): Promise<AdminUserListPayload> {
  const params = new URLSearchParams();
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));
  if (options.search) params.set('search', options.search);
  if (options.role) params.set('role', options.role);
  if (options.isActive !== undefined) params.set('isActive', String(options.isActive));

  const query = params.toString();
  return await apiRequest<AdminUserListPayload>(
    `${ADMIN_DASHBOARD_ROUTES.users}${query ? `?${query}` : ''}`,
    BROWSER_OPTIONS,
  );
}

export async function createPharmacistClient(input: CreatePharmacistInput): Promise<PublicUser> {
  const res = await csrfRequest<{ user: PublicUser }>(
    ADMIN_DASHBOARD_ROUTES.usersCreatePharmacist,
    {
      method: 'POST',
      body: input,
    },
  );
  return res.user;
}

export async function toggleUserStatusClient(id: string, isActive: boolean): Promise<PublicUser> {
  const res = await csrfRequest<{ user: PublicUser }>(ADMIN_DASHBOARD_ROUTES.userStatus(id), {
    method: 'PATCH',
    body: { isActive },
  });
  return res.user;
}

export async function listAdminMedicinesClient(
  options: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    lowStock?: boolean;
  } = {},
): Promise<{
  medicines: Medicine[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}> {
  const params = new URLSearchParams();
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));
  if (options.search) params.set('search', options.search);
  if (options.category) params.set('category', options.category);
  if (options.lowStock) params.set('lowStock', 'true');

  const query = params.toString();
  return await apiRequest(
    `${ADMIN_DASHBOARD_ROUTES.medicines}${query ? `?${query}` : ''}`,
    BROWSER_OPTIONS,
  );
}

export async function createAdminMedicineClient(input: AdminMedicineInput): Promise<Medicine> {
  const res = await csrfRequest<{ medicine: Medicine }>(ADMIN_DASHBOARD_ROUTES.medicines, {
    method: 'POST',
    body: input,
  });
  return res.medicine;
}

export async function updateMedicineStockClient(
  id: string,
  stock: number,
  price?: number,
  mrp?: number,
): Promise<Medicine> {
  const res = await csrfRequest<{ medicine: Medicine }>(ADMIN_DASHBOARD_ROUTES.medicineStock(id), {
    method: 'PATCH',
    body: { stock, price, mrp },
  });
  return res.medicine;
}

export async function toggleMedicineActiveClient(id: string, isActive: boolean): Promise<Medicine> {
  const res = await csrfRequest<{ medicine: Medicine }>(ADMIN_DASHBOARD_ROUTES.medicineStatus(id), {
    method: 'PATCH',
    body: { isActive },
  });
  return res.medicine;
}

export async function getAdminReportsClient(): Promise<AdminReportsPayload> {
  return await apiRequest<AdminReportsPayload>(ADMIN_DASHBOARD_ROUTES.reports, BROWSER_OPTIONS);
}
