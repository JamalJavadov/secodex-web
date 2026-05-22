import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useRef, type Ref } from 'react';
import { attackPath } from '../../content/siteContent';
import { SectionLabel } from '../atlas/atlasMotion';
import { tone } from '../atlas/atlasTone';
import { ScrollReveal } from '../motion/ScrollReveal';

const phaseWindows = [
  [0.02, 0.1, 0.22],
  [0.2, 0.3, 0.42],
  [0.4, 0.5, 0.62],
  [0.6, 0.7, 0.82],
  [0.8, 0.9, 0.98],
] as const;

export function AttackPathSection() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  if (reduceMotion) {
    return <StaticAttackPathSection sectionRef={ref} />;
  }

  return (
    <section ref={ref} className="scroll-mt-[var(--nav-height)] py-16 lg:h-[450vh] lg:py-0" id="methodology" aria-labelledby="attack-path-heading">
      <div
        className="lg:sticky lg:top-[var(--nav-height)] lg:grid lg:h-[calc(100vh-var(--nav-height))] lg:items-center"
        data-testid="attack-path-sticky-stage"
      >
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
          <AttackPathCopy progress={scrollYProgress} />

          <div className="hidden lg:block" data-testid="attack-path-desktop-scene">
            <DesktopAttackScene progress={scrollYProgress} reduced={Boolean(reduceMotion)} />
          </div>

          <div className="grid gap-4 lg:hidden">
            {attackPath.map((step, index) => (
              <ScrollReveal key={step.phase} delay={index * 0.05} intensity="calm">
                <article className="atlas-panel relative p-6">
                  <div className={`grid size-10 place-items-center rounded-full border-2 bg-atlas-surface-container font-mono text-[11px] ${tone(step.tone)}`}>
                    {step.phase}
                  </div>
                  <h3 className="mt-5 text-xl font-medium text-atlas-on-surface">{step.label}</h3>
                  <p className="mt-3 font-mono text-[11px] leading-5 text-atlas-on-surface-variant">{step.text}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StaticAttackPathSection({ sectionRef }: { sectionRef: Ref<HTMLElement> }) {
  return (
    <section ref={sectionRef} className="scroll-mt-[var(--nav-height)] py-16" id="methodology" aria-labelledby="attack-path-heading">
      <SectionLabel>[ RİSKLƏRİN İDARƏEDİLMƏSİ YOLU ]</SectionLabel>
      <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
        <div className="max-w-xl">
          <h2 id="attack-path-heading" className="text-4xl font-semibold tracking-[-0.04em] text-atlas-on-surface md:text-5xl">
            Attack Path Simulation
          </h2>
          <p className="mt-6 text-sm leading-6 text-atlas-on-surface-variant">
            Discover, Validate, Report, Harden və Retest mərhələləri risk xəritəsini ölçülə bilən müdafiə qərarına çevirir.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {attackPath.map((step) => (
            <article key={step.phase} className="atlas-panel relative p-6">
              <div className={`grid size-10 place-items-center rounded-full border-2 bg-atlas-surface-container font-mono text-[11px] ${tone(step.tone)}`}>
                {step.phase}
              </div>
              <h3 className="mt-5 text-xl font-medium text-atlas-on-surface">{step.label}</h3>
              <p className="mt-3 font-mono text-[11px] leading-5 text-atlas-on-surface-variant">{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AttackPathCopy({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="max-w-xl">
      <SectionLabel>[ RİSKLƏRİN İDARƏEDİLMƏSİ YOLU ]</SectionLabel>
      <ScrollReveal intensity="strong">
        <h2 id="attack-path-heading" className="text-4xl font-semibold tracking-[-0.04em] text-atlas-on-surface md:text-5xl">
          Attack Path Simulation
        </h2>
        <p className="mt-6 text-sm leading-6 text-atlas-on-surface-variant">
          Discover, Validate, Report, Harden və Retest mərhələləri risk xəritəsini ölçülə bilən müdafiə qərarına çevirir.
        </p>
      </ScrollReveal>

      <div className="mt-8 hidden gap-3 lg:grid" aria-label="Attack path phases">
        {attackPath.map((step, index) => (
          <PhaseCopyItem key={step.phase} index={index} progress={progress} />
        ))}
      </div>
    </div>
  );
}

function PhaseCopyItem({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const step = attackPath[index];
  const [start, active, end] = phaseWindows[index];
  const opacity = useTransform(progress, [Math.max(0, start - 0.08), active, Math.min(1, end + 0.08)], [0.28, 1, 0.5]);
  const x = useTransform(progress, [start, active, end], [-24, 0, 8]);
  const lineScale = useTransform(progress, [start, active, end], [0.24, 1, 0.5]);

  return (
    <motion.article className="relative border-l border-atlas-outline-variant pl-4" style={{ opacity, x }}>
      <motion.span className="absolute bottom-0 left-[-1px] top-0 w-px bg-atlas-primary" style={{ scaleY: lineScale, transformOrigin: 'top' }} aria-hidden="true" />
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-atlas-primary">{step.phase}</div>
      <h3 className="mt-1 text-base font-medium text-atlas-on-surface">{step.label}</h3>
      <p className="mt-1 font-mono text-[10px] leading-4 text-atlas-on-surface-variant">{step.text}</p>
    </motion.article>
  );
}

function DesktopAttackScene({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const pathLength = useTransform(progress, [0.03, 0.78, 0.96], [0, 1, 1]);
  const panelY = useTransform(progress, [0, 0.12, 0.92, 1], [38, 0, 0, -12]);
  const panelOpacity = useTransform(progress, [0, 0.1, 1], [0.42, 1, 1]);
  const panelScale = useTransform(progress, [0, 0.14, 1], [0.965, 1, 1]);
  const shieldScale = useTransform(progress, [0.58, 0.78, 0.96], [0.74, 1.03, 1.08]);
  const shieldOpacity = useTransform(progress, [0.5, 0.74, 0.96], [0, 0.82, 0.96]);
  const gridY = useTransform(progress, [0, 1], [18, -18]);

  return (
    <motion.div className="atlas-panel relative overflow-hidden p-8" style={reduced ? undefined : { opacity: panelOpacity, scale: panelScale, y: panelY }}>
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(to_right,rgba(95,243,225,.18)_1px,transparent_1px),linear-gradient(to_bottom,rgba(95,243,225,.14)_1px,transparent_1px)] [background-size:48px_48px]"
        style={reduced ? undefined : { y: gridY }}
      />
      <motion.div
        className="pointer-events-none absolute right-10 top-10 h-44 w-44 border-2 border-atlas-primary/55"
        style={reduced ? undefined : { opacity: shieldOpacity, scale: shieldScale }}
      />
      <svg className="absolute inset-x-8 top-24 h-24 w-[calc(100%-4rem)] overflow-visible" viewBox="0 0 920 120" aria-hidden="true">
        <path d="M26 66 C 176 18, 252 102, 396 54 S 618 26, 766 70 S 858 98, 900 48" fill="none" stroke="rgba(60,74,71,.78)" strokeWidth="1.5" />
        <motion.path
          d="M26 66 C 176 18, 252 102, 396 54 S 618 26, 766 70 S 858 98, 900 48"
          fill="none"
          stroke="#5ff3e1"
          strokeLinecap="round"
          strokeWidth="3"
          style={reduced ? { pathLength: 1 } : { pathLength }}
        />
      </svg>

      <div className="relative grid grid-cols-5 gap-3 pt-32">
        {attackPath.map((step, index) => (
          <AttackPhaseMarker key={step.phase} index={index} progress={progress} reduced={reduced} />
        ))}
      </div>

      <div className="relative mt-10 grid gap-4 md:grid-cols-[1fr_1fr]">
        <ReportPanel progress={progress} reduced={reduced} />
        <DefensePanel progress={progress} reduced={reduced} />
      </div>
    </motion.div>
  );
}

function AttackPhaseMarker({ index, progress, reduced }: { index: number; progress: MotionValue<number>; reduced: boolean }) {
  const step = attackPath[index];
  const [start, active, end] = phaseWindows[index];
  const opacity = useTransform(progress, [Math.max(0, start - 0.1), active, Math.min(1, end + 0.1)], [0.24, 1, 0.62]);
  const y = useTransform(progress, [start, active, end], [42, 0, -14]);
  const scale = useTransform(progress, [start, active, end], [0.9, 1.08, 1]);
  const railScale = useTransform(progress, [start, active, end], [0, 1, 0.42]);

  return (
    <motion.article className="relative min-h-52 border-l border-atlas-outline-variant pl-4" style={reduced ? undefined : { opacity, scale, y }}>
      <motion.span className="absolute bottom-0 left-[-1px] top-0 w-px bg-atlas-primary" style={reduced ? undefined : { scaleY: railScale, transformOrigin: 'top' }} aria-hidden="true" />
      <div className={`grid size-11 place-items-center rounded-full border-2 bg-atlas-surface-container font-mono text-[11px] shadow-[0_0_22px_rgba(95,243,225,0.14)] ${tone(step.tone)}`}>
        {step.phase}
      </div>
      <h3 className="mt-5 text-xl font-medium text-atlas-on-surface">{step.label}</h3>
      <p className="mt-3 font-mono text-[11px] leading-5 text-atlas-on-surface-variant">{step.text}</p>
    </motion.article>
  );
}

function ReportPanel({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const opacity = useTransform(progress, [0.3, 0.48, 0.72], [0, 1, 0.84]);
  const y = useTransform(progress, [0.3, 0.48, 0.72], [40, 0, -10]);
  const scale = useTransform(progress, [0.3, 0.48, 0.72], [0.94, 1, 0.99]);

  return (
    <motion.div className="border border-atlas-tertiary/50 bg-atlas-surface-container-low/70 p-5" style={reduced ? undefined : { opacity, scale, y }}>
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-atlas-tertiary">Evidence report layer</div>
      <div className="mt-5 grid gap-2">
        {['Validated exploit path', 'Business risk priority', 'Remediation checkpoint'].map((item, index) => (
          <ReportRow key={item} index={index} progress={progress} reduced={reduced} item={item} />
        ))}
      </div>
    </motion.div>
  );
}

function ReportRow({ index, item, progress, reduced }: { index: number; item: string; progress: MotionValue<number>; reduced: boolean }) {
  const start = 0.42 + index * 0.055;
  const opacity = useTransform(progress, [start, start + 0.08], [0, 1]);
  const x = useTransform(progress, [start, start + 0.08], [-22, 0]);

  return (
    <motion.div
      className="flex items-center justify-between border border-atlas-outline-variant px-3 py-2 font-mono text-[11px] text-atlas-on-surface-variant"
      style={reduced ? undefined : { opacity, x }}
    >
      <span>{item}</span>
      <span className="text-atlas-tertiary">LOCK</span>
    </motion.div>
  );
}

function DefensePanel({ progress, reduced }: { progress: MotionValue<number>; reduced: boolean }) {
  const opacity = useTransform(progress, [0.56, 0.76, 0.96], [0, 1, 1]);
  const x = useTransform(progress, [0.56, 0.76, 0.96], [42, 0, 0]);
  const scale = useTransform(progress, [0.56, 0.76, 0.96], [0.94, 1, 1]);

  return (
    <motion.div className="border border-atlas-primary/55 bg-atlas-surface-container-low/70 p-5" style={reduced ? undefined : { opacity, scale, x }}>
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-atlas-primary">Hardening resolution</div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {['Patch', 'Monitor', 'Retest'].map((item, index) => (
          <DefenseTile key={item} index={index} progress={progress} reduced={reduced} item={item} />
        ))}
      </div>
    </motion.div>
  );
}

function DefenseTile({ index, item, progress, reduced }: { index: number; item: string; progress: MotionValue<number>; reduced: boolean }) {
  const start = 0.74 + index * 0.055;
  const opacity = useTransform(progress, [start, start + 0.08], [0.18, 1]);
  const y = useTransform(progress, [start, start + 0.08], [18, 0]);

  return (
    <motion.div
      className="grid min-h-20 place-items-center border border-atlas-outline-variant text-center font-mono text-[11px] text-atlas-on-surface"
      style={reduced ? undefined : { opacity, y }}
    >
      {item}
    </motion.div>
  );
}
