import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TeacherCard from '@/components/teachers/TeacherCard';
import FilterSidebar from '@/components/teachers/FilterSidebar';
import Reveal from '@/components/ui/Reveal';
import SearchBox from '@/components/search/SearchBox';
import { searchTeachers, getSubjectsWithCounts, getCities } from '@/services/teachers';

// The plain list is indexable. Any filter, sort, search or page parameter makes a near-duplicate of it, so those versions are
// noindex and point to the plain page as the canonical address. Crawlers can still follow their links to tutor profiles.
export function generateMetadata({ searchParams }) {
  const filtered = Object.keys(searchParams || {}).length > 0;
  return {
    title: 'Find teachers and private tutors',
    description: 'Search verified teachers and private tutors by subject, level, city and price. Compare reviews and book online or in person on Hutors.',
    alternates: { canonical: '/teachers' },
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function TeachersPage({ searchParams }) {
  const f = searchParams || {};
  const [{ teachers, total, page, size, error }, subjects, cities] = await Promise.all([searchTeachers(f), getSubjectsWithCounts(), getCities()]);
  const pages = Math.max(1, Math.ceil(total / size));
  const qs = (p) => { const u = new URLSearchParams(f); u.set('page', p); return `/teachers?${u.toString()}`; };
  const hasFilters = Object.keys(f).some((k) => k !== 'page' && f[k]);

  return (
    <>
      <SiteHeader />
      <main className="bg-gradient-to-b from-sky-50 to-white">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <h1 className="text-3xl font-extrabold md:text-4xl">Find a <span className="gradient-text">Teacher</span> for any level</h1>
          <SearchBox className="mt-4 max-w-xl" />
          {!error && <p className="mt-3 text-ink-600">{total} teacher{total === 1 ? '' : 's'} match your search{f.q ? ` for “${String(f.q).slice(0, 60)}”` : ''}.</p>}
          {cities.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-ink-600">Browse by city:</span>
              {cities.slice(0, 10).map((c) => <Link key={c.slug} href={`/teachers/in/${c.slug}`} className="glass lift rounded-full px-3 py-1 text-xs font-semibold">{c.name}</Link>)}
            </div>
          )}
          <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
            <FilterSidebar subjects={subjects} values={f} />
            <section>
              {error ? (
                <div className="rounded-xl bg-white p-12 text-center shadow-card">
                  <h2 className="text-xl font-bold">We couldn&apos;t load teachers right now</h2>
                  <p className="mt-2 text-ink-600">Please check your connection and try again in a moment.</p>
                  <Link href={`/teachers${hasFilters ? `?${new URLSearchParams(f)}` : ''}`} className="btn-teal mt-6">Try again</Link>
                </div>
              ) : teachers.length ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {teachers.map((t, i) => <Reveal key={t.id} delay={(i % 3) * 0.06}><TeacherCard t={t} /></Reveal>)}
                </div>
              ) : (
                <div className="rounded-xl bg-white p-12 text-center shadow-card">
                  <h2 className="text-xl font-bold">No teachers found</h2>
                  <p className="mt-2 text-ink-600">{hasFilters ? 'Try removing a filter or searching a nearby city.' : 'No teachers have joined yet — check back soon.'}</p>
                  {hasFilters && <Link href="/teachers" className="btn-primary mt-6">Clear filters</Link>}
                </div>
              )}
              {!error && pages > 1 && (
                <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
                  {page > 1 && <Link className="btn-ghost h-10" href={qs(page - 1)}>Previous</Link>}
                  <span className="text-sm font-semibold">Page {page} of {pages}</span>
                  {page < pages && <Link className="btn-ghost h-10" href={qs(page + 1)}>Next</Link>}
                </nav>
              )}
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
