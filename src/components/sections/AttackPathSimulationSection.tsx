import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { attackPathPhases } from '../../content/siteContent';

const AttackPathSimulationVisual = lazy(() =>
  import('../visuals/AttackPathSimulationVisual').then((module) => ({
    default: module.AttackPathSimulationVisual,
  })),
);

function getPhaseFromProgress(value: number) {
  return Math.min(attackPathPhases.length - 1, Math.max(0, Math.round(value * (attackPathPhases.length - 1))));
}

function PhaseRail({
  activePhase,
  hoveredPhase,
  onHover,
}: {
  activePhase: number;
  hoveredPhase: number | null;
  onHover: (phase: number | null) => void;
}) {
  const currentPhase = hoveredPhase ?? activePhase;

  return (
    <div className="attack-path-rail" aria-label="Risk-to-resolution phase timeline">
      {attackPathPhases.map((phase, index) => {
        const active = currentPhase === index;

        return (
          <article
            key={phase.label}
            className={`attack-path-phase ${active ? 'attack-path-phase--active' : ''}`}
            onPointerEnter={() => onHover(index)}
            onPointerLeave={() => onHover(null)}
          >
            <div className="attack-path-phase__meta">
              <span>{phase.phase}</span>
              <span>{phase.label}</span>
            </div>
            <h3>{phase.title}</h3>
            <p>{phase.text}</p>
            <div className="attack-path-phase__footer">
              <span>{phase.detail}</span>
              <span>{phase.team}</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ReportOverlay({ activePhase, hoveredPhase }: { activePhase: number; hoveredPhase: number | null }) {
  const phase = hoveredPhase ?? activePhase;

  return (
    <div className="attack-path-report" aria-hidden="true">
      <div className="attack-path-report__topline">
        <span>finding stream</span>
        <span>{attackPathPhases[phase].label}</span>
      </div>
      <div className="attack-path-report__finding">
        <span className={phase === 1 ? 'is-red' : ''}>R-01</span>
        <div>
          <strong>Exposed service path</strong>
          <small>{phase < 2 ? 'observed signal' : 'prioritized remediation'}</small>
        </div>
      </div>
      <div className="attack-path-report__bars">
        <span style={{ width: phase >= 0 ? '82%' : '38%' }} />
        <span style={{ width: phase >= 2 ? '68%' : '34%' }} />
        <span style={{ width: phase >= 3 ? '54%' : '26%' }} />
      </div>
    </div>
  );
}

function StaticAttackPathVisual({ activePhase }: { activePhase: number }) {
  const phase = attackPathPhases[activePhase];

  return (
    <div className="attack-path-static" aria-hidden="true">
      <div className="attack-path-static__surface" />
      <div className="attack-path-static__node attack-path-static__node--primary" />
      <div className="attack-path-static__node attack-path-static__node--edge-a" />
      <div className="attack-path-static__node attack-path-static__node--edge-b" />
      <div className="attack-path-static__node attack-path-static__node--core" />
      <div className={`attack-path-static__route ${activePhase === 1 ? 'is-red' : ''}`} />
      <div className={`attack-path-static__defense ${activePhase >= 3 ? 'is-active' : ''}`} />
      <div className="attack-path-static__panel">
        <span>{phase.label}</span>
        <strong>{phase.detail}</strong>
      </div>
    </div>
  );
}

export function AttackPathSimulationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activePhase, setActivePhase] = useState(0);
  const [hoveredPhase, setHoveredPhase] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });
  const currentPhase = hoveredPhase ?? activePhase;
  const phaseName = attackPathPhases[currentPhase].label;
  const stageY = useTransform(scrollYProgress, [0, 0.25, 0.55, 0.82, 1], [18, -10, 8, -14, 0]);
  const redOpacity = useTransform(scrollYProgress, [0.1, 0.28, 0.44, 0.62], [0, 0.75, 0.34, 0.06]);
  const blueOpacity = useTransform(scrollYProgress, [0.55, 0.74, 1], [0.08, 0.7, 0.58]);
  const reportOpacity = useTransform(scrollYProgress, [0.32, 0.5, 0.68], [0.08, 0.92, 0.44]);
  const resolvedOpacity = useTransform(scrollYProgress, [0.74, 1], [0.1, 0.86]);
  const phaseSummary = useMemo(() => attackPathPhases.map((phase) => phase.label).join(' -> '), []);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setActivePhase(getPhaseFromProgress(latest));
  });

  return (
    <section
      ref={sectionRef}
      id="security"
      aria-labelledby="attack-path-heading"
      className="attack-path-section"
      data-active-phase={phaseName}
    >
      <span id="operations" className="anchor-target" aria-hidden="true" />
      <div className="section-shell">
        <div className="attack-path-sticky">
          <div className="attack-path-layout">
            <div className="attack-path-copy">
              <p className="attack-path-kicker">Attack Path Simulation</p>
              <h2 id="attack-path-heading">
                Risk aşkarlanır, sübut edilir və ölçülə bilən müdafiə qərarına çevrilir.
              </h2>
              <p>
                SECODEX hücum səthini xəritələyir, Red Team / Pentest ilə riski yoxlayır, tapıntıları hesabatlaşdırır və
                Blue Team hardening axını ilə retest üçün aydın yol yaradır.
              </p>
              <div className="sr-only">Risk-to-resolution phases: {phaseSummary}</div>
              <PhaseRail activePhase={activePhase} hoveredPhase={hoveredPhase} onHover={setHoveredPhase} />
            </div>

            <motion.div className="attack-path-stage" style={reducedMotion ? undefined : { y: stageY }}>
              <motion.div className="attack-path-red-field" style={reducedMotion ? undefined : { opacity: redOpacity }} />
              <motion.div className="attack-path-blue-field" style={reducedMotion ? undefined : { opacity: blueOpacity }} />
              <motion.div
                className="attack-path-report-field"
                style={reducedMotion ? undefined : { opacity: reportOpacity }}
              />
              <motion.div
                className="attack-path-resolved-field"
                style={reducedMotion ? undefined : { opacity: resolvedOpacity }}
              />
              <ReportOverlay activePhase={activePhase} hoveredPhase={hoveredPhase} />
              {!reducedMotion ? (
                <div className="hidden size-full lg:block">
                  <Suspense fallback={<StaticAttackPathVisual activePhase={activePhase} />}>
                    <AttackPathSimulationVisual
                      progress={scrollYProgress}
                      activePhase={activePhase}
                      hoveredPhase={hoveredPhase}
                    />
                  </Suspense>
                </div>
              ) : null}
              <div className={reducedMotion ? '' : 'lg:hidden'}>
                <StaticAttackPathVisual activePhase={activePhase} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
