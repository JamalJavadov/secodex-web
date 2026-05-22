import { motion } from 'framer-motion';
import { capabilities } from '../../content/siteContent';
import { SectionLabel } from '../atlas/atlasMotion';
import { tone } from '../atlas/atlasTone';
import { AnimatedLine } from '../motion/AnimatedLine';
import { ScrollReveal } from '../motion/ScrollReveal';

export function CapabilitiesSection() {
  return (
    <section className="relative border-t border-atlas-outline-variant py-16" id="services">
      <AnimatedLine className="absolute left-0 top-0 h-0.5 w-full bg-atlas-primary/60" intensity="strong" />
      <SectionLabel>[ CAPABILITIES MATRIX ]</SectionLabel>
      <div className="grid grid-cols-1 gap-1 md:grid-cols-12">
        {capabilities.map((item, index) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.code} delay={index * 0.06} intensity="strong" className={item.wide ? 'md:col-span-8' : 'md:col-span-4'}>
              <motion.article
                className="atlas-panel group relative h-full overflow-hidden p-8 transition-colors hover:border-atlas-primary/60"
                whileHover={{ y: -6, transition: { duration: 0.22 } }}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-px scale-x-0 bg-atlas-primary/70 transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
                <div className="absolute right-4 top-4 font-mono text-[11px] text-atlas-outline">{item.code}</div>
                <div className={`mb-6 grid size-12 place-items-center border bg-atlas-surface-container transition-transform duration-300 group-hover:-translate-y-1 ${tone(item.tone)}`}>
                  <Icon aria-hidden="true" size={20} />
                </div>
                <h3 className={`${item.wide ? 'text-3xl' : 'text-xl'} max-w-2xl font-medium tracking-[-0.02em] text-atlas-on-surface`}>
                  {item.title}
                </h3>
                <p className="mt-4 max-w-xl text-sm leading-6 text-atlas-on-surface-variant">{item.text}</p>
                {item.tags.length ? (
                  <div className="mt-8 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span key={tag} className={`border bg-atlas-surface-container-high px-2 py-1 font-mono text-[11px] transition-colors group-hover:border-atlas-primary/50 ${tone(item.tone)}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </motion.article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
