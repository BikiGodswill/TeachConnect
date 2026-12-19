import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TeacherCard from '@/components/teachers/TeacherCard';
import Reveal from '@/components/ui/Reveal';
import { createPublicClient } from '@/lib/supabase/server';
import { getSubjectsWithCounts, getCities } from '@/services/teachers';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbLd, teacherListLd, priceRange, countOnline, countInPerson, money, slugify } from '@/lib/seo';

export const revalidate = 60;

async function load(slug) {
  const db = createPublicClient();
  const { data: subject } = await db.from('subjects').select('id,name,slug').eq('slug', slug).maybeSingle();
  if (!subject) return {};
  const { data: teachers } = await db.from('teacher_cards').select('*').contains('subjects', [subject.name])
    .order('is_verified', { ascending: false }).order('rating_avg', { ascending: false }).limit(24);
  return { subject, teachers: teachers || [] };
}

export async function generateMetadata({ params }) {
  const { subject } = await load(params.slug).catch(() => ({}));
  if (!subject) return { title: 'Subject' };
  return {
    title: `${subject.name} tutors and teachers`,
    description: `Find qualified ${subject.name} tutors for every level. Compare profiles, prices and reviews, then book a lesson online or in person on Hutors.`,
    alternates: { canonical: `/subjects/${subject.slug}` },
    openGraph: { title: `${subject.name} tutors | Hutors`, type: 'website' },
  };
}

export default async function Page({ params }) {
  const { subject, teachers } = await load(params.slug).catch(() => ({}));
  if (!subject) notFound();
  const all = await getSubjectsWithCounts();
  const cityList = await getCities();
  const keys = new Set(teachers.map((t) => slugify(String(t.city || '').split(',')[0])));
  const subjectCities = cityList.filter((c) => keys.has(c.slug));
  const range = priceRange(teachers);
  const faq = teachers.length ? [
    [`How do I find a ${subject.name} tutor?`, `Browse the ${teachers.length} ${subject.name} ${teachers.length === 1 ? 'tutor' : 'tutors'} on this page, compare their profiles, prices and reviews, then send a booking request. You pay in the app once the tutor accepts.`],
    ...(range ? [[`How much does a ${subject.name} tutor cost?`, range.min === range.max ? `${subject.name} tutors on Hutors currently charge about ${money(range.min)} per hour.` : `${subject.name} tutors on Hutors currently charge between ${money(range.min)} and ${money(range.max)} per hour. Each tutor sets their own rate, shown on their profile.`]] : []),
    [`Can I learn ${subject.name} online?`, `${countOnline(teachers)} of the ${teachers.length} listed ${teachers.length === 1 ? 'tutor teaches' : 'tutors teach'} ${subject.name} online and ${countInPerson(teachers)} offer${countInPerson(teachers) === 1 ? 's' : ''} in-person lessons. See each profile for the options.`],
  ] : [];
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Subjects', '/subjects'], [subject.name, `/subjects/${subject.slug}`]]), teachers.length ? teacherListLd(teachers) : null]} />
      <main className="bg-aurora">
        <section className="mx-auto max-w-7xl px-5 py-12">
          <p className="text-sm font-semibold text-teal-600"><Link href="/subjects" className="hover:underline">Subjects</Link> / {subject.name}</p>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">{subject.name} <span className="gradient-text">teachers</span></h1>
          <p className="mt-3 max-w-xl text-ink-600">{teachers.length} teacher{teachers.length === 1 ? '' : 's'} teach {subject.name}. Compare reviews and prices, then book online or in person.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {all.filter((s) => s.slug !== subject.slug).slice(0, 8).map((s) => <Link key={s.id} href={`/subjects/${s.slug}`} className="glass lift rounded-full px-4 py-1.5 text-xs font-semibold">{s.name}</Link>)}
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 pb-20">
          {teachers.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{teachers.map((t, i) => <Reveal key={t.id} delay={(i % 4) * 0.06}><TeacherCard t={t} /></Reveal>)}</div>
          ) : (
            <div className="glass rounded-xl p-12 text-center"><h2 className="text-xl font-bold">No {subject.name} teachers yet</h2>
              <p className="mt-2 text-ink-600">Tell us what you need and we will find one for you.</p>
              <Link href="/request-tutor" className="btn-teal mt-6">Request a tutor</Link></div>
          )}
          {subjectCities.length > 0 && (
            <div className="mt-10">
              <h2 className="text-lg font-bold">{subject.name} tutors by city</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {subjectCities.map((c) => <Link key={c.slug} href={`/subjects/${subject.slug}/${c.slug}`} className="glass lift rounded-full px-4 py-1.5 text-xs font-semibold">{subject.name} in {c.name}</Link>)}
              </div>
            </div>
          )}
          <FaqBlock items={faq} title={`${subject.name} tutoring: common questions`} />
          {teachers.length > 0 && <div className="mt-10 text-center"><Link href={`/teachers?subject=${encodeURIComponent(subject.name)}`} className="btn-ghost">Filter & compare all {subject.name} teachers</Link></div>}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
