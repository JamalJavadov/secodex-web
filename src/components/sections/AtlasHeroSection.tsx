import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { hero, links } from '../../content/siteContent';
import { TelemetryBlock } from '../atlas/atlasMotion';

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, -46]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 0.955]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.82, 1], [1, 1, 0.72]);
  const telemetryX = useTransform(scrollYProgress, [0, 0.62, 1], [0, -34, -64]);
  const telemetryOpacity = useTransform(scrollYProgress, [0, 0.66, 1], [1, 0.76, 0.22]);
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, 124]);
  const railScale = useTransform(scrollYProgress, [0, 0.58, 1], [0.08, 0.82, 1]);
  const ctaY = useTransform(scrollYProgress, [0, 0.62, 1], [0, -8, -18]);

  return (
    <section ref={ref} className="relative flex min-h-[760px] flex-col justify-center py-24">
      <motion.div
        className="pointer-events-none absolute inset-x-[-8%] top-8 -z-10 h-[560px] opacity-20 [background:radial-gradient(circle_at_center,rgba(95,243,225,0.55),transparent_68%)]"
        style={reduceMotion ? undefined : { y: backgroundY }}
      />
      <div className="grid gap-8 md:grid-cols-12">
        <motion.aside
          className="hidden flex-col gap-8 border-r border-atlas-outline-variant pr-6 pt-12 md:col-span-3 md:flex"
          style={reduceMotion ? undefined : { opacity: telemetryOpacity, x: telemetryX }}
        >
          <TelemetryBlock label="[ SİSTEM STATUSU ]">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-atlas-primary motion-safe:animate-pulse" aria-hidden="true" />
              <span className="font-mono text-[11px] text-atlas-primary">NOMİNAL</span>
            </div>
          </TelemetryBlock>
          <TelemetryBlock label="[ KOORDİNATLAR ]">
            <div className="font-mono text-[11px] text-atlas-on-surface">40.4093° N, 49.8671° E</div>
            <div className="mt-1 font-mono text-[11px] text-atlas-on-surface-variant">BAKU NODE ACTIVE</div>
          </TelemetryBlock>
          <TelemetryBlock label="[ AKTİV PROTOKOLLAR ]" className="mt-auto pb-12">
            {['SEC-AUTH-v4', 'NET-DEF-v2', 'DAT-ENC-v9'].map((item) => (
              <div key={item} className="font-mono text-[11px] text-atlas-on-surface">
                {item}
              </div>
            ))}
          </TelemetryBlock>
        </motion.aside>

        <div className="relative flex flex-col justify-center md:col-span-9">
          <motion.div style={reduceMotion ? undefined : { opacity: titleOpacity, scale: titleScale, y: titleY }} className="origin-left">
            <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-[-0.04em] text-atlas-on-surface md:text-5xl lg:text-[56px]">
              {hero.title}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-atlas-on-surface-variant">{hero.lead}</p>
            <motion.div
              className="mt-12 flex flex-wrap gap-4"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={reduceMotion ? undefined : { opacity: 1 }}
              transition={{ delay: 0.34, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={reduceMotion ? undefined : { y: ctaY }}
            >
              <a href={links.contact} className="focus-ring atlas-button atlas-button-primary">
                <span>{hero.primaryCta}</span>
                <ArrowRight aria-hidden="true" size={14} />
              </a>
              <a href={links.methodology} className="focus-ring atlas-button atlas-button-ghost">
                {hero.secondaryCta}
              </a>
            </motion.div>
          </motion.div>
          <motion.div
            className="absolute right-0 top-0 hidden border-b border-l border-atlas-outline-variant bg-atlas-surface/50 p-4 font-mono text-[11px] text-atlas-on-surface-variant lg:block"
            initial={reduceMotion ? false : { opacity: 0, x: 34 }}
            animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
            transition={{ duration: 0.66, ease: [0.22, 1, 0.36, 1] }}
            style={reduceMotion ? undefined : { scaleX: railScale, transformOrigin: 'right' }}
          >
            OP-CODE: ALPHA
          </motion.div>
        </div>
      </div>
    </section>
  );
}
