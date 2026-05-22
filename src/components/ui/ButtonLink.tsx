import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/cn';

type ButtonLinkProps = {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  external?: boolean;
  className?: string;
};

const variants = {
  primary:
    'bg-cyan-pulse text-ink-950 shadow-glow hover:bg-cyan-soft hover:shadow-[0_0_64px_rgba(0,229,255,.28)]',
  secondary:
    'border border-white/16 bg-white/8 text-white hover:border-cyan-soft/50 hover:bg-white/12',
  ghost: 'text-white/78 hover:text-white',
};

export function ButtonLink({
  href,
  children,
  variant = 'primary',
  external = false,
  className,
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={cn(
        'focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition duration-200',
        variants[variant],
        className,
      )}
    >
      <span>{children}</span>
      {external ? <ArrowUpRight aria-hidden="true" size={16} /> : null}
    </a>
  );
}
