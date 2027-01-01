'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import type { Settings } from '@/lib/data';

const NAV = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/books', 'Books'],
  ['/facilities', 'Facilities'],
  ['/membership', 'Membership'],
  ['/gallery', 'Gallery'],
  ['/events', 'Events'],
  ['/contact', 'Contact'],
] as const;

function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white shadow-sm">
        {/* open book mark */}
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6c-2-1.3-4.5-2-7-2v13c2.5 0 5 .7 7 2 2-1.3 4.5-2 7-2V4c-2.5 0-5 .7-7 2zM12 6v13" />
          <circle cx="12" cy="3.2" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block font-display text-[17px] font-extrabold text-brand-dark">{name.split(' ').slice(0, 2).join(' ')}</span>
        <span className="block text-[11px] font-semibold tracking-wide text-brand-light">{name.split(' ').slice(2).join(' ') || 'Library'}</span>
      </span>
    </Link>
  );
}

export function Header({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const active = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'bg-white/90 shadow-sm backdrop-blur' : 'bg-white/70 backdrop-blur'}`}>
      <nav className="container-x flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Logo name={settings.name} />
        <div className="hidden items-center gap-1 lg:flex">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                active(href) ? 'text-brand' : 'text-slate-600 hover:bg-brand-soft hover:text-brand'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden items-center gap-1.5 rounded-lg border border-brand/30 px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-soft sm:inline-flex"
          >
            <Icon name="users" className="h-4 w-4" /> Member Login
          </Link>
          <Link href="/membership" className="hidden rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark md:inline-block">
            Become a Member
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg text-brand-dark hover:bg-brand-soft lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-slate-100 bg-white lg:hidden">
          <div className="container-x grid gap-1 py-3">
            {NAV.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${active(href) ? 'bg-brand-soft text-brand' : 'text-slate-700'}`}
              >
                {label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link href="/login" className="rounded-lg border border-brand/30 px-3 py-2.5 text-center text-sm font-semibold text-brand">
                Member Login
              </Link>
              <Link href="/membership" className="rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white">
                Become a Member
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer({ settings }: { settings: Settings }) {
  const socials: [string, string][] = [
    [settings.facebookUrl, 'Facebook'],
    [settings.instagramUrl, 'Instagram'],
    [settings.youtubeUrl, 'YouTube'],
    [settings.whatsappUrl, 'WhatsApp'],
  ];
  return (
    <footer className="mt-20 bg-brand-dark text-slate-200">
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-extrabold text-white">{settings.name}</p>
          <p className="mt-2 text-sm text-slate-300">{settings.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            {settings.about.length > 140 ? settings.about.slice(0, 140) + '…' : settings.about}
          </p>
          <div className="mt-4 flex gap-2">
            {socials.filter(([u]) => u).map(([u, label]) => (
              <a key={label} href={u} target="_blank" rel="noreferrer" title={label}
                className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm font-bold hover:bg-gold hover:text-brand-dark">
                {label[0]}
              </a>
            ))}
          </div>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-white">Explore</p>
          <ul className="space-y-2">
            <li><Link href="/books" className="hover:text-white">Book Catalogue</Link></li>
            <li><Link href="/facilities" className="hover:text-white">Facilities</Link></li>
            <li><Link href="/membership" className="hover:text-white">Membership Plans</Link></li>
            <li><Link href="/events" className="hover:text-white">Events & Workshops</Link></li>
            <li><Link href="/gallery" className="hover:text-white">Gallery</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-white">Visit us</p>
          <p className="flex gap-2"><Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {settings.address}</p>
          <p className="mt-2">🕘 {settings.openingHours}</p>
          {settings.phone && <p className="mt-2"><a href={`tel:${settings.phone}`} className="hover:text-white">📞 {settings.phone}</a></p>}
          {settings.email && <p className="mt-1"><a href={`mailto:${settings.email}`} className="hover:text-white">✉️ {settings.email}</a></p>}
        </div>
        <div className="text-sm">
          <p className="mb-3 font-semibold text-white">Get the app</p>
          <p className="text-slate-300">Reserve, renew and carry your library card on your phone.</p>
          <Link href="/download" className="mt-3 inline-block rounded-lg bg-gold px-4 py-2 font-semibold text-brand-dark hover:brightness-95">Download app</Link>
          <ul className="mt-4 space-y-2">
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Use</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {settings.name}. Read • Learn • Prepare • Grow.
      </p>
    </footer>
  );
}
