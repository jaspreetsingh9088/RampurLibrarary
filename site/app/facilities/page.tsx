import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { getFacilities, getSettings } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Facilities',
  description: 'Study spaces, free Wi-Fi, a wide book collection, newspapers, competitive-exam resources and regular events at the library.',
  alternates: { canonical: '/facilities' },
};

export default async function FacilitiesPage() {
  const [facilities, s] = await Promise.all([getFacilities(), getSettings()]);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-16 text-white">
        <div className="container-x">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">What we offer</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Facilities & Services</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-100/90">Everything a modern community library should be — built for focused study and lifelong learning.</p>
        </div>
      </section>
      <section className="container-x py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f, i) => (
            <Reveal key={f.id} delay={i * 60} className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm hover-lift">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                <Icon name={f.icon} className="h-7 w-7" />
              </span>
              <h3 className="mt-5 font-display text-xl font-bold text-[#14321a]">{f.title}</h3>
              <p className="mt-2 text-slate-600">{f.description}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="container-x pb-16">
        <Reveal className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-soft p-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#14321a]">Come study with us</h2>
            <p className="mt-1 text-slate-600">{s.openingHours} · {s.address}</p>
          </div>
          <div className="flex gap-3">
            <Link href="/membership" className="rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">Become a Member</Link>
            <Link href="/contact" className="rounded-xl border border-brand px-6 py-3 font-semibold text-brand hover:bg-white">Contact us</Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
