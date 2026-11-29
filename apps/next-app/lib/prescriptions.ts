import { cookies } from 'next/headers';
import { PRESCRIPTION_ROUTES } from '@medicare/shared';
import type { PrescriptionDetailPayload, PrescriptionListPayload } from '@medicare/shared';

import { apiRequest } from './api';

export async function listMyPrescriptionsServer(page = 1, limit = 10): Promise<PrescriptionListPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();

  if (cookie.length === 0) {
    return null;
  }

  try {
    return await apiRequest<PrescriptionListPayload>(
      `${PRESCRIPTION_ROUTES.mine}?page=${page}&limit=${limit}`,
      { cookie },
    );
  } catch {
    return null;
  }
}

export async function getPrescriptionServer(id: string): Promise<PrescriptionDetailPayload | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.toString();

  if (cookie.length === 0) {
    return null;
  }

  try {
    return await apiRequest<PrescriptionDetailPayload>(
      `/prescriptions/${encodeURIComponent(id)}`,
      { cookie },
    );
  } catch {
    return null;
  }
}
