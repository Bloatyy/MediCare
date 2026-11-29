import { catalogQueryToParams } from '@medicare/shared';
import type {
  CatalogPayload,
  CatalogQueryParams,
  CategoryListPayload,
  Medicine,
} from '@medicare/shared';

import { apiRequest } from './apiClient';

function toQueryString(query: CatalogQueryParams): string {
  return new URLSearchParams(catalogQueryToParams(query)).toString();
}

/**
 * Catalogue access layer.
 *
 * Every function talks to the Express API and shares the response types of
 * the @medicare/shared package, so the storefront and the API can never drift
 * apart.
 */
export async function listMedicines(
  query: CatalogQueryParams,
  signal?: AbortSignal,
): Promise<CatalogPayload> {
  const search = toQueryString(query);
  const response = await apiRequest<CatalogPayload>(
    '/medicines' + (search ? '?' + search : ''),
    signal ? { signal } : {},
  );

  return response.data;
}

/** Reads the catalogue categories together with their live counts. */
export async function listMedicineCategories(signal?: AbortSignal): Promise<CategoryListPayload> {
  const response = await apiRequest<CategoryListPayload>(
    '/medicines/categories',
    signal ? { signal } : {},
  );

  return response.data;
}

/** Reads a single medicine by its slug. */
export async function getMedicineBySlug(slug: string, signal?: AbortSignal): Promise<Medicine> {
  const response = await apiRequest<Medicine>(
    '/medicines/slug/' + encodeURIComponent(slug),
    signal ? { signal } : {},
  );

  return response.data;
}
