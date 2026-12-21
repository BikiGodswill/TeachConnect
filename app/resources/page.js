import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import { RESOURCES } from '@/lib/resources';
import { breadcrumbLd } from '@/lib/seo';
import { countryName } from '@/lib/locations';

export const metadata = {
  title: 'Tutoring guides and study advice',
  description: 'Practical guides for students and parents: how to choose a private tutor, learn online, improve in mathematics and prepare for GCE exams in Cameroon.',
  alternates: { canonical: '/resources' },
};

function Card({ r }) {
  return (
    <Link href={`/resources/${r.slug}`} className="card block p-5 transition hover:-translate-y-0.5">
      <h3 className="font-bold">{r.title}</h3>
      <p className="mt-2 text-sm text-ink-600">{r.description}</p>
    </Link>
  );
}

export default function ResourcesPage() {
  const global = RESOURCES.filter((r) => r.scope === 'global');
  const scoped = RESOURCES.filter((r) => r.scope !== 'global');
  const scopes = [...new Set(scoped.map((r) => r.scope))];
  return (
    <>
      <SiteHeader />
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Resources', '/resources']])} />
      <main className="bg-aurora px-5 py-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-4xl font-extrabold md:text-5xl">Tutoring <span className="gradient-text">guides</span></h1>
          <p className="mt-3 max-w-2xl text-ink-600">Short, practical advice for students and parents on choosing a tutor, learning online and preparing for exams.</p>
          <h2 className="mt-10 text-xl font-bold">For students and parents everywhere</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">{global.map((r) => <Card key={r.slug} r={r} />)}</div>
          {scopes.map((s) => (
            <section key={s}>
              <h2 className="mt-10 text-xl font-bold">For {countryName(s, s)}</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">{scoped.filter((r) => r.scope === s).map((r) => <Card key={r.slug} r={r} />)}</div>
            </section>
          ))}
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/tutors" className="btn-teal">Find a tutor</Link>
            <Link href="/request-tutor" className="btn-ghost">Request a tutor</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
