export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  id,
}: SectionHeadingProps) {
  return (
    <div
      className={['mc-section-heading', align === 'center' ? 'mc-section-heading--center' : '']
        .filter(Boolean)
        .join(' ')}
    >
      {eyebrow ? <span className="mc-eyebrow">{eyebrow}</span> : null}
      <h2 id={id} className="mc-section-heading__title">
        {title}
      </h2>
      {description ? <p className="mc-section-heading__description">{description}</p> : null}
    </div>
  );
}
