import type { Metadata } from 'next';

import { RegisterForm } from '../../components/auth/RegisterForm';
import { SiteHeader } from '../../components/SiteHeader';
import { sanitizeReturnPath } from '../../lib/returnPath';

export const metadata: Metadata = {
  title: 'Create your account | MediCare+',
  description: 'Create a MediCare+ account for prescriptions, orders and delivery updates.',
};

interface RegisterPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  // Where the visitor was before the sign-in prompt sent them here.
  const nextPath = sanitizeReturnPath(params.next);

  return (
    <>
      <a className="mc-skip-link" href="#main-content">
        Skip to main content
      </a>

      <SiteHeader />

      <main id="main-content">
        <section className="mc-section mc-section--subtle">
          <div className="mc-container mc-container--narrow">
            <RegisterForm nextPath={nextPath} />
          </div>
        </section>
      </main>
    </>
  );
}
