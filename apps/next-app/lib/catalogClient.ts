import { catalogQueryToParams } from '@medicare/shared';
import type { CatalogPayload, Medicine } from '@medicare/shared';

import { apiRequest, PUBLIC_API_BASE_URL } from './api';

/**
 * Reads search suggestions from the browser.
 *
 * It uses the public API origin (the browser cannot reach a server-only
 * address) and the normal catalogue endpoint, so suggestions show the same
 * names, prices and stock as the catalogue.
 */
export async function suggestMedicines(
  term: string,
  limit: number,
  signal: AbortSignal,
): Promise<Medicine[]> {
  const search = new URLSearchParams(
    catalogQueryToParams({ search: term, limit, page: 1 }),
  ).toString();
  const payload = await apiRequest<CatalogPayload>('/medicines?' + search, {
    baseUrl: PUBLIC_API_BASE_URL,
    signal,
  });

  return payload.medicines;
}
