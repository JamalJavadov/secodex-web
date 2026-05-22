import { useState } from 'react';
import { Contrast, Menu, X } from 'lucide-react';
import { hero, links, navigation } from '../../content/siteContent';

export function Header() {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-atlas-outline-variant bg-atlas-surface/82 backdrop-blur-md">
      <nav className="atlas-shell flex h-15 items-center justify-between" aria-label="Main navigation">
        <a href="#" className="focus-ring text-sm font-black uppercase text-atlas-on-surface md:text-base" aria-label="SECODEX home">
          SECODEX
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="focus-ring font-mono text-[11px] font-medium text-atlas-on-surface-variant transition-colors hover:text-atlas-primary"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <button
            type="button"
            aria-label="Dark atlas theme active"
            className="focus-ring grid size-8 place-items-center text-atlas-on-surface-variant transition-colors hover:text-atlas-primary"
          >
            <Contrast aria-hidden="true" size={16} />
          </button>
          <a href={links.contact} className="focus-ring atlas-button atlas-button-primary">
            Security konsultasiya
          </a>
        </div>

        <button
          type="button"
          aria-label={open ? 'Menyunu bağla' : 'Menyunu aç'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="focus-ring grid size-10 place-items-center border border-atlas-outline-variant bg-atlas-surface-container-low text-atlas-on-surface md:hidden"
        >
          {open ? <X aria-hidden="true" size={18} /> : <Menu aria-hidden="true" size={18} />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-atlas-outline-variant bg-atlas-surface md:hidden">
          <div className="atlas-shell flex flex-col gap-1 py-4">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="focus-ring border border-transparent px-3 py-3 font-mono text-xs font-medium text-atlas-on-surface-variant hover:border-atlas-outline-variant hover:text-atlas-primary"
              >
                {item.label}
              </a>
            ))}
            <a href={links.contact} onClick={closeMenu} className="focus-ring atlas-button atlas-button-primary mt-3 justify-center">
              {hero.primaryCta}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
