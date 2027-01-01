import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { getPlans, getSettings } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Membership Plans',
  description: 'Become a member of the library. Students join free. Simple annual plans with borrowing, reservations, events and study access.',
  alternates: { canonical: '/membership' },
};

const STEPS = [
  ['device', 'Download the app', 'Install the member app and sign in with your mobile number — a quick OTP, no passwords.'],
  ['users', 'Complete your profile', 'Add your name and details. You get a membership number instantly.'],
  ['book', 'Start borrowing', 'Show your digital QR card at the desk to borrow, reserve and renew books.'],
] as const;

export default async function MembershipPage() {
  const [plans, s] = await Promise.all([getPlans(), getSettings()]);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-16 text-white">
        <div className="container-x text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">Join our community</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Membership Plans</h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-100/90">Affordable access to thousands of books, study space and events. Students of Rampur Kalan join free.</p>
        </div>
      </section>

      <section className="container-x -mt-10 relative z-10">
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.id} delay={i * 80} className={`relative flex flex-col rounded-2xl border bg-white p-7 shadow-lg ${p.highlighted ? 'border-brand ring-2 ring-brand md:-mt-4 md:mb-4' : 'border-slate-200'}`}>
              {p.highlighted && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-1 text-xs font-bold text-brand-dark">Most Popular</span>}
              <h3 className="font-display text-2xl font-bold text-[#14321a]">{p.name}</h3>
              <p className="mt-2 text-4xl font-extrabold text-brand">
                {p.price === 0 ? 'Free' : `${s.currency}${p.price}`}
                {p.price > 0 && <span className="text-sm font-medium text-slate-400">/{p.period}</span>}
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-slate-600"><Icon name="check" className="mt-0.5 h-5 w-5 shrink-0 text-brand" /> {f}</li>
                ))}
              </ul>
              <Link href="/download" className={`mt-7 rounded-xl px-5 py-3 text-center font-semibold transition ${p.highlighted ? 'bg-brand text-white hover:bg-brand-dark' : 'border border-brand text-brand hover:bg-brand-soft'}`}>
                Get started
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <Reveal className="mb-10 text-center">
          <h2 className="font-display text-3xl font-extrabold text-[#14321a]">How to join in 3 steps</h2>
          <p className="mt-2 text-slate-600">It takes less than five minutes.</p>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map(([icon, title, body], i) => (
            <Reveal key={title} delay={i * 80} className="relative rounded-2xl bg-white p-7 text-center shadow-sm ring-1 ring-slate-100">
              <span className="absolute right-5 top-4 font-display text-5xl font-extrabold text-brand-soft">{i + 1}</span>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white"><Icon name={icon} className="h-7 w-7" /></span>
              <h3 className="mt-4 font-bold text-[#14321a]">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{body}</p>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 rounded-2xl bg-brand-soft p-6 text-center text-slate-700">
          No smartphone? No problem — visit the library desk and our staff will register you as a walk-in member.
        </Reveal>
      </section>
    </>
  );
}
