import { AUTH_ROUTES, CSRF_HEADER_NAME, USER_ROUTES } from '@medicare/shared';
import type {
  CsrfPayload,
  LoginInput,
  PublicUser,
  RegisterInput,
  UpdateProfileInput,
} from '@medicare/shared';

import { ApiRequestError, apiRequest } from './apiClient';

/**
 * The CSRF token of the current page.
 *
 * It is kept in memory only: the browser never stores a session token or a
 * password in localStorage or sessionStorage.
 */
let csrfToken: string | null = null;

/** Requests a fresh CSRF token from the API. */
export async function fetchCsrfToken(): Promise<string> {
  const response = await apiRequest<CsrfPayload>(AUTH_ROUTES.csrf);
  const token = response.data?.csrfToken;

  if (typeof token !== 'string' || token.length === 0) {
    throw new ApiRequestError('The API did not return a security token.', 0);
  }

  csrfToken = token;

  return token;
}

/** Returns the cached CSRF token and requests one when it is missing. */
export async function ensureCsrfToken(): Promise<string> {
  return csrfToken ?? (await fetchCsrfToken());
}

interface AuthRequestOptions {
  method: 'POST' | 'PATCH';
  body?: unknown;
}

/**
 * Sends a state-changing request with the CSRF token.
 *
 * When the API rejects the token, a new token is requested and the call is
 * retried once, so an expired token never surfaces as an error in the
 * interface.
 */
export async function csrfRequest<TData>(path: string, init: RequestInit = {}): Promise<TData> {
  const send = (token: string) =>
    apiRequest<TData>(path, {
      ...init,
      headers: { ...init.headers, [CSRF_HEADER_NAME]: token },
    });

  try {
    const response = await send(await ensureCsrfToken());

    return response.data;
  } catch (error) {
    if (error instanceof ApiRequestError && error.code === 'CSRF_TOKEN_INVALID') {
      const response = await send(await fetchCsrfToken());

      return response.data;
    }

    throw error;
  }
}

/**
 * Sends a state-changing request with the CSRF token.
 *
 * When the API rejects the token — because it expired or because the server
 * restarted — a new token is requested and the call is retried once.
 */
async function authRequest<TData>(path: string, options: AuthRequestOptions): Promise<TData> {
  return csrfRequest<TData>(path, {
    method: options.method,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
}

/** Creates an account and signs it in. */
export async function register(input: RegisterInput): Promise<PublicUser> {
  const data = await authRequest<{ user: PublicUser }>(AUTH_ROUTES.register, {
    method: 'POST',
    body: input,
  });

  return data.user;
}

/** Signs an account in. */
export async function login(input: LoginInput): Promise<PublicUser> {
  const data = await authRequest<{ user: PublicUser }>(AUTH_ROUTES.login, {
    method: 'POST',
    body: input,
  });

  return data.user;
}

/** Signs the current account out and invalidates the session on the server. */
export async function logout(): Promise<void> {
  await authRequest<{ loggedOut: boolean }>(AUTH_ROUTES.logout, { method: 'POST' });
}

/**
 * Reads the account of the current session.
 *
 * An anonymous visitor is not an error: the endpoint answers 401 and the
 * caller simply has no user.
 */
export async function getCurrentUser(signal?: AbortSignal): Promise<PublicUser | null> {
  try {
    const response = await apiRequest<{ user: PublicUser }>(
      AUTH_ROUTES.me,
      signal ? { signal } : {},
    );

    return response.data?.user ?? null;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

/** Updates the permitted profile fields of the current account. */
export async function updateProfile(input: UpdateProfileInput): Promise<PublicUser> {
  const data = await authRequest<{ user: PublicUser }>(USER_ROUTES.me, {
    method: 'PATCH',
    body: input,
  });

  return data.user;
}
