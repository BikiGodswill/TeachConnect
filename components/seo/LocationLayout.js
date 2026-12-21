import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TeacherCard from '@/components/teachers/TeacherCard';
import Reveal from '@/components/ui/Reveal';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import SearchBox from '@/components/search/SearchBox';
import { breadcrumbLd, teacherListLd } from '@/lib/seo';

const chip = 'glass lift rounded-full px-4 py-1.5 text-xs font-semibold';

// One layout for every "tutors in a place / for a subject" page, so they all have the same structure:
// breadcrumb -> H1 -> intro -> link groups -> tutors -> sections -> FAQ -> related links.
export default function LocationLayout({ crumbs, h1, accent, intro, groups = [], tutors = [], total = 0, emptyText, ctaHref = '/request-tutor', ctaLabel = 'Request a tutor',
  seeAllHref, seeAllLabel, sections = [], faq = [], related = [], schema = [], showSearch = false }) {
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd(crumbs), tutors.length ? teacherListLd(tutors) : null, ...schema]} />
      <main className="bg-aurora">
        <section className="mx-auto max-w-7xl px-5 py-12">
          <nav aria-label="Breadcrumb" className="text-sm font-semibold text-teal-600">
            {crumbs.map(([name, path], i) => (
              <span key={path}>{i > 0 && ' / '}{i < crumbs.length - 1 ? <Link href={path} className="hover:underline">{name}</Link> : <span className="text-ink-600">{name}</span>}</span>
            ))}
          </nav>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">{h1}{accent ? <> <span className="gradient-text">{accent}</span></> : null}</h1>
          {intro && <div className="mt-3 max-w-3xl space-y-3 text-ink-600">{(Array.isArray(intro) ? intro : [intro]).map((p, i) => <p key={i}>{p}</p>)}</div>}
          {showSearch && <SearchBox className="mt-6 max-w-xl" />}
          {groups.filter((g) => g.items?.length).map((g) => (
            <div key={g.title} className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-400">{g.title}</h2>
              <div className="mt-2 flex flex-wrap gap-2">{g.items.map((it) => <Link key={it.href} href={it.href} className={chip}>{it.label}</Link>)}</div>
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-8">
          {tutors.length ? (
            <>
              <h2 className="mb-5 text-2xl font-extrabold">{total > tutors.length ? `Top ${tutors.length} of ${total} tutors` : `${total} ${total === 1 ? 'tutor' : 'tutors'}`}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{tutors.map((t, i) => <Reveal key={t.id} delay={(i % 4) * 0.06}><TeacherCard t={t} /></Reveal>)}</div>
              {seeAllHref && <div className="mt-8 text-center"><Link href={seeAllHref} className="btn-ghost">{seeAllLabel || 'Filter and compare all tutors'}</Link></div>}
            </>
          ) : (
            <div className="glass rounded-xl p-10 text-center">
              <h2 className="text-xl font-bold">{emptyText || 'No tutors are listed here yet'}</h2>
              <p className="mt-2 text-ink-600">Tell us what you need and we will find a suitable tutor and contact you.</p>
              <Link href={ctaHref} className="btn-teal mt-6">{ctaLabel}</Link>
            </div>
          )}
        </section>

        {sections.map((s) => (
          <section key={s.title} className="mx-auto max-w-3xl px-5 pb-6">
            <h2 className="text-2xl font-extrabold">{s.title}</h2>
            <div className="mt-3 space-y-3 text-ink-600">{s.body.map((p, i) => <p key={i}>{p}</p>)}</div>
          </section>
        ))}

        <section className="mx-auto max-w-7xl px-5 pb-20">
          <FaqBlock items={faq} title="Common questions" />
          {related.filter((g) => g.items?.length).map((g) => (
            <div key={g.title} className="mx-auto mt-12 max-w-3xl">
              <h2 className="text-lg font-bold">{g.title}</h2>
              <div className="mt-3 flex flex-wrap gap-2">{g.items.map((it) => <Link key={it.href} href={it.href} className={chip}>{it.label}</Link>)}</div>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
