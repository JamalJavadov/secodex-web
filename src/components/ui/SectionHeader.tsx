import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn';

type SectionHeaderProps = {
  id?: string;
  title: string;
  lead: string;
  align?: 'left' | 'center';
  children?: ReactNode;
};

export function SectionHeader({ id, title, lead, align = 'left', children }: SectionHeaderProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}
    >
      <h2 id={id} className="text-balance text-3xl font-semibold tracking-normal sm:text-5xl">
        {title}
      </h2>
      <p className="mt-5 text-pretty text-base leading-7 text-white/66 sm:text-lg">{lead}</p>
      {children}
    </motion.div>
  );
}
