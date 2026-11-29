import { checkPasswordStrength, isValidEmail, isValidPhone } from '@medicare/shared';

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface LoginFormErrors {
  email?: string;
  password?: string;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
}

export interface RegisterFormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phone?: string;
}

/** Validates the sign-in form. */
export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};

  if (values.email.trim().length === 0) {
    errors.email = 'Enter the email address of your account.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (values.password.length === 0) {
    errors.password = 'Enter your password.';
  }

  return errors;
}

/** Validates the registration form with the same rules as the API. */
export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Enter your full name.';
  }

  if (values.email.trim().length === 0) {
    errors.email = 'Enter an email address.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  const strength = checkPasswordStrength(values.password);

  if (!strength.valid) {
    errors.password = strength.issues.join(' ');
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'The two passwords do not match.';
  }

  if (values.phone.trim().length > 0 && !isValidPhone(values.phone)) {
    errors.phone = 'Enter a phone number with 6 to 19 digits.';
  }

  return errors;
}

/** Returns true when an error map holds at least one message. */
export function hasErrors<T extends object>(errors: T): boolean {
  const values = Object.values(errors as unknown as Record<string, unknown>);

  return values.some((message) => Boolean(message));
}
