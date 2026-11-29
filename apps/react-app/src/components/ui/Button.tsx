import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { buttonClassName } from './buttonStyles';
import type { ButtonSize, ButtonVariant } from './buttonStyles';

export type { ButtonSize, ButtonVariant };

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  block = false,
  iconLeft,
  iconRight,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClassName({ variant, size, block, className })} {...rest}>
      {iconLeft ? (
        <span className="mc-btn__icon" aria-hidden="true">
          {iconLeft}
        </span>
      ) : null}
      <span className="mc-btn__label">{children}</span>
      {iconRight ? (
        <span className="mc-btn__icon" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </button>
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  block = false,
  iconLeft,
  iconRight,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <a className={buttonClassName({ variant, size, block, className })} {...rest}>
      {iconLeft ? (
        <span className="mc-btn__icon" aria-hidden="true">
          {iconLeft}
        </span>
      ) : null}
      <span className="mc-btn__label">{children}</span>
      {iconRight ? (
        <span className="mc-btn__icon" aria-hidden="true">
          {iconRight}
        </span>
      ) : null}
    </a>
  );
}
