import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { getSettings } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with the library — address, phone, email and opening hours. Send us a message and we will reply soon.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const s = await getSettings();
  const rows: [string, string, string | null][] = [
    ['pin', s.address, s.address ? `https://maps.google.com/?q=${encodeURIComponent(s.mapEmbedQuery || s.address)}` : null],
    ['clock', s.openingHours, null],
    ['phone', s.phone || 'Phone coming soon', s.phone ? `tel:${s.phone}` : null],
    ['mail', s.email || 'Email coming soon', s.email ? `mailto:${s.email}` : null],
  ];
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-brand py-16 text-white">
        <div className="container-x">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">We&apos;re here to help</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Contact Us</h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-100/90">Questions about membership, books or events? Send us a message or visit the library.</p>
        </div>
      </section>
      <section className="container-x py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <Reveal variant="left">
            <h2 className="font-display text-2xl font-extrabold text-[#14321a]">Reach us</h2>
            <div className="mt-6 space-y-4">
              {rows.map(([icon, text, href]) => (
                <div key={text} className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon name={icon} className="h-5 w-5" /></span>
                  {href ? <a href={href} className="pt-2 font-medium text-slate-700 hover:text-brand">{text}</a> : <span className="pt-2 font-medium text-slate-700">{text}</span>}
                </div>
              ))}
            </div>
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
              <iframe
                title="Map"
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(s.mapEmbedQuery || s.address || 'Rampur Kalan')}&output=embed`}
              />
            </div>
          </Reveal>
          <Reveal variant="right" className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm">
            <h2 className="font-display text-2xl font-extrabold text-[#14321a]">Send a message</h2>
            <p className="mt-1 mb-6 text-sm text-slate-500">We usually reply within a day.</p>
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
