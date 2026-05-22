import { featuredContent } from '../../content/siteContent';
import { cn } from '../../lib/cn';
import { Reveal } from '../ui/Reveal';
import { SectionHeader } from '../ui/SectionHeader';

export function FeaturedContentSection() {
  return (
    <section id="featured" aria-labelledby="featured-heading" className="py-24">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[.78fr_1.22fr] lg:items-start">
          <SectionHeader
            id="featured-heading"
            title="Praktik learning kontenti təhlükəsizlik düşüncəsini genişləndirir."
            lead="Bu mövzular əsas xidmət xəttinin yanında qalır: secure development, Linux, programming və AI-assisted coding təhlükəsiz qurma bacarığını gücləndirir."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {featuredContent.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.04}>
                <article
                  className={cn(
                    'rounded-3xl border p-5 transition hover:-translate-y-1',
                    item.tone === 'cyan'
                      ? 'border-cyan-soft/18 bg-cyan-pulse/7 hover:border-cyan-soft/38'
                      : item.tone === 'red'
                        ? 'border-red-alert/22 bg-red-alert/8 hover:border-red-soft/42'
                        : 'border-violet-soft/18 bg-violet-pulse/7 hover:border-violet-soft/38',
                  )}
                >
                  <item.icon
                    aria-hidden="true"
                    className={
                      item.tone === 'cyan'
                        ? 'text-cyan-soft'
                        : item.tone === 'red'
                          ? 'text-red-soft'
                          : 'text-violet-soft'
                    }
                    size={28}
                  />
                  <h3 className="mt-8 text-2xl font-semibold">{item.title}</h3>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
