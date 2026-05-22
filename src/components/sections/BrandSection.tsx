import { brandPoints } from '../../content/siteContent';
import { GlassPanel } from '../ui/GlassPanel';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function BrandSection() {
  return (
    <section id="brand" aria-labelledby="brand-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-10 lg:grid-cols-[.95fr_1.05fr] lg:items-end">
          <SectionHeader
            id="brand-heading"
            title="SECODEX artıq təhlükəsizlik həlləri ətrafında qurulan brenddir."
            lead="Təlim və kontent qalır, amma əsas mesaj bizneslərə və komandalara riskləri anlamaq, test etmək və daha təhlükəsiz qurmaqda kömək etməkdir."
          />
          <Reveal>
            <p className="max-w-2xl text-pretty text-2xl leading-10 text-white/82">
              Offensive security, Blue Team müdafiəsi, secure development və praktik
              konsultasiya eyni texniki xətt üzərində birləşir.
            </p>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {brandPoints.map((point, index) => (
            <Reveal key={point.title} delay={index * 0.08}>
              <GlassPanel className="h-full rounded-none">
                <h3 className="text-xl font-semibold">{point.title}</h3>
                <p className="mt-4 leading-7 text-white/62">{point.text}</p>
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
