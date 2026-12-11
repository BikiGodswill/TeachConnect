'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [blockers, setBlockers] = useState(null);

  async function start() {
    setOpen(true); setBlockers(null);
    const res = await fetch('/api/account/delete', { cache: 'no-store' });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { toast.error(j.error || 'Could not check your account.'); setOpen(false); return; }
    setBlockers(j.blockers || []);
  }

  async function remove(e) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch('/api/account/delete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: text }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { setBusy(false); if (j.blockers) setBlockers(j.blockers); return toast.error(j.error || 'Could not delete your account.'); }
    toast.success('Your account was deleted.');
    window.location.href = '/';
  }

  return (
    <section className="card space-y-3 border border-ink-200 p-6">
      <h2 className="font-bold text-danger">Delete my account</h2>
      <p className="text-xs text-ink-600">This permanently removes your name, photo, contact details, documents, messages and notifications, and you will not be able to log in again. Lesson, payment and review records are kept without your personal details, as the law and our payment partners require.</p>
      {!open ? (
        <button type="button" onClick={start} className="btn-ghost h-10 px-5 text-xs text-danger">Delete my account…</button>
      ) : blockers === null ? (
        <p className="text-sm text-ink-600">Checking your account…</p>
      ) : blockers.length ? (
        <div className="rounded-md bg-peach-100 p-4 text-sm">
          <p className="font-bold">You can&apos;t delete your account yet:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">{blockers.map((x) => <li key={x}>{x}</li>)}</ul>
          <button type="button" onClick={() => setOpen(false)} className="btn-ghost mt-3 h-9 px-4 text-xs">Close</button>
        </div>
      ) : (
        <form onSubmit={remove} className="space-y-3">
          <label className="block text-xs font-bold text-ink-600">Type DELETE to confirm
            <input value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" className="mt-1 h-11 w-full rounded-md border border-ink-200 bg-white px-3 text-sm outline-none focus:border-teal-500" />
          </label>
          <div className="flex gap-3">
            <button disabled={busy || text.trim().toUpperCase() !== 'DELETE'} className="h-10 rounded-full bg-danger px-5 text-xs font-bold text-white disabled:opacity-40">{busy ? 'Deleting…' : 'Delete forever'}</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost h-10 px-5 text-xs">Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}
