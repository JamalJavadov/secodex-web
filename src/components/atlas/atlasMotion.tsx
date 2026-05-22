import type { ReactNode } from 'react';

export function SectionLabel({ children }: { children: string }) {
  return <div className="mb-10 font-mono text-xs font-medium uppercase tracking-[0.24em] text-atlas-on-surface-variant">{children}</div>;
}

export function TelemetryBlock({ children, className = '', label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <div className={className}>
      <div className="mb-2 font-mono text-xs font-medium text-atlas-on-surface-variant">{label}</div>
      {children}
    </div>
  );
}
