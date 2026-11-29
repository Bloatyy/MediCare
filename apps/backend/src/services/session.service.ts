import { createHash, randomBytes } from 'node:crypto';

import { Types } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { getEnv } from '../config/env.js';
import { AuthSession } from '../models/AuthSession.js';
import type { AuthSessionRecord } from '../models/AuthSession.js';

/** A session document as it is returned by the driver. */
export type AuthSessionDocument = HydratedDocument<AuthSessionRecord>;

/** A freshly created session: the raw token and its expiry. */
export interface CreatedSession {
  /** The raw token — it is written to the HTTP-only cookie exactly once. */
  token: string;
  expiresAt: Date;
}

/** Optional information about the client a session was created for. */
export interface SessionContext {
  userAgent?: string;
  ip?: string;
}

/** Hashes a session token for storage. */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

/** Converts an id into an ObjectId. */
function toObjectId(userId: string | Types.ObjectId): Types.ObjectId {
  if (userId instanceof Types.ObjectId) {
    return userId;
  }

  if (!Types.ObjectId.isValid(userId)) {
    throw new Error('The user id is not a valid MongoDB ObjectId.');
  }

  return new Types.ObjectId(userId);
}

/**
 * Creates a session and returns the raw token.
 *
 * The token is generated with the cryptographic random number generator and
 * only its SHA-256 hash is written to the database.
 */
export async function createSession(
  userId: string | Types.ObjectId,
  context: SessionContext = {},
): Promise<CreatedSession> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + getEnv().SESSION_TTL_HOURS * 60 * 60 * 1000);

  await AuthSession.create({
    userId: toObjectId(userId),
    tokenHash: hashSessionToken(token),
    expiresAt,
    lastUsedAt: new Date(),
    ...(context.userAgent ? { userAgent: context.userAgent.slice(0, 300) } : {}),
    ...(context.ip ? { ip: context.ip.slice(0, 64) } : {}),
  });

  return { token, expiresAt };
}

/**
 * Finds a live session for a raw token.
 *
 * An expired session is removed on the spot; the TTL index removes the rest
 * in the background.
 */
export async function findSessionByToken(token: string): Promise<AuthSessionDocument | null> {
  const session = await AuthSession.findOne({ tokenHash: hashSessionToken(token) }).exec();

  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    await AuthSession.deleteOne({ _id: session._id }).exec();
    return null;
  }

  return session;
}

/** Invalidates a single session on the server. */
export async function deleteSessionByToken(token: string): Promise<void> {
  await AuthSession.deleteOne({ tokenHash: hashSessionToken(token) }).exec();
}

/** Invalidates every session of a user, for example when an account is closed. */
export async function deleteSessionsForUser(userId: string | Types.ObjectId): Promise<void> {
  await AuthSession.deleteMany({ userId: toObjectId(userId) }).exec();
}
