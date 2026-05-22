import { trainingItems } from '../../content/siteContent';
import { SectionLabel } from '../atlas/atlasMotion';
import { AnimatedLine } from '../motion/AnimatedLine';
import { ScrollReveal } from '../motion/ScrollReveal';

export function TrainingSection() {
  return (
    <section className="relative border-t border-atlas-outline-variant py-16" id="training">
      <AnimatedLine className="absolute left-0 top-0 h-px w-full bg-atlas-outline" intensity="calm" />
      <SectionLabel>[ TRAINING SUPPORT ]</SectionLabel>
      <div className="grid gap-8 lg:grid-cols-3">
        {trainingItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <ScrollReveal key={item.title} delay={index * 0.06} intensity="calm">
              <article className="border-l border-atlas-outline-variant pl-6 transition-colors hover:border-atlas-tertiary/60">
                <Icon aria-hidden="true" className="text-atlas-tertiary" size={20} />
                <h3 className="mt-5 text-xl font-medium text-atlas-on-surface">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-atlas-on-surface-variant">{item.text}</p>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
