import type { UserRole } from '../constants/auth.js';

/**
 * Public, client-safe representation of an account.
 *
 * The password hash, the session tokens and the internal document fields
 * never appear in this shape, so it can be returned by any endpoint that
 * deals with a user.
 */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  /** Null when the account has no phone number on file. */
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Payload of every endpoint that returns the authenticated account. */
export interface AuthPayload {
  user: PublicUser;
}

/** Payload of the CSRF token endpoint. */
export interface CsrfPayload {
  csrfToken: string;
}

/** Payload of the logout endpoint. */
export interface LogoutPayload {
  loggedOut: boolean;
}

/** Payload of the administrative user directory. */
export interface UserDirectoryPayload {
  users: PublicUser[];
}

/** Registration form as it travels over HTTP. */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

/** Login form as it travels over HTTP. */
export interface LoginInput {
  email: string;
  password: string;
}

/** Profile update as it travels over HTTP. */
export interface UpdateProfileInput {
  name?: string;
  /** `null` clears the phone number. */
  phone?: string | null;
}
