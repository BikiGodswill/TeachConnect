import Link from 'next/link';
import { LuCalculator, LuAtom, LuFlaskConical, LuDna, LuBookOpen, LuLanguages, LuLaptop, LuSigma, LuBookMarked } from 'react-icons/lu';
import Reveal from '@/components/ui/Reveal';
import { LEVELS } from '@/lib/levels';

const icons = { calculator: LuCalculator, atom: LuAtom, flask: LuFlaskConical, dna: LuDna, book: LuBookOpen, languages: LuLanguages, laptop: LuLaptop, sigma: LuSigma };
const tints = ['bg-lavender-100', 'bg-peach-100', 'bg-sky-100', 'bg-brandyellow-100', 'bg-teal-100'];
const FALLBACK = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'French', 'Computer Science', 'Accounting']
  .map((name) => ({ id: name, name, icon: 'book', teacherCount: null }));

/** Pick a level, or tap a popular subject. Any other subject is one search away. */
export default function SubjectGrid({ subjects }) {
  const all = subjects?.length ? subjects : FALLBACK;
  const list = [...all].sort((a, b) => (b.teacherCount || 0) - (a.teacherCount || 0)).slice(0, 12);
  return (
    <section id="subjects" className="section scroll-mt-28">
      <Reveal className="text-center">
        <h2 className="section-title squiggle">Learn anything, at any level</h2>
        <p className="mx-auto mt-6 max-w-xl text-ink-600">From primary school to university and professional skills.</p>
      </Reveal>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {LEVELS.map((l) => <Link key={l.id} href={`/teachers?level=${l.id}`} className="glass lift rounded-full px-5 py-2.5 text-sm font-semibold">{l.label}</Link>)}
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((s, i) => {
          const Icon = icons[s.icon] || LuBookMarked;
          return (
            <Link key={s.id} href={s.slug ? `/subjects/${s.slug}` : `/teachers?subject=${encodeURIComponent(s.name)}`}
              className={`${tints[i % tints.length]} group flex items-center gap-4 rounded-full px-5 py-4 transition hover:-translate-y-1 hover:shadow-card`}>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-navy-900"><Icon size={22} /></span>
              <span>
                <span className="block text-sm font-bold">{s.name}</span>
                {s.teacherCount !== null && <span className="text-xs text-ink-600">{s.teacherCount} teacher{s.teacherCount === 1 ? '' : 's'}</span>}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-8 text-center"><Link href="/subjects" className="btn-ghost">See all subjects</Link></div>
    </section>
  );
}
