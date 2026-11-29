import type { NextFunction, Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';

import { attemptedEmail, rateLimit } from '../src/middleware/rateLimit.js';
import { ApiError } from '../src/utils/ApiError.js';

function fakeRequest(ip: string, email?: string): Request {
  return { ip, body: email === undefined ? {} : { email } } as unknown as Request;
}

function fakeResponse() {
  const headers: Record<string, string> = {};
  const res = {
    setHeader: (name: string, value: string) => {
      headers[name] = value;
    },
  } as unknown as Response;
  return { res, headers };
}

describe('rateLimit', () => {
  it('lets requests through up to the limit, then answers 429 with Retry-After', () => {
    let clock = 1_000_000;
    const limiter = rateLimit({
      name: 'test',
      windowMs: 60_000,
      max: 3,
      key: (req) => req.ip ?? '',
      now: () => clock,
    });
    const { res, headers } = fakeResponse();
    const next = vi.fn() as unknown as NextFunction & ReturnType<typeof vi.fn>;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      limiter(fakeRequest('1.1.1.1'), res, next);
    }
    expect(next).toHaveBeenCalledTimes(3);
    expect(next.mock.calls.every((call) => call.length === 0)).toBe(true);

    limiter(fakeRequest('1.1.1.1'), res, next);
    const error = next.mock.calls[3]?.[0] as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('TOO_MANY_REQUESTS');
    expect(headers['Retry-After']).toBe('60');

    // Another address has its own counter.
    limiter(fakeRequest('2.2.2.2'), res, next);
    expect(next.mock.calls[4]).toEqual([]);

    // A new window starts once the old one has passed.
    clock += 60_000;
    limiter(fakeRequest('1.1.1.1'), res, next);
    expect(next.mock.calls[5]).toEqual([]);
  });

  it('can be disabled, for example in the integration suite', () => {
    const limiter = rateLimit({
      name: 'off',
      windowMs: 60_000,
      max: 1,
      key: () => 'same',
      disabled: () => true,
    });
    const { res } = fakeResponse();
    const next = vi.fn() as unknown as NextFunction & ReturnType<typeof vi.fn>;

    limiter(fakeRequest('1.1.1.1'), res, next);
    limiter(fakeRequest('1.1.1.1'), res, next);
    expect(next.mock.calls).toEqual([[], []]);
  });

  it('counts sign-in attempts on one account however the email is typed', () => {
    expect(attemptedEmail(fakeRequest('1.1.1.1', '  Asha@Example.COM '))).toBe('asha@example.com');
    expect(attemptedEmail(fakeRequest('1.1.1.1'))).toBe('');
    expect(attemptedEmail({ ip: 'x', body: { email: 42 } } as unknown as Request)).toBe('');
  });
});
