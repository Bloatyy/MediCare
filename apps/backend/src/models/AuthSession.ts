import mongoose, { Schema, model } from 'mongoose';
import type { Model, Types } from 'mongoose';

/**
 * Shape of a session document as it is stored in MongoDB.
 *
 * Only the hash of the session token is stored. The raw token lives in the
 * HTTP-only cookie of the browser and never reaches the database.
 */
export interface AuthSessionRecord {
  userId: Types.ObjectId;
  /** SHA-256 hash of the session token. */
  tokenHash: string;
  /** The session is unusable after this moment. */
  expiresAt: Date;
  /** Last time the session was presented to the API. */
  lastUsedAt: Date;
  /** Browser user agent the session was created from. */
  userAgent?: string;
  /** IP address the session was created from. */
  ip?: string;
  createdAt: Date;
  updatedAt: Date;
}

const authSessionSchema = new Schema<AuthSessionRecord>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'The session must belong to a user'],
      index: true,
    },
    tokenHash: {
      type: String,
      required: [true, 'The session token hash is required'],
    },
    expiresAt: {
      type: Date,
      required: [true, 'The session expiry is required'],
    },
    lastUsedAt: {
      type: Date,
      required: [true, 'The last usage timestamp is required'],
      default: () => new Date(),
    },
    userAgent: {
      type: String,
      maxlength: [300, 'The user agent must be at most 300 characters long'],
    },
    ip: {
      type: String,
      maxlength: [64, 'The IP address must be at most 64 characters long'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: 'auth_sessions',
  },
);

/** A token hash identifies exactly one session. */
authSessionSchema.index({ tokenHash: 1 }, { unique: true, name: 'auth_session_token_unique' });

/**
 * TTL index — the session-cleanup strategy.
 *
 * MongoDB removes the document on its own as soon as it expires, so expired
 * sessions never pile up and no background job is required.
 */
authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: 'auth_session_ttl' });

export type AuthSessionModel = Model<AuthSessionRecord>;

/** The registered model. */
export const AuthSession: AuthSessionModel =
  (mongoose.models.AuthSession as AuthSessionModel | undefined) ??
  model<AuthSessionRecord>('AuthSession', authSessionSchema);
