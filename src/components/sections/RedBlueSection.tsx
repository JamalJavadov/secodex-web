import { motion } from 'framer-motion';
import { redBlueModel } from '../../content/siteContent';
import { SectionLabel } from '../atlas/atlasMotion';
import { AnimatedLine } from '../motion/AnimatedLine';
import { ScrollReveal } from '../motion/ScrollReveal';

export function RedBlueSection() {
  return (
    <section className="relative border-t border-atlas-outline-variant py-16" id="redblue">
      <AnimatedLine className="absolute left-0 top-0 h-0.5 w-full bg-atlas-tertiary/55" intensity="strong" />
      <SectionLabel>[ RED / BLUE OPERATING MODEL ]</SectionLabel>
      <div className="grid gap-8 lg:grid-cols-[0.7fr_1fr]">
        <ScrollReveal intensity="medium">
          <h2 className="text-3xl font-semibold leading-tight tracking-[-0.03em] text-atlas-on-surface md:text-4xl">
            Hücum sübutu müdafiə qərarına çevrilir.
          </h2>
        </ScrollReveal>
        <div className="relative grid gap-1 sm:grid-cols-2">
          <AnimatedLine className="absolute left-1/2 top-10 hidden h-0.5 w-32 -translate-x-1/2 bg-atlas-tertiary/65 sm:block" intensity="strong" />
          {redBlueModel.map((item, index) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.label} delay={index * 0.12} intensity="medium">
                <motion.article className="atlas-panel group relative h-full overflow-hidden p-8" whileHover={{ y: -5 }}>
                  <span
                    className={`pointer-events-none absolute inset-y-0 left-0 w-0.5 scale-y-0 transition-transform duration-300 group-hover:scale-y-100 ${
                      index === 0 ? 'bg-atlas-error/70' : 'bg-atlas-primary/70'
                    }`}
                    aria-hidden="true"
                  />
                  <Icon aria-hidden="true" className={index === 0 ? 'text-atlas-error' : 'text-atlas-primary'} size={22} />
                  <div className="mt-6 font-mono text-xs font-medium uppercase tracking-[0.18em] text-atlas-tertiary">{item.label}</div>
                  <h3 className="mt-3 text-xl font-medium text-atlas-on-surface">{item.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-atlas-on-surface-variant">{item.text}</p>
                </motion.article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
