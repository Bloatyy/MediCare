import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { AuthProvider } from '../auth/AuthProvider';

/** Renders a component inside the authentication provider. */
export function renderWithAuth(ui: ReactElement) {
  return render(<AuthProvider>{ui}</AuthProvider>);
}
