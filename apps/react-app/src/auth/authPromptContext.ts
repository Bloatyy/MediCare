import { createContext, useContext } from 'react';

/** What the visitor was trying to do when the sign-in prompt opened. */
export interface AuthPromptRequest {
  /** For example "Sign in to add Cetirizine 10 mg to your cart." */
  message?: string;
  /** The storefront route to come back to after signing in. */
  returnHash?: string;
}

export interface AuthPromptContextValue {
  openAuthPrompt: (request?: AuthPromptRequest) => void;
}

export const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

/**
 * Opens the centred sign-in / sign-up dialog.
 *
 * Without a provider (a component rendered on its own in a test) the hook
 * falls back to the sign-in page, so a purchase action never dead-ends.
 */
export function useAuthPrompt(): AuthPromptContextValue {
  return (
    useContext(AuthPromptContext) ?? {
      openAuthPrompt: () => {
        window.location.hash = '#/login';
      },
    }
  );
}
