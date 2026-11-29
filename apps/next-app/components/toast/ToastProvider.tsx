'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { AlertCircle, Check, X } from 'lucide-react';

import { ToastContext } from './ToastContext';
import type { ToastContextValue, ToastInput } from './ToastContext';

/** Long enough to read and reach the action, short enough not to linger. */
const TOAST_DURATION_MS = 4500;
/** Older toasts are dropped so a burst of clicks never covers the page. */
const MAX_TOASTS = 3;

interface ActiveToast extends ToastInput {
  id: number;
}

export interface ToastProviderProps {
  children: ReactNode;
}

/**
 * Renders the toast stack of the storefront.
 *
 * The stack is a polite live region, so screen readers announce each toast
 * without moving the focus away from what the customer was doing.
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);

    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (toast: ToastInput) => {
      nextId.current += 1;
      const id = nextId.current;

      setToasts((current) => [...current, { ...toast, id }].slice(-MAX_TOASTS));
      timers.current.set(
        id,
        window.setTimeout(() => dismiss(id), TOAST_DURATION_MS),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;

    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
      pending.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="mc-toaster" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={'mc-toast' + (toast.tone === 'error' ? ' mc-toast--error' : '')}
          >
            <span className="mc-toast__icon" aria-hidden="true">
              {toast.tone === 'error' ? <AlertCircle size={16} /> : <Check size={16} />}
            </span>
            <span className="mc-toast__body">
              <span className="mc-toast__title">{toast.title}</span>
              {toast.description ? (
                <span className="mc-toast__text">{toast.description}</span>
              ) : null}
            </span>
            {toast.action ? (
              <Link
                className="mc-toast__action"
                href={toast.action.href}
                onClick={() => dismiss(toast.id)}
              >
                {toast.action.label}
              </Link>
            ) : null}
            <button
              className="mc-toast__close"
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismiss(toast.id)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
