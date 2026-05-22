import { CheckCircle2, GraduationCap } from 'lucide-react';
import { academyTracks } from '../../content/siteContent';
import { GlassPanel } from '../ui/GlassPanel';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function AcademySection() {
  return (
    <section id="academy" aria-labelledby="academy-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <GlassPanel className="overflow-hidden p-0">
          <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[.95fr_1.05fr] lg:p-12">
            <SectionHeader
              id="academy-heading"
              title="Secodex Academy struktur və praktikanı birləşdirir."
              lead="Academy istiqaməti öyrənməni ardıcıl mövzular, tapşırıqlar, review düşüncəsi və real portfolio nəticəsinə bağlayır."
            />
            <Reveal>
              <div className="rounded-[1.65rem] border border-white/10 bg-ink-950/70 p-6">
                <div className="mb-7 flex items-center gap-3">
                  <GraduationCap aria-hidden="true" className="text-cyan-soft" size={28} />
                  <h3 className="text-xl font-semibold">Öyrənmə sistemi</h3>
                </div>
                <ul className="grid gap-4">
                  {academyTracks.map((track) => (
                    <li key={track} className="flex gap-3 text-white/72">
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0 text-cyan-soft" size={18} />
                      <span>{track}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </GlassPanel>
      </div>
    </section>
  );
}
