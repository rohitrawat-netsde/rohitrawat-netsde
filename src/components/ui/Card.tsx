import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article' | 'section';
  wide?: boolean;
  children: ReactNode;
}

export function Card({
  as = 'div',
  wide = false,
  className,
  children,
  ...rest
}: CardProps) {
  const classes = ['glass'];
  if (wide) classes.push('wide');
  if (className) classes.push(className);
  const combined = classes.join(' ');

  if (as === 'article') {
    return (
      <article className={combined} {...rest}>
        {children}
      </article>
    );
  }

  if (as === 'section') {
    return (
      <section className={combined} {...rest}>
        {children}
      </section>
    );
  }

  return (
    <div className={combined} {...rest}>
      {children}
    </div>
  );
}
