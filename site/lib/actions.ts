'use server';

import { getApps, initializeApp } from 'firebase/app';
import { addDoc, collection, getFirestore, serverTimestamp } from 'firebase/firestore/lite';

export interface ContactResult {
  ok: boolean;
  message: string;
}

/**
 * Public contact form submission. Writes to the `contactMessages` collection when
 * Firebase is configured (security rules allow anonymous create). Before Firebase is
 * connected it returns a friendly message telling the visitor to email/call instead.
 */
export async function submitContact(_prev: ContactResult | null, formData: FormData): Promise<ContactResult> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const subject = String(formData.get('subject') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();

  if (name.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 5) {
    return { ok: false, message: 'Please enter your name, a valid email and a message.' };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!apiKey || !projectId) {
    return { ok: false, message: 'Online messaging is being set up. Please email or call us for now — details are below.' };
  }

  try {
    const app = getApps()[0] ?? initializeApp({ apiKey, projectId, authDomain: `${projectId}.firebaseapp.com` });
    await addDoc(collection(getFirestore(app), 'contactMessages'), {
      name,
      email,
      phone,
      subject,
      message,
      handled: false,
      createdAt: serverTimestamp(),
    });
    return { ok: true, message: 'Thank you! Your message has been sent — we will get back to you soon.' };
  } catch (e) {
    console.error('[contact]', e);
    return { ok: false, message: 'Something went wrong sending your message. Please try again or email us directly.' };
  }
}
