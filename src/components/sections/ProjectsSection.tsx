import { projectTypes } from '../../content/siteContent';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-heading" className="py-24">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr]">
          <SectionHeader
            id="projects-heading"
            title="Praktik layihələr öyrənməni portfolioya çevirir."
            lead="Burada məqsəd hazır nəticə iddiası deyil; öyrənənin addım-addım real iş çıxarmağı öyrənməsidir."
          />
          <div className="grid gap-4">
            {projectTypes.map((project, index) => (
              <Reveal key={project} delay={index * 0.06}>
                <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-ink-900/48 p-6">
                  <div className="absolute inset-y-0 left-0 w-1 bg-cyan-pulse/70 transition group-hover:bg-violet-soft" />
                  <p className="font-mono text-sm text-white/38">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="mt-4 text-2xl font-semibold text-white/88">{project}</h3>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
