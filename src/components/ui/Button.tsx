import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'default' | 'primary' | 'filter';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
}

export interface PillLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'default' | 'primary';
  size?: ButtonSize;
}

function buildClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  active: boolean,
  extra?: string,
): string {
  const classes = ['ui-btn'];
  if (variant === 'primary') classes.push('primary');
  if (variant === 'filter') classes.push('ui-btn-filter');
  if (size === 'sm') classes.push('ui-btn-sm');
  if (active) classes.push('active');
  if (extra) classes.push(extra);
  return classes.join(' ');
}

export function Button({
  variant = 'default',
  size = 'md',
  active = false,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buildClassName(variant, size, active, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PillLink({
  variant = 'default',
  size = 'md',
  className,
  children,
  ...rest
}: PillLinkProps) {
  const classes = ['pill', 'ui-btn'];
  if (variant === 'primary') classes.push('primary');
  if (size === 'sm') classes.push('ui-btn-sm');
  if (className) classes.push(className);

  return (
    <a className={classes.join(' ')} {...rest}>
      {children}
    </a>
  );
}
