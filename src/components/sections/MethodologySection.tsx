import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { methodology } from '../../content/siteContent';
import { SectionHeader } from '../ui/SectionHeader';

type MethodStepProps = {
  item: (typeof methodology)[number];
  index: number;
};

function MethodStep({ item, index }: MethodStepProps) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 82%', 'end 42%'],
  });
  const x = useTransform(scrollYProgress, [0, 1], [index % 2 ? 36 : -36, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.58, 1]);

  return (
    <motion.article
      ref={ref}
      style={reducedMotion ? undefined : { x, opacity }}
      className="relative border border-white/10 bg-ink-900/64 p-5"
    >
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-cyan-soft">
        {String(index + 1).padStart(2, '0')}
      </span>
      <h3 className="mt-5 text-2xl font-semibold">{item.step}</h3>
      <p className="mt-3 leading-7 text-white/62">{item.text}</p>
    </motion.article>
  );
}

export function MethodologySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 78%', 'end 28%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.04, 1]);

  return (
    <section ref={sectionRef} id="methodology" aria-labelledby="methodology-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.78fr_1.22fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              id="methodology-heading"
              title="Metodologiya aydın scope və praktik düzəliş ritmi üzərində qurulur."
              lead="Məqsəd sadəcə tapıntı siyahısı deyil; komandanın nəyi, niyə və hansı prioritetlə dəyişməli olduğunu anlamasıdır."
            />
          </div>
          <div className="relative grid gap-4 overflow-hidden">
            <motion.div
              aria-hidden="true"
              style={reducedMotion ? undefined : { scaleY: lineScale }}
              className="absolute bottom-0 left-6 top-0 hidden w-px origin-top bg-gradient-to-b from-cyan-soft via-violet-soft to-transparent md:block"
            />
            {methodology.map((item, index) => (
              <MethodStep key={item.step} item={item} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
