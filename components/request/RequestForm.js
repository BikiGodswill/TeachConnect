'use client';
import { useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { HiCheckCircle } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';
import { friendlyError } from '@/lib/errors';
import { LEVELS } from '@/lib/levels';

export default function RequestForm({ subjects = [], defaults = {} }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await createClient().rpc('submit_tutor_request', {
      p_name: String(f.get('name')), p_contact: String(f.get('contact')), p_subject: String(f.get('subject')),
      p_level: String(f.get('level') || ''), p_city: String(f.get('city') || ''), p_mode: String(f.get('mode')), p_details: String(f.get('details') || ''),
    });
    setBusy(false);
    if (error) return toast.error(/function .* does not exist|schema cache/i.test(error.message) ? 'This feature is not switched on yet. Please try again later.' : friendlyError(error));
    setDone(true);
  }
  if (done) return (
    <div className="glass animate-pop rounded-xl p-10 text-center">
      <HiCheckCircle className="mx-auto text-6xl text-teal-500" />
      <h2 className="mt-3 text-2xl font-extrabold">Request received</h2>
      <p className="mt-2 text-sm text-ink-600">We will match you with a suitable teacher and contact you soon. You can also browse teachers yourself in the meantime.</p>
      <Link href="/teachers" className="btn-teal mt-6">Browse teachers</Link>
    </div>
  );
  return (
    <form onSubmit={submit} className="glass space-y-4 rounded-xl p-6 md:p-8">
      <div className="grid gap-4 md:grid-cols-2">
        <input name="name" required placeholder="Your name" className="input" autoComplete="name" defaultValue={defaults.name || ''} />
        <input name="contact" required placeholder="Phone / WhatsApp or email" className="input" />
        <div>
          <input name="subject" required list="rq-subjects" placeholder="Subject (e.g. Mathematics)" className="input" />
          <datalist id="rq-subjects">{subjects.map((s) => <option key={s.id} value={s.name} />)}</datalist>
        </div>
        <select name="level" className="input"><option value="">Level (any)</option>{LEVELS.map((l) => <option key={l.id} value={l.label}>{l.label}</option>)}</select>
        <input name="city" placeholder="City (for in-person lessons)" className="input" />
        <select name="mode" className="input"><option value="EITHER">Online or in person</option><option value="ONLINE">Online</option><option value="PHYSICAL">In person</option></select>
      </div>
      <textarea name="details" rows={4} maxLength={1000} placeholder="What do you need help with? Goals, exam dates, preferred days…" className="w-full rounded-md border border-ink-200 bg-white/80 p-4 text-sm outline-none focus:border-teal-500" />
      <button disabled={busy} className="btn-teal w-full">{busy ? 'Sending…' : 'Request a tutor'}</button>
    </form>
  );
}
