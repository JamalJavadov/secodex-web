import { roadmap } from '../../content/siteContent';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function RoadmapSection() {
  return (
    <section id="roadmap" aria-labelledby="roadmap-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeader
          id="roadmap-heading"
          title="Öyrənmə yolu başlanğıcdan portfolioya qədər görünür."
          lead="Roadmap sadə ardıcıllıq kimi saxlanılır: əvvəl əsaslar, sonra layihə, daha sonra ixtisaslaşma və təqdim edilə bilən nəticə."
          align="center"
        />
        <div className="relative mt-16 grid gap-5 lg:grid-cols-5">
          <div className="absolute left-0 right-0 top-10 hidden h-px bg-gradient-to-r from-transparent via-cyan-soft/40 to-transparent lg:block" />
          {roadmap.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.06}>
              <article className="relative h-full rounded-3xl border border-white/10 bg-ink-900/62 p-5">
                <div className="mb-8 grid size-12 place-items-center rounded-full border border-cyan-soft/24 bg-ink-950 text-sm font-semibold text-cyan-soft">
                  {index + 1}
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="mt-4 text-sm leading-6 text-white/60">{step.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
