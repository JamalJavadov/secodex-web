import { workflowItems } from '../../content/siteContent';
import { GlassPanel } from '../ui/GlassPanel';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function DeveloperWorkflowSection() {
  return (
    <section id="workflow" aria-labelledby="workflow-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <SectionHeader
          id="workflow-heading"
          title="Developer workflow praktik bacarığın görünən hissəsidir."
          lead="Kod yazmaqdan əlavə, layihəni idarə etmək, problemi izləmək, dəyişiklikləri izah etmək və nəticəni təqdim etmək öyrənilir."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {workflowItems.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08}>
              <GlassPanel className="h-full">
                <item.icon aria-hidden="true" className="mb-8 text-cyan-soft" size={30} />
                <h3 className="text-2xl font-semibold">{item.title}</h3>
                <p className="mt-4 leading-7 text-white/62">{item.text}</p>
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
