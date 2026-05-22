import { trainingItems } from '../../content/siteContent';
import { ButtonLink } from '../ui/ButtonLink';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function TrainingAcademySection() {
  return (
    <section id="training" aria-labelledby="training-heading" className="py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.82fr_1.18fr] lg:items-start">
          <SectionHeader
            id="training-heading"
            title="Training & Academy təhlükəsizlik mədəniyyətini dəstəkləyən ikinci qatdır."
            lead="SECODEX təlim, YouTube və AI Coding Bootcamp məzmununu saxlayır, amma bu blok əsas xidmət mesajını tamamlayan praktiki öyrənmə xətti kimi verilir."
          >
            <ButtonLink href="#contact" variant="secondary" className="mt-7">
              Security konsultasiyaya qayıt
            </ButtonLink>
          </SectionHeader>
          <div className="grid gap-4">
            {trainingItems.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.06}>
                <a
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className="focus-ring group grid gap-5 border border-white/10 bg-white/[0.045] p-6 transition hover:border-cyan-soft/36 hover:bg-white/[0.07] sm:grid-cols-[auto_1fr]"
                >
                  <span className="grid size-14 place-items-center border border-cyan-soft/24 bg-cyan-pulse/10 text-cyan-soft">
                    <item.icon aria-hidden="true" size={25} />
                  </span>
                  <span>
                    <span className="block text-2xl font-semibold group-hover:text-cyan-soft">
                      {item.title}
                    </span>
                    <span className="mt-2 block leading-7 text-white/62">{item.text}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
