import { PlayCircle } from 'lucide-react';
import { links, youtubePillars } from '../../content/siteContent';
import { ButtonLink } from '../ui/ButtonLink';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function YoutubeSection() {
  return (
    <section id="youtube" aria-labelledby="youtube-heading" className="py-24">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-start">
          <SectionHeader
            id="youtube-heading"
            title="YouTube kontenti dərsdən daha çox iş axınıdır."
            lead="Statik video kartları real mövzu istiqamətlərini göstərir. İframe embed yoxdur; istifadəçi kontentə xarici linklə keçir."
          >
            <ButtonLink href={links.youtube} external variant="secondary" className="mt-7">
              Kanal linki
            </ButtonLink>
          </SectionHeader>
          <div className="grid gap-4">
            {youtubePillars.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.08}>
                <article className="group grid gap-5 rounded-3xl border border-white/10 bg-ink-900/52 p-6 transition hover:border-cyan-soft/35 hover:bg-white/[0.07] sm:grid-cols-[auto_1fr_auto] sm:items-center">
                  <div className="grid size-14 place-items-center rounded-2xl bg-cyan-pulse/12 text-cyan-soft">
                    <pillar.icon aria-hidden="true" size={25} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-semibold">{pillar.title}</h3>
                    <p className="mt-2 leading-7 text-white/62">{pillar.text}</p>
                  </div>
                  <PlayCircle
                    aria-hidden="true"
                    className="text-white/24 transition group-hover:text-cyan-soft"
                    size={34}
                  />
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
