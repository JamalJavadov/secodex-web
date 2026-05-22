import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

type AnimatedLineProps = {
  className?: string;
  direction?: 'x' | 'y';
  origin?: 'left' | 'top';
  intensity?: 'strong' | 'medium' | 'calm';
};

export function AnimatedLine({ className = '', direction = 'x', origin = 'left', intensity = 'medium' }: AnimatedLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'end 34%'],
  });
  const end = intensity === 'strong' ? 0.52 : intensity === 'calm' ? 0.78 : 0.64;
  const scale = useTransform(scrollYProgress, [0, end], [0, 1]);
  const opacity = useTransform(scrollYProgress, [0, end * 0.75, 1], [0.24, 1, 0.9]);

  if (reduceMotion) {
    return <span ref={ref} className={className} aria-hidden="true" />;
  }

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      className={className}
      style={{
        scaleX: direction === 'x' ? scale : 1,
        scaleY: direction === 'y' ? scale : 1,
        opacity,
        transformOrigin: origin,
        willChange: 'transform, opacity',
      }}
    />
  );
}
