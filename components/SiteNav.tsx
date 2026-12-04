'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SCHEDULE_CALL_URL = 'https://calendar.app.google/vuWD6xi7CfNptAon9';

/** Homepage section anchors — matches ids in app/page.tsx */
const SECTION_LINKS = [
  { id: 'setup', label: 'How it works' },
  { id: 'demo', label: 'Demo video' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'features', label: 'Features' },
  { id: 'get-started', label: 'Get started' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
] as const;

function sectionHref(pathname: string | null, id: string) {
  if (pathname === '/') return `#${id}`;
  return `/#${id}`;
}

const navLinks = [
  { href: '/blog', label: 'Blog' },
  { href: '/press', label: 'Press' },
  { href: '/partners', label: 'Partners' },
  { href: '/supplier', label: 'Supplier' },
  { href: '/#faq', label: 'FAQ' },
];

const linkInPill =
  'relative rounded-full px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/10 hover:text-white';

export function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const sectionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
  }, [mobileOpen]);

  useEffect(() => {
    if (!sectionsOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (sectionsRef.current && !sectionsRef.current.contains(e.target as Node)) setSectionsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSectionsOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [sectionsOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-blue-600 focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
      >
        Skip to main content
      </a>
      <nav
        className={`safe-area-t fixed left-0 right-0 top-0 z-50 border-b px-4 py-3 transition-all duration-300 sm:px-6 sm:py-3.5 lg:px-8 ${
          scrolled
            ? 'border-white/10 bg-[#07080c]/90 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl'
            : 'border-white/10 bg-[#07080c]/70 backdrop-blur-xl'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
          aria-hidden
        />

        <div className="relative mx-auto flex max-w-[1600px] items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:justify-between lg:gap-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center rounded-xl p-1 ring-1 ring-transparent transition-all hover:bg-white/5 lg:justify-self-start"
            aria-label="QuoteMyFence home"
          >
            <img
              src="/quotemyfence-logo.png"
              alt="QuoteMyFence"
              className={`transition-all duration-300 group-hover:scale-[1.02] ${scrolled ? 'h-9 sm:h-10' : 'h-10 sm:h-11'}`}
            />
          </Link>

          {/* Desktop: centered nav rail */}
          <div className="hidden min-w-0 items-center justify-center lg:flex lg:justify-self-center">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 pl-2">
              <div className="relative" ref={sectionsRef}>
                <button
                  type="button"
                  onClick={() => setSectionsOpen((o) => !o)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                    sectionsOpen
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-200 hover:bg-white/10 hover:text-white'
                  }`}
                  aria-expanded={sectionsOpen}
                  aria-haspopup="menu"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                  Jump to
                  <svg
                    className={`h-3.5 w-3.5 opacity-70 transition-transform duration-200 ${sectionsOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                {sectionsOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 z-50 mt-2 max-h-[min(70vh,24rem)] w-[min(100vw-2rem,15.5rem)] overflow-y-auto rounded-2xl border border-white/10 bg-[#12141a] py-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
                  >
                    <p className="px-4 pb-2 pt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500">On this page</p>
                    {SECTION_LINKS.map((s) => (
                      <a
                        key={s.id}
                        role="menuitem"
                        href={sectionHref(pathname, s.id)}
                        onClick={() => setSectionsOpen(false)}
                        className="mx-1 block rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <span className="mx-0.5 hidden h-5 w-px bg-white/15 sm:block" aria-hidden />

              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} className={linkInPill}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-2.5 lg:justify-self-end">
            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:text-white sm:inline-flex"
            >
              Log in
            </Link>
            <Link
              href="/supplier"
              className="hidden rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10 sm:inline-flex"
            >
              Suppliers
            </Link>
            <a
              href={SCHEDULE_CALL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 sm:inline-flex sm:items-center sm:justify-center"
            >
              Book a call
            </a>
            <Link
              href="/signup"
              className="rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 sm:px-5"
            >
              Start
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="ml-1 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10 lg:hidden"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}
      <div
        className={`fixed right-0 top-[57px] z-40 w-full max-w-sm overflow-hidden border border-t-0 border-white/10 bg-[#0c0e14] text-zinc-100 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="border-b border-white/10 px-5 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500">QuoteMyFence</p>
          <p className="mt-1 font-serif text-2xl leading-tight text-white">Where next?</p>
        </div>
        <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto px-3 pb-6 pt-2">
          <p className="px-3 pb-2 pt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">On this page</p>
          {SECTION_LINKS.map((s) => (
            <a
              key={s.id}
              href={sectionHref(pathname, s.id)}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-[15px] font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              {s.label}
            </a>
          ))}
          <div className="mx-3 my-3 h-px bg-white/10" />
          <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">Site</p>
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-[15px] font-medium text-zinc-200 transition-colors hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
          <div className="mx-3 my-3 h-px bg-white/10" />
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="block rounded-full border border-white/15 px-3 py-3 text-center text-[15px] font-medium text-white transition hover:bg-white/10"
          >
            Log in
          </Link>
          <Link
            href="/supplier"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block rounded-full border border-white/15 px-3 py-3 text-center text-[15px] font-medium text-white transition hover:bg-white/10"
          >
            Suppliers
          </Link>
          <a
            href={SCHEDULE_CALL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-2 block rounded-full border border-white/15 px-3 py-3 text-center text-[15px] font-medium text-white transition hover:bg-white/10"
          >
            Book a call
          </a>
          <Link
            href="/signup"
            onClick={() => setMobileOpen(false)}
            className="mt-3 block rounded-full bg-white px-3 py-3.5 text-center text-[15px] font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Start — $199.99/mo
          </Link>
        </div>
      </div>
    </>
  );
}
