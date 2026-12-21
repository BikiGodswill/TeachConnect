'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { HiMagnifyingGlass } from 'react-icons/hi2';

// Search box with live suggestions: type "math" and see Mathematics; press Enter to be taken to the best page.
export default function SearchBox({ className = '', placeholder = 'Search a subject or tutor, e.g. Maths tutor in Douala' }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return undefined; }
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search/suggest?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal });
        if (r.ok) setRes(await r.json());
      } catch { /* typing continued or offline: ignore */ }
    }, 200);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);

  useEffect(() => {
    const away = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, []);

  const go = (e) => { e.preventDefault(); if (q.trim()) { setOpen(false); router.push(`/search?q=${encodeURIComponent(q.trim())}`); } };
  const has = res && (res.subjects.length || res.cities.length || res.tutors.length);
  const item = 'block rounded-lg px-3 py-2 text-sm hover:bg-sky-50';

  return (
    <div ref={box} className={`relative ${className}`}>
      <form onSubmit={go} role="search" className="glass flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5 shadow-card">
        <HiMagnifyingGlass className="shrink-0 text-ink-400" size={20} />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
          placeholder={placeholder} aria-label="Search subjects and tutors" maxLength={100} autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-ink-400" />
        <button type="submit" className="btn-teal shrink-0 px-5 py-2 text-sm">Search</button>
      </form>
      {open && has && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-80 overflow-auto rounded-xl bg-white p-2 text-left shadow-float ring-1 ring-black/5">
          {res.subjects.length > 0 && <p className="px-3 pt-1 text-[11px] font-bold uppercase tracking-wide text-ink-400">Subjects</p>}
          {res.subjects.map((s) => <Link key={s.slug} href={`/subjects/${s.slug}`} onClick={() => setOpen(false)} className={item}>{s.name} tutors</Link>)}
          {res.cities.length > 0 && <p className="px-3 pt-2 text-[11px] font-bold uppercase tracking-wide text-ink-400">Cities</p>}
          {res.cities.map((c) => <Link key={c.slug} href={`/teachers/in/${c.slug}`} onClick={() => setOpen(false)} className={item}>Tutors in {c.name}</Link>)}
          {res.tutors.length > 0 && <p className="px-3 pt-2 text-[11px] font-bold uppercase tracking-wide text-ink-400">Tutors</p>}
          {res.tutors.map((t) => <Link key={t.id} href={`/teachers/${t.id}`} onClick={() => setOpen(false)} className={item}><span className="font-semibold">{t.name}</span>{t.headline ? <span className="block truncate text-xs text-ink-600">{t.headline}</span> : null}</Link>)}
        </div>
      )}
    </div>
  );
}
