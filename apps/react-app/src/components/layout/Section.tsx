import type { ReactNode } from 'react';

export type SectionTone = 'default' | 'subtle' | 'muted';

export interface SectionProps {
  id?: string;
  tone?: SectionTone;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}

export function Section({ id, tone = 'default', labelledBy, className, children }: SectionProps) {
  const toneClass =
    tone === 'subtle' ? ' mc-section--subtle' : tone === 'muted' ? ' mc-section--muted' : '';

  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={[`mc-section${toneClass}`, className ?? ''].filter(Boolean).join(' ')}
    >
      {children}
    </section>
  );
}
