import {useEffect, useState} from 'react';

interface HeaderProps {
  onOpenContact: () => void;
  onOpenJournal: () => void;
  onOpenCollections: () => void;
  cartCount: number;
}

const NAV_LINKS = [
  {label: 'About', href: '#about'},
  {label: 'Collections', href: '#collections-action'},
  {label: 'Ingredients', href: '#ingredients'},
  {label: 'Journal', href: '#journal-action'},
];

export function Header({
  onOpenContact,
  onOpenJournal,
  onOpenCollections,
  cartCount,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    if (href === '#collections-action') {
      onOpenCollections();
      return;
    }
    if (href === '#journal-action') {
      onOpenJournal();
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[background-color,border-color,box-shadow] duration-300 ease-out ${
          scrolled || mobileOpen
            ? 'bg-[#eeefe9]/98 border-b border-[#141512]/10 shadow-[0_6px_24px_rgba(20,21,18,0.05)]'
            : 'bg-[#eeefe9] border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-5 py-3 sm:px-6 md:px-10 md:py-3.5">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={() => setMobileOpen(false)}
            className="font-display text-[19px] font-bold tracking-[-0.03em] text-[#141512] whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#256b1c]"
          >
            Thornfield
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-[12px] font-medium tracking-[0.06em] text-[#3a3d36]"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLinkClick(item.href)}
                className="group relative py-1.5 uppercase whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-[#141512] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#256b1c]"
              >
                {item.label}
                {item.label === 'Collections' && cartCount > 0 ? (
                  <span className="ml-1.5 font-semibold tabular-nums text-[#256b1c]">
                    ({cartCount})
                  </span>
                ) : null}
                <span className="absolute bottom-0.5 left-0 h-[1.5px] w-full origin-left scale-x-0 bg-[#256b1c] transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
              </button>
            ))}
          </nav>

          {/* Zone 3: Single outline primary action / animated hamburger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenContact}
              className="hidden md:inline-flex items-center justify-center rounded-full border border-[#141512]/65 px-5 py-1.5 text-[11px] font-medium uppercase tracking-[0.07em] text-[#141512] whitespace-nowrap shrink-0 transition-all duration-200 ease-out hover:border-[#256b1c] hover:bg-[#256b1c] hover:text-white active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
            >
              Contact
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#141512]/18 text-[#141512] md:hidden transition-colors duration-200 hover:bg-[#141512]/5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#256b1c]"
            >
              <span className="relative h-3.5 w-4">
                <span
                  className={`absolute left-0 block h-[1.5px] w-4 rounded-full bg-[#141512] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileOpen ? 'top-[6px] rotate-45' : 'top-0 rotate-0'
                  }`}
                />
                <span
                  className={`absolute left-0 top-[6px] block h-[1.5px] w-4 rounded-full bg-[#141512] transition-all duration-200 ease-out ${
                    mobileOpen ? 'scale-x-0 opacity-0' : 'scale-x-100 opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1.5px] w-4 rounded-full bg-[#141512] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    mobileOpen ? 'top-[6px] -rotate-45' : 'top-[12px] rotate-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Smooth animated mobile navigation accordion (always mounted for smooth close!) */}
        <div
          id="mobile-nav-panel"
          aria-hidden={!mobileOpen}
          className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
            mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <nav
              aria-label="Mobile"
              className="border-t border-[#141512]/8 bg-[#eeefe9] px-5 pb-6 pt-2 sm:px-6"
            >
              <div className="flex flex-col divide-y divide-[#141512]/8">
                {NAV_LINKS.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={() => handleLinkClick(item.href)}
                    style={{
                      transitionDelay: mobileOpen ? `${50 + idx * 45}ms` : '0ms',
                    }}
                    className={`flex min-h-[48px] items-center justify-between py-2.5 text-left font-display text-[17px] font-semibold tracking-[-0.015em] text-[#141512] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[#256b1c] ${
                      mobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.label === 'Collections' && cartCount > 0 ? (
                      <span className="font-sans text-xs font-medium tabular-nums text-[#256b1c]">
                        {cartCount} in bag
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>

              <div
                style={{transitionDelay: mobileOpen ? '220ms' : '0ms'}}
                className={`pt-4 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileOpen ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                }`}
              >
                <button
                  type="button"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenContact();
                  }}
                  className="w-full min-h-[46px] rounded-full bg-[#256b1c] px-6 py-2.5 text-[14px] font-medium text-white transition-colors duration-200 hover:bg-[#1c5415] active:scale-[0.98]"
                >
                  Contact
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Smooth dimmed click-outside backdrop when mobile navbar is open */}
      <button
        type="button"
        aria-label="Close mobile menu backdrop"
        tabIndex={-1}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-35 bg-[#141512]/25 transition-opacity duration-300 ease-out md:hidden ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
    </>
  );
}
