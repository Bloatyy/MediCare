import { cookies } from 'next/headers';
import { ADMIN_DASHBOARD_ROUTES } from '@medicare/shared';
import type { AdminOverviewMetrics, AdminReportsPayload } from '@medicare/shared';

import { apiRequest } from './api';

export async function getAdminOverviewServer(): Promise<AdminOverviewMetrics | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  if (!cookie) return null;

  try {
    return await apiRequest<AdminOverviewMetrics>(ADMIN_DASHBOARD_ROUTES.overview, { cookie });
  } catch {
    return null;
  }
}

export async function getAdminReportsServer(): Promise<AdminReportsPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();
  if (!cookie) return null;

  try {
    return await apiRequest<AdminReportsPayload>(ADMIN_DASHBOARD_ROUTES.reports, { cookie });
  } catch {
    return null;
  }
}
