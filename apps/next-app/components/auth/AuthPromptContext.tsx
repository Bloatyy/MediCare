'use client';

import { createContext, useContext } from 'react';

/** What the visitor was trying to do when the sign-in prompt opened. */
export interface AuthPromptRequest {
  /** For example "Sign in to add Cetirizine 10 mg to your cart." */
  message?: string;
  /** The path to come back to after signing in. */
  returnPath?: string;
}

export interface AuthPromptContextValue {
  openAuthPrompt: (request?: AuthPromptRequest) => void;
}

export const AuthPromptContext = createContext<AuthPromptContextValue | null>(null);

/** Used only without a provider (a component rendered on its own). */
const NO_PROMPT: AuthPromptContextValue = { openAuthPrompt: () => undefined };

/**
 * Opens the centred sign-in / sign-up dialog. The root layout always renders
 * the provider, so the fallback only matters for isolated rendering.
 */
export function useAuthPrompt(): AuthPromptContextValue {
  return useContext(AuthPromptContext) ?? NO_PROMPT;
}
