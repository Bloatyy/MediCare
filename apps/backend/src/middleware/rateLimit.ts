import type { NextFunction, Request, Response } from 'express';

import { ApiError } from '../utils/ApiError.js';

export interface RateLimitOptions {
  /** A short name, so two limiters never share a counter. */
  name: string;
  /** The length of a counting window. */
  windowMs: number;
  /** The requests a key may make within one window. */
  max: number;
  /** What a request is counted against (an IP, or an IP and an email). */
  key: (req: Request) => string;
  /**
   * Turns the limiter off, for example in the integration test suite. A
   * function is read on every request, so it sees the final environment.
   */
  disabled?: boolean | (() => boolean);
  /** The clock, replaceable in unit tests. */
  now?: () => number;
}

interface Window {
  count: number;
  resetAt: number;
}

/** Above this many tracked keys, expired windows are swept on the next hit. */
const SWEEP_THRESHOLD = 10_000;

/**
 * A fixed-window rate limiter for the sign-in and sign-up endpoints.
 *
 * It slows password guessing and mass account creation without a new
 * dependency. The counters live in this process's memory, which is right for
 * a single API instance; several instances behind a load balancer would need
 * a shared store (Redis) to count together. Behind a reverse proxy, Express
 * must be told to trust it (`app.set('trust proxy', ...)`), otherwise every
 * visitor shares the proxy's IP.
 */
export function rateLimit(options: RateLimitOptions) {
  const windows = new Map<string, Window>();
  const now = options.now ?? Date.now;

  return (req: Request, res: Response, next: NextFunction): void => {
    const disabled =
      typeof options.disabled === 'function' ? options.disabled() : options.disabled === true;

    if (disabled) {
      next();
      return;
    }

    const time = now();

    if (windows.size > SWEEP_THRESHOLD) {
      for (const [key, window] of windows) {
        if (window.resetAt <= time) {
          windows.delete(key);
        }
      }
    }

    const key = options.name + ':' + options.key(req);
    let window = windows.get(key);

    if (!window || window.resetAt <= time) {
      window = { count: 0, resetAt: time + options.windowMs };
      windows.set(key, window);
    }

    window.count += 1;

    if (window.count > options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((window.resetAt - time) / 1000));

      res.setHeader('Retry-After', String(retryAfterSeconds));
      next(
        new ApiError(
          429,
          'TOO_MANY_REQUESTS',
          'Too many attempts. Please wait ' +
            Math.ceil(retryAfterSeconds / 60) +
            ' minute(s) and try again.',
        ),
      );
      return;
    }

    next();
  };
}

/** The client address; "unknown" keeps a missing IP from bypassing the limit. */
export function clientIp(req: Request): string {
  return req.ip ?? 'unknown';
}

/**
 * The email of a sign-in attempt, normalised, so attempts on one account are
 * counted together however the address is typed. The body is not validated
 * yet at this point, so anything that is not a string counts as empty.
 */
export function attemptedEmail(req: Request): string {
  const body: unknown = req.body;
  const email =
    typeof body === 'object' && body !== null && 'email' in body
      ? (body as { email?: unknown }).email
      : undefined;

  return typeof email === 'string' ? email.trim().toLowerCase().slice(0, 254) : '';
}
