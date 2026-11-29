import { checkPasswordStrength, normalizeEmail, USER_ROLES } from '@medicare/shared';
import type { PublicUser, UserRole } from '@medicare/shared';
import type { z } from 'zod';

import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { emailSchema, nameSchema } from '../validation/auth.js';
import { isDuplicateKeyError, toPublicUser } from './auth.service.js';
import { hashPassword } from './password.service.js';

/** The values the bootstrap script reads from the environment. */
export interface AdminBootstrapInput {
  /** The display name of the administrator. */
  name: string;
  /** The email address of the administrator. */
  email: string;
  /** The plaintext password; it is hashed and never stored or logged. */
  password: string;
}

/**
 * The result of a bootstrap attempt.
 *
 * The outcome is a value and not an exception for the two refusals, so the
 * script can report them without pretending that an account was created.
 */
export type AdminBootstrapOutcome =
  | { status: 'created'; admin: PublicUser }
  | { status: 'admin_already_exists'; email: string }
  | { status: 'email_already_exists'; email: string; role: UserRole };

/** Returns the first readable message of a validation error. */
function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'The value is not valid.';
}

/**
 * Creates the first administrator of the installation.
 *
 * The role is decided here, on the server: the caller can never name a role
 * and the value it sends is not even read. The password is hashed with the
 * same bcrypt implementation the API uses, and neither the password nor the
 * hash is ever returned or logged.
 *
 * The bootstrap refuses to run twice. As soon as an administrator exists the
 * script reports that and creates nothing, so a second run can never create
 * a second administrator behind the back of the operator.
 */
export async function bootstrapAdmin(input: AdminBootstrapInput): Promise<AdminBootstrapOutcome> {
  const name = nameSchema.safeParse(input.name);

  if (!name.success) {
    throw new ApiError(400, 'INVALID_ADMIN_NAME', firstIssue(name.error));
  }

  const email = emailSchema.safeParse(input.email);

  if (!email.success) {
    throw new ApiError(400, 'INVALID_ADMIN_EMAIL', firstIssue(email.error));
  }

  const strength = checkPasswordStrength(input.password);

  if (!strength.valid) {
    throw new ApiError(
      400,
      'INVALID_ADMIN_PASSWORD',
      'The password does not satisfy the password policy: ' + strength.issues.join(' '),
    );
  }

  // The same normalisation the API and the unique index use, so the account
  // can never exist twice under two spellings of the same address.
  const normalizedEmail = normalizeEmail(email.data);

  const existingAdmin = await User.findOne({ role: USER_ROLES.ADMIN }).exec();

  if (existingAdmin) {
    return { status: 'admin_already_exists', email: existingAdmin.email };
  }

  const existingAccount = await User.findOne({ email: normalizedEmail }).exec();

  if (existingAccount) {
    // The account is left exactly as it is: a bootstrap never promotes and
    // never demotes an account that already exists.
    return {
      status: 'email_already_exists',
      email: existingAccount.email,
      role: existingAccount.role,
    };
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const document = await User.create({
      name: name.data,
      email: normalizedEmail,
      passwordHash,
      role: USER_ROLES.ADMIN,
      isActive: true,
    });

    return { status: 'created', admin: toPublicUser(document) };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(
        409,
        'ADMIN_EMAIL_ALREADY_REGISTERED',
        'An account with that email address already exists.',
      );
    }

    throw error;
  }
}
