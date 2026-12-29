'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

const DEFAULT_SUBJECT = 'Complete your Hutors profile to start getting students';
const DEFAULT_MESSAGE = `Thank you for joining Hutors as a teacher!

Your profile is not finished yet, so students cannot find or book you. It only takes a few minutes: add a short bio, set your price per hour and choose at least one subject.

Once that is done, your profile goes live and you can start receiving booking requests.

If you need any help, reply to this email or message us on WhatsApp.`;

/** Admin: e-mail the teachers who have not finished their profile. Sent from "Hutors". */
export default function TeacherEmailPanel({ recipients }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [subject, setSubject] = useState(DEFAULT_SUBJECT);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [off, setOff] = useState(() => new Set());
  const chosen = recipients.filter((r) => !off.has(r.id));
  const toggle = (id) => setOff((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function send(test) {
    if (!test && !chosen.length) return toast.error('Select at least one teacher.');
    if (!test && !confirm(`Send this e-mail to ${chosen.length} teacher${chosen.length === 1 ? '' : 's'}?`)) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/teachers/email', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message, test, ids: test ? undefined : chosen.map((r) => r.id) }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Could not send.');
      if (test) toast.success(`Test sent to ${j.to}`);
      else if (j.failed) toast.error(`Sent ${j.sent}, failed ${j.failed}${j.firstError ? `: ${j.firstError}` : ''}`);
      else { toast.success(`Sent to ${j.sent} teacher${j.sent === 1 ? '' : 's'}`); setOpen(false); }
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }

  if (!recipients.length) return null;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn-teal text-sm">E-mail unfinished teachers ({recipients.length})</button>;
  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-extrabold">E-mail teachers with an unfinished profile</h2><p className="text-xs text-ink-600">The e-mail comes from “Hutors”. Write {'{name}'} to use the teacher’s first name. A “Complete my profile” button is added.</p></div>
        <button type="button" onClick={() => setOpen(false)} className="text-sm font-bold text-ink-600 hover:underline">Close</button>
      </div>
      <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} className="input w-full" placeholder="Subject" aria-label="Subject" />
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={9} maxLength={4000} className="input w-full" aria-label="Message" />
      <div>
        <p className="mb-1 text-xs font-bold">To ({chosen.length} of {recipients.length})</p>
        <div className="max-h-40 space-y-1 overflow-y-auto rounded-md border border-ink-200 p-2 text-sm">
          {recipients.map((r) => (
            <label key={r.id} className="flex items-center gap-2"><input type="checkbox" checked={!off.has(r.id)} onChange={() => toggle(r.id)} /><span className="font-semibold">{r.name}</span><span className="text-xs text-ink-600">{r.email}</span></label>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => send(false)} className="btn-teal text-sm disabled:opacity-60">{busy ? 'Sending…' : `Send to ${chosen.length}`}</button>
        <button type="button" disabled={busy} onClick={() => send(true)} className="rounded-md border border-ink-200 px-4 py-2 text-sm font-bold disabled:opacity-60">Send me a test first</button>
      </div>
    </div>
  );
}
