'use client';

import { createContext, useContext } from 'react';

/** A short confirmation shown in the corner of the storefront. */
export interface ToastInput {
  title: string;
  description?: string;
  tone?: 'success' | 'error';
  /** An optional follow-up link, for example "View cart". */
  action?: { label: string; href: string };
}

export interface ToastContextValue {
  showToast: (toast: ToastInput) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

/** A component rendered on its own (a test, a preview) simply shows nothing. */
const NO_TOASTS: ToastContextValue = { showToast: () => undefined };

/** Shows feedback that does not interrupt the customer. */
export function useToast(): ToastContextValue {
  return useContext(ToastContext) ?? NO_TOASTS;
}
