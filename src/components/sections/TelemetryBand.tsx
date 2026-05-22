import { telemetry } from '../../content/siteContent';
import { tone } from '../atlas/atlasTone';
import { AnimatedLine } from '../motion/AnimatedLine';
import { ScrollReveal } from '../motion/ScrollReveal';

export function TelemetryBand() {
  return (
    <section className="relative border-y border-atlas-outline-variant py-8" aria-label="Security telemetry phases">
      <AnimatedLine className="absolute left-0 top-0 h-0.5 w-full bg-atlas-primary/70" intensity="strong" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {telemetry.map((item, index) => (
          <ScrollReveal key={item.label} delay={index * 0.1} intensity="strong">
            <div
              className={`relative flex min-h-28 flex-col justify-end gap-2 border-l border-atlas-outline-variant bg-atlas-surface/20 pl-4 transition-colors hover:border-atlas-primary/60 ${tone(item.tone)}`}
            >
              <div className="font-mono text-xs font-medium uppercase text-atlas-on-surface-variant">{item.label}</div>
              <div className="font-mono text-[11px] text-atlas-on-surface">{item.title}</div>
              <div className="flex items-center gap-2 font-mono text-[10px] text-atlas-outline">
                <span className="size-1.5 bg-current shadow-[0_0_14px_currentColor]" aria-hidden="true" />
                {item.code}
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
