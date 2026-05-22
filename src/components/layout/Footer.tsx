import { navigation } from '../../content/siteContent';
import { AnimatedLine } from '../motion/AnimatedLine';
import { ScrollReveal } from '../motion/ScrollReveal';

export function Footer() {
  return (
    <footer className="relative mt-16 border-t border-atlas-outline-variant bg-atlas-surface">
      <AnimatedLine className="absolute left-0 top-0 h-px w-full bg-atlas-outline-variant" intensity="calm" />
      <ScrollReveal className="atlas-shell grid gap-12 py-16 md:grid-cols-12" intensity="minimal">
        <div className="md:col-span-6">
          <div className="text-3xl font-black tracking-tight text-atlas-on-surface">SECODEX</div>
          <p className="mt-4 font-mono text-[11px] text-atlas-tertiary">Precision Infrastructure & Security Architects.</p>
          <p className="mt-12 font-mono text-[11px] text-atlas-on-surface-variant">
            © 2024 SECODEX. Bütün hüquqlar qorunur.
          </p>
        </div>

        <nav className="grid gap-8 md:col-span-6 md:grid-cols-2" aria-label="Footer navigation">
          <div className="flex flex-col gap-4">
            <div className="w-full max-w-40 border-b border-atlas-outline-variant pb-2 font-mono text-xs font-medium text-atlas-on-surface-variant">
              [ NAVIGATION ]
            </div>
            {navigation.slice(0, 3).map((item) => (
              <a key={item.href} href={item.href} className="focus-ring w-fit text-base text-atlas-on-surface-variant hover:text-atlas-tertiary">
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-4 md:pt-9">
            {navigation.slice(3).map((item) => (
              <a key={item.href} href={item.href} className="focus-ring w-fit text-base text-atlas-on-surface-variant hover:text-atlas-tertiary">
                {item.label}
              </a>
            ))}
            <a href="#privacy" className="focus-ring w-fit text-base text-atlas-on-surface-variant hover:text-atlas-tertiary">
              Məxfilik Siyasəti
            </a>
          </div>
        </nav>
      </ScrollReveal>
    </footer>
  );
}
