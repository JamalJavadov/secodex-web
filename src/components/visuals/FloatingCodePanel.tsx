import { motion, useReducedMotion } from 'framer-motion';

const lines = [
  'scope.assets.map()',
  'attackSurface.scan()',
  'risk.prioritize(findings)',
  'defense.harden().retest()',
];

export function FloatingCodePanel() {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={reducedMotion ? false : { opacity: 0, y: 18, rotate: -2 }}
      animate={reducedMotion ? undefined : { opacity: 1, y: [0, -10, 0], rotate: [-2, 1, -2] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-5 left-5 hidden w-72 border border-cyan-soft/18 bg-ink-950/78 p-4 shadow-glow backdrop-blur-xl sm:block"
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-cyan-soft" />
        <span className="size-2.5 rounded-full bg-violet-soft" />
        <span className="size-2.5 rounded-full bg-white/35" />
      </div>
      <div className="space-y-2 font-mono text-xs text-white/70">
        {lines.map((line) => (
          <p key={line}>
            <span className="text-cyan-soft">›</span> {line}
          </p>
        ))}
      </div>
    </motion.div>
  );
}
