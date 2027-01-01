import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { getSettings } from '@/lib/data';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Member Login',
  description: 'Members sign in through the mobile app with a one-time password. Library staff use the admin panel.',
  alternates: { canonical: '/login' },
};

export default async function LoginPage() {
  const s = await getSettings();
  const admin = 'https://rampur-library-admin.vercel.app';
  return (
    <section className="container-x py-16">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-center font-display text-4xl font-extrabold text-[#14321a]">Member Login</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">
          Your membership lives in the {s.name} app — sign in securely with your mobile number and a one-time password (OTP). No passwords to remember.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-white"><Icon name="device" className="h-7 w-7" /></span>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#14321a]">Members</h2>
            <p className="mt-2 text-slate-600">Open the app, enter your mobile number and the OTP we send you. Reserve books, renew loans and show your digital card.</p>
            <Link href="/download" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
              <Icon name="arrow" className="h-5 w-5" /> Get the app
            </Link>
          </div>
          <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold text-brand-dark"><Icon name="users" className="h-7 w-7" /></span>
            <h2 className="mt-5 font-display text-2xl font-bold text-[#14321a]">Library Staff</h2>
            <p className="mt-2 text-slate-600">Librarians and administrators manage the catalogue, members and circulation from the admin panel.</p>
            <a href={admin} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl border border-brand px-6 py-3 font-semibold text-brand hover:bg-brand-soft">
              <Icon name="arrow" className="h-5 w-5" /> Open admin panel
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
