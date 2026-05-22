import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type GlassPanelProps = {
  children: ReactNode;
  className?: string;
};

export function GlassPanel({ children, className }: GlassPanelProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border border-white/10 bg-white/[0.055] p-6 shadow-glow backdrop-blur-xl',
        className,
      )}
    >
      {children}
    </div>
  );
}
