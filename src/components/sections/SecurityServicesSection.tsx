import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { securityServices } from '../../content/siteContent';
import { cn } from '../../lib/cn';
import { SectionHeader } from '../ui/SectionHeader';

type ServiceCardProps = {
  service: (typeof securityServices)[number];
  index: number;
};

const toneClasses: Record<string, string> = {
  cyan: 'border-cyan-soft/20 bg-cyan-pulse/7 text-cyan-soft',
  violet: 'border-violet-soft/20 bg-violet-pulse/8 text-violet-soft',
  red: 'border-red-alert/24 bg-red-alert/8 text-red-soft',
};

const toneTextClasses: Record<string, string> = {
  cyan: 'text-cyan-soft',
  violet: 'text-violet-soft',
  red: 'text-red-soft',
};

function ServiceCard({ service, index }: ServiceCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 86%', 'end 38%'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [36, -index * 10]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.94 + index * 0.006]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, index % 2 ? -2 : 2]);

  return (
    <motion.article
      ref={cardRef}
      style={reducedMotion ? undefined : { y, scale, rotateX }}
      className="relative min-h-[250px] border border-white/10 bg-ink-900/78 p-6 shadow-glow backdrop-blur-xl lg:sticky lg:top-28"
    >
      <div className="flex items-start justify-between gap-4">
        <div
          className={cn(
            'grid size-12 place-items-center border',
            toneClasses[service.tone],
          )}
        >
          <service.icon aria-hidden="true" size={23} />
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/38">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <p className={cn('mt-8 font-mono text-xs uppercase tracking-[0.2em]', toneTextClasses[service.tone])}>
        {service.label}
      </p>
      <h3 className="mt-3 text-3xl font-semibold">{service.title}</h3>
      <p className="mt-4 max-w-xl leading-7 text-white/64">{service.text}</p>
    </motion.article>
  );
}

export function SecurityServicesSection() {
  return (
    <section id="services" aria-labelledby="services-heading" className="relative py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.78fr_1.22fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeader
              id="services-heading"
              title="Security services əsas xəttdir."
              lead="Bu xidmətlər formal iddia kimi şişirdilmir; SECODEX-in təhlükəsizlik fokusu və praktik capability istiqamətləri kimi təqdim olunur."
            />
          </div>
          <div className="grid gap-4 [perspective:1200px]">
            {securityServices.map((service, index) => (
              <ServiceCard key={service.title} service={service} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
