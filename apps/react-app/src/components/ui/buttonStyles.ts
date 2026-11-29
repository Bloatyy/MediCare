export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
}

/** Shared class name builder so links and buttons look identical. */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  block = false,
  className,
}: ButtonStyleOptions = {}): string {
  return [
    'mc-btn',
    `mc-btn--${variant}`,
    `mc-btn--${size}`,
    block ? 'mc-btn--block' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
}
