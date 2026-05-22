import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { hero } from '../../content/siteContent';

export function FinalCtaSection() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 86%', 'end 36%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 0.76], [0, 1]);
  const sideScale = useTransform(scrollYProgress, [0.08, 0.68], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 0.65], [56, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.58], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 0.65], [0.955, 1]);

  return (
    <section ref={ref} className="relative border-t border-atlas-outline-variant py-16 text-center" id="contact">
      <motion.span
        aria-hidden="true"
        className="absolute left-1/2 top-0 h-20 w-0.5 bg-atlas-primary/70"
        style={reduceMotion ? undefined : { scaleY: lineScale, transformOrigin: 'top' }}
      />
      <motion.span
        aria-hidden="true"
        className="absolute left-[12%] top-20 hidden h-px w-[28%] bg-atlas-outline-variant md:block"
        style={reduceMotion ? undefined : { scaleX: sideScale, transformOrigin: 'right' }}
      />
      <motion.span
        aria-hidden="true"
        className="absolute right-[12%] top-20 hidden h-px w-[28%] bg-atlas-outline-variant md:block"
        style={reduceMotion ? undefined : { scaleX: sideScale, transformOrigin: 'left' }}
      />
      <motion.div className="mx-auto max-w-3xl border border-atlas-outline-variant bg-atlas-surface/35 px-5 py-12 md:px-10" style={reduceMotion ? undefined : { opacity, scale, y }}>
        <h2 className="text-4xl font-semibold leading-tight tracking-[-0.04em] text-atlas-on-surface md:text-5xl">
          Komandanızın təhlükəsizlik risklərini daha aydın görmək istəyirsiniz?
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-atlas-on-surface-variant">
          SECODEX ilə attack surface, pentest, Red Team və Blue Team yanaşmasını daha sistemli və praktik formada qiymətləndirin.
        </p>
        <motion.a
          href="mailto:hello@secodex.az"
          className="focus-ring atlas-button atlas-button-primary mt-10 inline-flex px-10 py-4"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.6 }}
          transition={{ duration: 0.42, delay: 0.12 }}
        >
          <span>{hero.primaryCta}</span>
          <ArrowRight aria-hidden="true" size={14} />
        </motion.a>
      </motion.div>
    </section>
  );
}
