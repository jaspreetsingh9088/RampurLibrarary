'use client';

import { useActionState } from 'react';
import { submitContact, type ContactResult } from '@/lib/actions';

const field = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-brand focus:ring-4 focus:ring-[color:var(--ring)]';

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactResult | null, FormData>(submitContact, null);
  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" required placeholder="Your name *" className={field} />
        <input name="email" type="email" required placeholder="Email *" className={field} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="phone" placeholder="Phone (optional)" className={field} />
        <input name="subject" placeholder="Subject" className={field} />
      </div>
      <textarea name="message" required rows={5} placeholder="How can we help? *" className={field} />
      {state && (
        <p className={`rounded-xl px-4 py-3 text-sm font-medium ${state.ok ? 'bg-brand-soft text-brand-dark' : 'bg-amber-50 text-amber-800'}`}>
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start rounded-xl bg-brand px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
