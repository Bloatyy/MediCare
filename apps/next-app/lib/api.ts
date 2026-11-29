import { buildApiUrl, catalogQueryToParams } from '@medicare/shared';
import type {
  ApiResponse,
  CatalogPayload,
  CatalogQueryParams,
  CategoryListPayload,
  Medicine,
} from '@medicare/shared';

/**
 * Base URL of the MediCare+ Express API.
 *
 * The catalogue is always read through the Express API — the Next.js app
 * never connects to MongoDB itself and never receives database credentials.
 */
export const API_BASE_URL = (
  process.env.API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:4000'
).replace(/\/+$/, '');

/**
 * Base URL of the Express API as the browser sees it.
 *
 * The browser calls the API directly, so this URL has to be reachable from
 * the outside and it has to be listed in CORS_ORIGINS.
 */
export const PUBLIC_API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.API_BASE_URL ??
  'http://localhost:4000'
).replace(/\/+$/, '');

export class ApiRequestError extends Error {
  readonly status: number;
  /** The machine readable error code of the API, when there was one. */
  readonly code: string | undefined;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export interface ApiRequestOptions {
  /** The HTTP method of the request. */
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  /** The JSON body of the request. */
  body?: unknown;
  /** Cookie header of the incoming request, forwarded on the server side. */
  cookie?: string;
  /** Base URL of the API. Defaults to the server side base URL. */
  baseUrl?: string;
  /** Send the browser credentials with the request. */
  credentials?: RequestCredentials;
  /** Additional headers of the request. */
  headers?: Record<string, string>;
  /** Cancels the request, for example a search suggestion typed over. */
  signal?: AbortSignal;
}

/** Reads a payload from the Express API and unwraps the shared envelope. */
export async function apiRequest<TData>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<TData> {
  const response = await fetch(buildApiUrl(options.baseUrl ?? API_BASE_URL, path), {
    method: options.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(options.cookie ? { cookie: options.cookie } : {}),
      ...(options.headers ?? {}),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    ...(options.credentials ? { credentials: options.credentials } : {}),
    ...(options.signal ? { signal: options.signal } : {}),
    cache: 'no-store',
  });

  let payload: ApiResponse<TData>;

  try {
    payload = (await response.json()) as ApiResponse<TData>;
  } catch {
    throw new ApiRequestError(
      'The MediCare+ API returned an unreadable response.',
      response.status,
    );
  }

  if (!response.ok || !payload.success) {
    throw new ApiRequestError(
      payload.success ? 'The MediCare+ API returned ' + response.status : payload.error.message,
      response.status,
      payload.success ? undefined : payload.error.code,
    );
  }

  return payload.data;
}

function toQueryString(query: CatalogQueryParams): string {
  return new URLSearchParams(catalogQueryToParams(query)).toString();
}

/** Reads a page of the medicine catalogue. */
export async function listMedicines(query: CatalogQueryParams): Promise<CatalogPayload> {
  const search = toQueryString(query);

  return apiRequest<CatalogPayload>('/medicines' + (search ? '?' + search : ''));
}

/** Reads the catalogue categories together with their live counts. */
export async function listMedicineCategories(): Promise<CategoryListPayload> {
  return apiRequest<CategoryListPayload>('/medicines/categories');
}

/** Reads a single medicine by its slug. */
export async function getMedicineBySlug(slug: string): Promise<Medicine> {
  return apiRequest<Medicine>('/medicines/slug/' + encodeURIComponent(slug));
}
