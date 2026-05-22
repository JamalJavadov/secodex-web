import type { ReactNode } from 'react';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ShieldCheck } from 'lucide-react';
import { hero, links, securityTools } from '../../content/siteContent';
import { ButtonLink } from '../ui/ButtonLink';

type HeroSectionProps = {
  visual: ReactNode;
};

export function HeroSection({ visual }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.5]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, -86]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 1.045]);
  const mapY = useTransform(scrollYProgress, [0, 1], [0, 68]);
  const mapOpacity = useTransform(scrollYProgress, [0, 1], [0.58, 0.18]);

  return (
    <section ref={sectionRef} className="relative isolate min-h-screen overflow-hidden pb-16 pt-28 sm:pt-32">
      <div className="absolute inset-0 -z-10 bg-radial-cyan" aria-hidden="true" />
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: mapY, opacity: mapOpacity }}
        className="hero-map pointer-events-none absolute inset-x-0 top-24 -z-10 mx-auto h-[520px] w-[min(1040px,calc(100%-32px))]"
      />
      <div className="section-shell grid min-h-[calc(100vh-8.75rem)] items-center gap-9 lg:grid-cols-[0.94fr_1.06fr]">
        <div className="relative z-10 max-w-3xl">
          <motion.p
            aria-label="SECODEX"
            style={reducedMotion ? undefined : { y: wordmarkY, opacity: wordmarkOpacity }}
            className="mb-5 text-[clamp(3.25rem,10vw,7.25rem)] font-black uppercase leading-[0.86] tracking-[0.055em] text-white"
          >
            SECODEX
          </motion.p>
          <h1 className="max-w-3xl text-balance text-[clamp(2.15rem,4.8vw,4.9rem)] font-semibold leading-[1.02] tracking-normal">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-white/72 sm:text-lg">
            {hero.lead}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href={links.contact} className="px-6">
              {hero.primaryCta}
            </ButtonLink>
            <ButtonLink href="#services" variant="secondary" className="px-6">
              {hero.secondaryCta}
            </ButtonLink>
          </div>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="SECODEX təhlükəsizlik fokusları">
            {securityTools.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-2 border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/68"
              >
                <item.icon aria-hidden="true" size={14} />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <motion.div
          style={reducedMotion ? undefined : { y: visualY, scale: visualScale }}
          className="hero-visual relative h-[360px] overflow-hidden border border-cyan-soft/12 bg-white/[0.026] shadow-glow sm:h-[430px] lg:h-[600px]"
        >
          <div className="absolute inset-0 bg-security-grid opacity-70" aria-hidden="true" />
          <div className="absolute left-5 top-5 z-10 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cyan-soft/78">
            <ShieldCheck aria-hidden="true" size={15} />
            Secure core
          </div>
          <div className="absolute right-5 top-5 z-10 hidden text-xs font-semibold uppercase tracking-[0.18em] text-white/40 sm:block">
            Pentest / Defense
          </div>
          {visual}
        </motion.div>
      </div>
      <a
        href="#services"
        className="focus-ring absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-sm text-white/62 transition hover:text-white md:flex"
      >
        Davam et <ArrowDown aria-hidden="true" size={16} />
      </a>
    </section>
  );
}
