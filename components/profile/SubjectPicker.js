'use client';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { HiMagnifyingGlass, HiPlus, HiXMark } from 'react-icons/hi2';
import { createClient } from '@/lib/supabase/client';
import { friendlyError } from '@/lib/errors';

/**
 * Pick any number of subjects: search, browse by field, or add one that is not listed.
 * `value` is a Set of subject ids; `onChange` receives the new Set. `subjects` can grow when a custom one is added.
 */
export default function SubjectPicker({ subjects, value, onChange, onAdded }) {
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const query = q.trim().toLowerCase();

  const list = useMemo(() => subjects.filter((s) => !query || s.name.toLowerCase().includes(query)), [subjects, query]);

  const toggle = (id) => { const n = new Set(value); n.has(id) ? n.delete(id) : n.add(id); onChange(n); };
  const exact = subjects.some((s) => s.name.toLowerCase() === query);

  async function addCustom() {
    setAdding(true);
    const { data, error } = await createClient().rpc('add_custom_subject', { p_name: q.trim(), p_category: null });
    setAdding(false);
    if (error) return toast.error(/function .* does not exist|schema cache/i.test(error.message) ? 'Adding new subjects is not switched on yet (run migration 018).' : friendlyError(error));
    onAdded({ id: data, name: q.trim() });
    onChange(new Set([...value, data])); setQ(''); toast.success('Subject added.');
  }

  const chosen = subjects.filter((s) => value.has(s.id));
  return (
    <div className="space-y-3">
      <div className="relative">
        <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search or add a subject, e.g. Calculus, Law, Python, Accounting…" className="input pl-11" />
      </div>
      {chosen.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chosen.map((s) => (
            <button type="button" key={s.id} onClick={() => toggle(s.id)} className="flex items-center gap-1 rounded-full bg-teal-500 px-3 py-1.5 text-xs font-bold text-white">{s.name}<HiXMark /></button>
          ))}
        </div>
      )}
      {query.length >= 2 && !exact && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-teal-500 bg-teal-100/50 p-3 text-sm">
          <span>Can’t find “<b>{q.trim()}</b>”?</span>
          <button type="button" disabled={adding} onClick={addCustom} className="btn-teal h-9 px-4 text-xs"><HiPlus /> {adding ? 'Adding…' : 'Add this subject'}</button>
        </div>
      )}
      <div className="flex max-h-72 flex-wrap gap-2 overflow-y-auto rounded-lg border border-ink-200 bg-white/60 p-3">
        {list.length === 0 && <p className="w-full p-3 text-center text-sm text-ink-600">No match. Add it above.</p>}
        {list.map((s) => (
          <button type="button" key={s.id} onClick={() => toggle(s.id)} aria-pressed={value.has(s.id)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${value.has(s.id) ? 'border-teal-500 bg-teal-500 text-white' : 'border-ink-200 bg-white hover:border-teal-500'}`}>{s.name}</button>
        ))}
      </div>
    </div>
  );
}
