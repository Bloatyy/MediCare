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

import { apiRequest } from './apiClient';
import { csrfRequest } from './auth';

export async function getAdminOverview(signal?: AbortSignal): Promise<AdminOverviewMetrics> {
  const response = await apiRequest<AdminOverviewMetrics>(
    ADMIN_DASHBOARD_ROUTES.overview,
    signal ? { signal } : {},
  );
  return response.data;
}

export async function listAdminUsers(
  options: AdminUserQueryOptions = {},
  signal?: AbortSignal,
): Promise<AdminUserListPayload> {
  const params = new URLSearchParams();
  if (options.page) params.set('page', String(options.page));
  if (options.limit) params.set('limit', String(options.limit));
  if (options.search) params.set('search', options.search);
  if (options.role) params.set('role', options.role);
  if (options.isActive !== undefined) params.set('isActive', String(options.isActive));

  const query = params.toString();
  const url = `${ADMIN_DASHBOARD_ROUTES.users}${query ? `?${query}` : ''}`;

  const response = await apiRequest<AdminUserListPayload>(url, signal ? { signal } : {});
  return response.data;
}

export async function createPharmacist(input: CreatePharmacistInput): Promise<PublicUser> {
  const response = await csrfRequest<{ user: PublicUser }>(
    ADMIN_DASHBOARD_ROUTES.usersCreatePharmacist,
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return response.user;
}

export async function toggleUserStatus(id: string, isActive: boolean): Promise<PublicUser> {
  const response = await csrfRequest<{ user: PublicUser }>(ADMIN_DASHBOARD_ROUTES.userStatus(id), {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
  return response.user;
}

export async function listAdminMedicines(
  options: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    lowStock?: boolean;
  } = {},
  signal?: AbortSignal,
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
  const url = `${ADMIN_DASHBOARD_ROUTES.medicines}${query ? `?${query}` : ''}`;

  const response = await apiRequest<{
    medicines: Medicine[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  }>(url, signal ? { signal } : {});
  return response.data;
}

export async function createAdminMedicine(input: AdminMedicineInput): Promise<Medicine> {
  const response = await csrfRequest<{ medicine: Medicine }>(ADMIN_DASHBOARD_ROUTES.medicines, {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return response.medicine;
}

export async function updateAdminMedicine(
  id: string,
  input: Partial<AdminMedicineInput>,
): Promise<Medicine> {
  const response = await csrfRequest<{ medicine: Medicine }>(
    ADMIN_DASHBOARD_ROUTES.medicineDetail(id),
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
  return response.medicine;
}

export async function updateMedicineStock(
  id: string,
  stock: number,
  price?: number,
  mrp?: number,
): Promise<Medicine> {
  const response = await csrfRequest<{ medicine: Medicine }>(
    ADMIN_DASHBOARD_ROUTES.medicineStock(id),
    {
      method: 'PATCH',
      body: JSON.stringify({ stock, price, mrp }),
    },
  );
  return response.medicine;
}

export async function toggleMedicineActive(id: string, isActive: boolean): Promise<Medicine> {
  const response = await csrfRequest<{ medicine: Medicine }>(
    ADMIN_DASHBOARD_ROUTES.medicineStatus(id),
    {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    },
  );
  return response.medicine;
}

export async function getAdminReports(signal?: AbortSignal): Promise<AdminReportsPayload> {
  const response = await apiRequest<AdminReportsPayload>(
    ADMIN_DASHBOARD_ROUTES.reports,
    signal ? { signal } : {},
  );
  return response.data;
}
