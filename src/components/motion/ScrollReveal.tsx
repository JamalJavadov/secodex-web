import type { ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  intensity?: 'strong' | 'medium' | 'calm' | 'minimal';
};

const travel = {
  strong: 'clamp(44px, 7vw, 104px)',
  medium: 'clamp(32px, 5vw, 72px)',
  calm: 'clamp(22px, 3.5vw, 48px)',
  minimal: 'clamp(12px, 2vw, 24px)',
};

const scaleStart = {
  strong: 0.95,
  medium: 0.965,
  calm: 0.975,
  minimal: 0.99,
};

const opacityStart = {
  strong: 0,
  medium: 0.12,
  calm: 0.24,
  minimal: 0.46,
};

export function ScrollReveal({ children, className = '', delay = 0, intensity = 'medium' }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 22%'],
  });

  const start = Math.min(delay, 0.45);
  const y = useTransform(scrollYProgress, [start, start + 0.42, 1], [travel[intensity], '0px', intensity === 'strong' ? '-18px' : '0px']);
  const opacity = useTransform(scrollYProgress, [start, start + 0.34, 0.98, 1], [opacityStart[intensity], 1, 1, 0.96]);
  const scale = useTransform(scrollYProgress, [start, start + 0.4, 1], [scaleStart[intensity], 1, 1]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div ref={ref} className={className} style={{ opacity, scale, y, willChange: 'transform, opacity' }}>
      {children}
    </motion.div>
  );
}
