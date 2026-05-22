import { BrainCircuit } from 'lucide-react';
import { aiWorkflow } from '../../content/siteContent';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function AiBootcampSection() {
  return (
    <section
      id="ai-bootcamp"
      aria-labelledby="ai-bootcamp-heading"
      className="relative overflow-hidden py-24 sm:py-32"
    >
      <div className="absolute inset-x-0 top-1/4 -z-10 h-80 bg-radial-violet" aria-hidden="true" />
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <SectionHeader
            id="ai-bootcamp-heading"
            title="AI Coding Bootcamp: AI ilə real development workflow."
            lead="Bu istiqamət AI-ni sadə kod generatoru kimi yox, analiz, tətbiq, review, test, debugging və portfolio hazırlığı üçün texniki əməkdaş kimi öyrədir."
          />
          <Reveal>
            <div className="relative rounded-[2rem] border border-violet-soft/18 bg-violet-pulse/8 p-5 shadow-violet">
              <div className="mb-5 flex items-center gap-3 px-2 pt-2">
                <BrainCircuit aria-hidden="true" className="text-violet-soft" size={30} />
                <p className="font-mono text-sm uppercase tracking-[0.22em] text-violet-soft/78">
                  AI-assisted loop
                </p>
              </div>
              <div className="grid gap-3">
                {aiWorkflow.map((item, index) => (
                  <div
                    key={item.step}
                    className="grid gap-3 rounded-2xl border border-white/10 bg-ink-950/72 p-4 sm:grid-cols-[88px_1fr] sm:items-center"
                  >
                    <span className="font-mono text-sm text-cyan-soft">
                      {String(index + 1).padStart(2, '0')} / {item.step}
                    </span>
                    <p className="leading-7 text-white/70">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
