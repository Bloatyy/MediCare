import { cookies } from 'next/headers';
import { PHARMACIST_DASHBOARD_ROUTES } from '@medicare/shared';
import type { PharmacistDashboardOverview, StaffOrdersPayload } from '@medicare/shared';

import { apiRequest } from './api';

export async function getPharmacistOverviewServer(): Promise<PharmacistDashboardOverview | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  if (!cookie) return null;

  try {
    return await apiRequest<PharmacistDashboardOverview>(PHARMACIST_DASHBOARD_ROUTES.overview, { cookie });
  } catch {
    return null;
  }
}

export async function listStaffOrdersServer(): Promise<StaffOrdersPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  if (!cookie) return null;

  try {
    return await apiRequest<StaffOrdersPayload>(PHARMACIST_DASHBOARD_ROUTES.orders, { cookie });
  } catch {
    return null;
  }
}
