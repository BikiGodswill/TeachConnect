'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { createClient } from '@/lib/supabase/client';
import { friendlyError } from '@/lib/errors';

export default function ResetPasswordForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get('password'));
    if (password.length < 8) return toast.error('Password must be at least 8 characters.');
    if (password !== String(f.get('confirm'))) return toast.error('The two passwords are not the same.');
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(friendlyError(error));
    toast.success('Password changed. You are logged in.');
    router.replace('/dashboard');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="glass w-full max-w-md animate-fade-up space-y-4 rounded-xl p-8">
      <div>
        <h1 className="text-2xl font-extrabold">Choose a new password</h1>
        <p className="mt-1 text-sm text-ink-600">Use at least 8 characters.</p>
      </div>
      <input name="password" type="password" required minLength={8} placeholder="New password" className="input" autoComplete="new-password" />
      <input name="confirm" type="password" required minLength={8} placeholder="Repeat new password" className="input" autoComplete="new-password" />
      <button disabled={busy} className="btn-teal w-full disabled:opacity-60">{busy ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}
