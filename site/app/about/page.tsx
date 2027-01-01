import type { Metadata } from 'next';
import Link from 'next/link';
import { CountUp } from '@/components/CountUp';
import { HeroArt } from '@/components/HeroArt';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { getFacilities, getSettings } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about the library — our mission to empower the youth of Rampur Kalan with knowledge, study space and a supportive community.',
  alternates: { canonical: '/about' },
};

const VALUES = [
  ['leaf', 'A Better Future', 'Every book borrowed and every hour studied is an investment in our village’s next generation.'],
  ['users', 'Supportive Community', 'A welcoming, inclusive space where learners help one another grow.'],
  ['target', 'Focus on Learning', 'Quiet, well-equipped spaces designed for deep, distraction-free study.'],
  ['book', 'Quality Resources', 'A carefully curated, constantly growing collection for every kind of reader.'],
] as const;

export default async function AboutPage() {
  const [s, facilities] = await Promise.all([getSettings(), getFacilities()]);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-16 text-white">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2">
          <Reveal variant="left">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">{s.tagline}</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">About {s.name}</h1>
            <p className="mt-4 text-lg text-slate-100/90">{s.about}</p>
          </Reveal>
          <Reveal variant="right" className="anim-float"><HeroArt className="mx-auto w-full max-w-md" /></Reveal>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal variant="left" className="rounded-2xl bg-brand-soft p-8">
            <Icon name="target" className="h-10 w-10 text-brand" />
            <h2 className="mt-4 font-display text-2xl font-extrabold text-[#14321a]">Our Mission</h2>
            <p className="mt-3 text-slate-700">{s.mission}</p>
          </Reveal>
          <Reveal variant="right" className="grid grid-cols-2 gap-4">
            {[[s.statBooks, 'Books'], [s.statMembers, 'Members'], [s.statEvents, 'Events / yr'], [s.statStaff, 'Staff & Volunteers']].map(([v, l]) => (
              <div key={l} className="flex flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-100">
                <p className="text-3xl font-extrabold text-brand"><CountUp value={v as number} suffix="+" /></p>
                <p className="mt-1 text-sm text-slate-500">{l}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="bg-cream/70 py-16">
        <div className="container-x">
          <Reveal className="mb-10 text-center">
            <h2 className="font-display text-3xl font-extrabold text-[#14321a]">What we stand for</h2>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([icon, title, body], i) => (
              <Reveal key={title} delay={i * 60} className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-100 hover-lift">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-soft text-brand"><Icon name={icon} className="h-7 w-7" /></span>
                <h3 className="mt-4 font-bold text-[#14321a]">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <Reveal className="mb-8 text-center">
          <h2 className="font-display text-3xl font-extrabold text-[#14321a]">What you&apos;ll find here</h2>
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f, i) => (
            <Reveal key={f.id} delay={i * 40} className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name={f.icon} className="h-5 w-5" /></span>
              <div>
                <p className="font-bold text-[#14321a]">{f.title}</p>
                <p className="text-sm text-slate-600">{f.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/membership" className="rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">Become a Member</Link>
          <Link href="/contact" className="rounded-xl border border-brand px-6 py-3 font-semibold text-brand hover:bg-brand-soft">Visit us</Link>
        </Reveal>
      </section>
    </>
  );
}
