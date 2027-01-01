import Link from 'next/link';
import { Book3D, BookCard } from '@/components/BookCard';
import { BookShelf } from '@/components/BookShelf';
import { CountUp } from '@/components/CountUp';
import { HeroArt } from '@/components/HeroArt';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { SearchBar } from '@/components/SearchBar';
import {
  formatDate,
  getCategories,
  getEvents,
  getFacilities,
  getFeatured,
  getNewArrivals,
  getPlans,
  getPopular,
  getSettings,
} from '@/lib/data';

export const revalidate = 300;

const WHY = [
  ['target', 'Focus on Learning'],
  ['users', 'Supportive Community'],
  ['book', 'Quality Resources'],
  ['leaf', 'A Better Future'],
] as const;

const TESTIMONIALS = [
  ['Aarti Sharma', 'UPSC aspirant', 'The competitive-exam section and the quiet study space changed how I prepare. Everything I need is in one place.'],
  ['Mohd. Imran', 'Class 12 student', 'Free Wi-Fi, NCERT books and a calm place to study after school. The app reminds me before my books are due.'],
  ['Neha Verma', 'Parent', 'My daughter loves the story-hour events. A wonderful, welcoming space for the children of our village.'],
];

export default async function Home() {
  const [s, facilities, categories, featured, arrivals, popular, plans, events] = await Promise.all([
    getSettings(),
    getFacilities(),
    getCategories(),
    getFeatured(8),
    getNewArrivals(10),
    getPopular(6),
    getPlans(),
    getEvents(6),
  ]);
  const upcoming = events.filter((e) => new Date(e.endAt ?? e.startAt) > new Date()).reverse().slice(0, 3);

  return (
    <>
      {/* 1 · Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-brand-light text-white">
        <div className="hero-grid absolute inset-0 opacity-40" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl anim-float" />
        <div className="container-x relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <div className="anim-fadeup">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold ring-1 ring-white/15">
              <Icon name="sparkle" className="h-4 w-4" /> {s.tagline}
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">
              Welcome to<br /><span className="text-gold">{s.name}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-100/90">{s.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/membership" className="group inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3.5 font-bold text-brand-dark shadow-lg transition hover:brightness-95 active:scale-95">
                Become a Member <Icon name="arrow" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/gallery" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3.5 font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20">
                <Icon name="play" className="h-5 w-5" /> Virtual Tour
              </Link>
            </div>
            <div className="mt-8 max-w-md"><SearchBar /></div>
          </div>
          <div className="relative">
            <div className="anim-float">
              <HeroArt className="mx-auto w-full max-w-lg drop-shadow-2xl" />
            </div>
            <div className="absolute -left-2 top-6 hidden rounded-2xl bg-white/95 px-4 py-3 text-brand-dark shadow-xl anim-float-sm sm:block">
              <p className="text-2xl font-extrabold"><CountUp value={s.statBooks} suffix="+" /></p>
              <p className="text-xs font-semibold text-slate-500">Books</p>
            </div>
            <div className="absolute -bottom-2 right-2 hidden rounded-2xl bg-white/95 px-4 py-3 text-brand-dark shadow-xl anim-float-sm delay-2 sm:block">
              <p className="text-2xl font-extrabold"><CountUp value={s.statMembers} suffix="+" /></p>
              <p className="text-xs font-semibold text-slate-500">Members</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2 · Feature strip */}
      <section className="container-x -mt-10 relative z-10">
        <Reveal className="grid gap-px overflow-hidden rounded-2xl bg-slate-100 shadow-xl sm:grid-cols-3 lg:grid-cols-5">
          {facilities.slice(0, 5).map((f, i) => (
            <div key={f.id} className="flex items-center gap-3 bg-white px-5 py-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand" style={{ animationDelay: `${i * 0.2}s` }}>
                <Icon name={f.icon} className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#14321a]">{f.title}</p>
                <p className="text-xs text-slate-500 line-clamp-1">{f.description}</p>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      {/* 3 · Categories with 3D shelf */}
      <section className="container-x py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal variant="left">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-dark">Explore our collection</p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#14321a] sm:text-4xl">Book Categories</h2>
            <p className="mt-3 text-slate-600">A diverse range of books for students, professionals and knowledge seekers — tap any shelf to browse.</p>
            <Link href="/books" className="mt-6 inline-flex items-center gap-2 rounded-xl border-2 border-brand px-5 py-3 font-semibold text-brand transition hover:bg-brand hover:text-white">
              View All Books <Icon name="arrow" className="h-5 w-5" />
            </Link>
          </Reveal>
          <Reveal variant="right" className="overflow-x-auto no-scrollbar pb-2">
            <BookShelf categories={categories} />
          </Reveal>
        </div>
      </section>

      {/* 4 · Featured books */}
      {featured.length > 0 && (
        <section className="bg-brand-soft/60 py-16">
          <div className="container-x">
            <Reveal className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-dark">Handpicked</p>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-[#14321a]">Librarian&apos;s Picks</h2>
              </div>
              <Link href="/books" className="text-sm font-semibold text-brand link-underline">Full catalogue →</Link>
            </Reveal>
            <div className="flex snap-x gap-6 overflow-x-auto no-scrollbar pb-4">
              {featured.map((b, i) => (
                <Reveal key={b.id} delay={i * 60} className="w-40 shrink-0 snap-start">
                  <BookCard book={b} index={i} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5 · Why choose us + stats */}
      <section className="container-x py-16">
        <div className="grid items-stretch gap-8 lg:grid-cols-[1.2fr_1fr]">
          <Reveal variant="left">
            <h2 className="font-display text-3xl font-extrabold text-[#14321a] sm:text-4xl">Why Choose Our Library?</h2>
            <p className="mt-3 max-w-xl text-slate-600">More than just books — a complete learning ecosystem for the youth of our village.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {WHY.map(([icon, label], i) => (
                <div key={label} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-100 hover-lift" style={{ transitionDelay: `${i * 40}ms` }}>
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-brand"><Icon name={icon} className="h-6 w-6" /></span>
                  <span className="font-semibold text-[#14321a]">{label}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal variant="right" className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl bg-white/20 bg-gradient-to-br from-brand to-brand-light text-white shadow-xl">
            {[[s.statBooks, 'Books'], [s.statMembers, 'Active Members'], [s.statEvents, 'Events & Sessions']].map(([v, label]) => (
              <div key={label} className="flex flex-col items-center justify-center px-2 py-10 text-center">
                <Icon name={label === 'Books' ? 'book' : label === 'Active Members' ? 'users' : 'event'} className="mb-2 h-7 w-7 text-gold" />
                <p className="text-3xl font-extrabold"><CountUp value={v as number} suffix="+" /></p>
                <p className="mt-1 text-xs font-medium text-slate-100/80">{label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 6 · New arrivals */}
      <section className="bg-cream/70 py-16">
        <div className="container-x">
          <Reveal className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-dark">Fresh on the shelf</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#14321a]">New Arrivals</h2>
            </div>
            <Link href="/books" className="text-sm font-semibold text-brand link-underline">Browse all →</Link>
          </Reveal>
          <div className="flex snap-x gap-6 overflow-x-auto no-scrollbar pb-4">
            {arrivals.map((b, i) => (
              <div key={b.id} className="w-40 shrink-0 snap-start"><BookCard book={b} index={i} /></div>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · Membership preview */}
      <section className="container-x py-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-dark">Join us</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-[#14321a] sm:text-4xl">Membership Plans</h2>
          <p className="mt-3 text-slate-600">Affordable plans for every learner. Students join free.</p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.id} delay={i * 80} className={`relative flex flex-col rounded-2xl border bg-white p-7 shadow-sm hover-lift ${p.highlighted ? 'border-brand ring-2 ring-brand' : 'border-slate-200'}`}>
              {p.highlighted && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-1 text-xs font-bold text-brand-dark">Most Popular</span>}
              <h3 className="font-display text-xl font-bold text-[#14321a]">{p.name}</h3>
              <p className="mt-2 text-3xl font-extrabold text-brand">
                {p.price === 0 ? 'Free' : `${s.currency}${p.price}`}
                {p.price > 0 && <span className="text-sm font-medium text-slate-400">/{p.period}</span>}
              </p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-slate-600"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {f}</li>
                ))}
              </ul>
              <Link href="/membership" className={`mt-6 rounded-xl px-5 py-3 text-center font-semibold transition ${p.highlighted ? 'bg-brand text-white hover:bg-brand-dark' : 'border border-brand text-brand hover:bg-brand-soft'}`}>
                Choose {p.name}
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8 · Events */}
      {upcoming.length > 0 && (
        <section className="bg-brand-soft/60 py-16">
          <div className="container-x">
            <Reveal className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-3xl font-extrabold text-[#14321a]">Upcoming Events</h2>
              <Link href="/events" className="text-sm font-semibold text-brand link-underline">All events →</Link>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-3">
              {upcoming.map((e, i) => (
                <Reveal key={e.id} delay={i * 80} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100 hover-lift">
                  <div className="flex h-24 items-center justify-center bg-gradient-to-br from-brand to-brand-light text-white">
                    <div className="text-center">
                      <p className="text-3xl font-extrabold leading-none">{new Date(e.startAt).getDate()}</p>
                      <p className="text-xs uppercase tracking-wide">{formatDate(e.startAt).split(' ')[1]}</p>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold text-gold-dark">{formatDate(e.startAt, true)}</p>
                    <h3 className="mt-1 font-bold text-[#14321a]">{e.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{e.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9 · Testimonials */}
      <section className="container-x py-16">
        <Reveal className="mb-10 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold-dark">Loved by our community</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-[#14321a]">What Members Say</h2>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map(([name, role, quote], i) => (
            <Reveal key={name} delay={i * 80} className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
              <Icon name="quote" className="h-8 w-8 text-gold" />
              <p className="mt-3 text-slate-700">{quote}</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-sm font-bold text-white">{name[0]}</span>
                <div>
                  <p className="text-sm font-bold text-[#14321a]">{name}</p>
                  <p className="text-xs text-slate-500">{role}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 10 · App CTA + band */}
      <section className="container-x pb-4">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-dark text-white">
          <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
            <Reveal variant="left">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Your library card, in your pocket</h2>
              <ul className="mt-5 space-y-2 text-slate-100/90">
                {['Log in with your mobile number — no passwords', 'Reserve books and get notified when ready', 'Renew loans and get due-date reminders', 'Digital membership card with QR code'].map((t) => (
                  <li key={t} className="flex gap-2"><Icon name="check" className="mt-0.5 h-5 w-5 text-gold" /> {t}</li>
                ))}
              </ul>
              <Link href="/download" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3.5 font-bold text-brand-dark transition hover:brightness-95">
                <Icon name="device" className="h-5 w-5" /> Download the app
              </Link>
            </Reveal>
            <Reveal variant="right" className="flex justify-center gap-4">
              {popular.slice(0, 3).map((b, i) => (
                <div key={b.id} className={i === 1 ? 'anim-float' : 'anim-float-sm'} style={{ animationDelay: `${i * 0.3}s` }}>
                  <Book3D book={b} w={110} index={i + 2} />
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-x pb-16 pt-8">
        <Reveal className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center font-display text-2xl font-extrabold text-brand sm:text-3xl">
          <span>Read</span><span className="text-gold">•</span><span>Learn</span><span className="text-gold">•</span><span>Prepare</span><span className="text-gold">•</span><span>Grow</span>
        </Reveal>
      </section>
    </>
  );
}
