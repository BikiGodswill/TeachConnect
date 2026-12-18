'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { friendlyError } from '@/lib/errors';

export default function ForgotPasswordForm() {
  const params = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');
  useEffect(() => { if (params.get('error') === 'expired') toast.error('That reset link has expired or was already used. Request a new one.'); }, [params]);

  async function submit(e) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    setBusy(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` });
    setBusy(false);
    if (error) return toast.error(friendlyError(error));
    setSent(email); // same answer whether or not the account exists, so nobody can probe which emails are registered
  }

  if (sent) {
    return (
      <div className="glass w-full max-w-md animate-fade-up space-y-4 rounded-xl p-8 text-center">
        <p className="text-4xl">📬</p>
        <h1 className="text-2xl font-extrabold">Check your email</h1>
        <p className="text-sm text-ink-600">If an account exists for <b>{sent}</b>, we sent a link to choose a new password. It can take a few minutes. Look in your spam folder too.</p>
        <p className="text-xs text-ink-400">The link works once and expires after a while.</p>
        <Link href="/login" className="btn-teal inline-flex w-full justify-center">Back to log in</Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="glass w-full max-w-md animate-fade-up space-y-4 rounded-xl p-8">
      <div>
        <h1 className="text-2xl font-extrabold">Forgot your password?</h1>
        <p className="mt-1 text-sm text-ink-600">Enter your email and we will send you a link to choose a new one.</p>
      </div>
      <input name="email" type="email" required placeholder="Email" className="input" autoComplete="email" />
      <button disabled={busy} className="btn-teal w-full disabled:opacity-60">{busy ? 'Sending…' : 'Send reset link'}</button>
      <p className="text-center text-sm text-ink-600">Remembered it? <Link href="/login" className="font-bold text-teal-600">Log in</Link></p>
    </form>
  );
}
