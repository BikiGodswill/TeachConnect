import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TeacherCard from '@/components/teachers/TeacherCard';
import Reveal from '@/components/ui/Reveal';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { createPublicClient } from '@/lib/supabase/server';
import { getCities } from '@/services/teachers';
import { breadcrumbLd, teacherListLd, priceRange, countOnline, countInPerson, money } from '@/lib/seo';

export const revalidate = 300;

async function load(slug, citySlug) {
  const db = createPublicClient();
  const { data: subject } = await db.from('subjects').select('id,name,slug').eq('slug', slug).maybeSingle();
  if (!subject) return {};
  const cities = await getCities();
  const city = cities.find((c) => c.slug === citySlug);
  if (!city) return {};
  const { data } = await db.from('teacher_cards').select('*').contains('subjects', [subject.name]).in('city', city.variants)
    .order('is_verified', { ascending: false }).order('rating_avg', { ascending: false }).limit(48);
  const teachers = data || [];
  if (!teachers.length) return {}; // no teachers: no page (avoids empty pages in search results)
  return { subject, city, teachers };
}

export async function generateMetadata({ params }) {
  const { subject, city, teachers } = await load(params.slug, params.city).catch(() => ({}));
  if (!subject) return { title: 'Subject tutors', robots: { index: false } };
  const n = teachers.length;
  return {
    title: `${subject.name} tutors in ${city.name}`,
    description: `Find ${n} ${subject.name} ${n === 1 ? 'tutor' : 'tutors'} in ${city.name}. Compare profiles, prices and reviews, then book a lesson in person or online on Hutors.`,
    alternates: { canonical: `/subjects/${subject.slug}/${city.slug}` },
    openGraph: { title: `${subject.name} tutors in ${city.name} | Hutors`, type: 'website' },
  };
}

export default async function Page({ params }) {
  const { subject, city, teachers } = await load(params.slug, params.city).catch(() => ({}));
  if (!subject) notFound();
  const range = priceRange(teachers);
  const faq = [
    [`How do I find a ${subject.name} tutor in ${city.name}?`, `Browse the ${teachers.length} ${subject.name} ${teachers.length === 1 ? 'tutor' : 'tutors'} listed in ${city.name} on this page, compare profiles and reviews, then send a booking request.`],
    ...(range ? [[`How much does a ${subject.name} tutor in ${city.name} cost?`, range.min === range.max ? `${subject.name} tutors in ${city.name} currently charge about ${money(range.min)} per hour.` : `${subject.name} tutors in ${city.name} currently charge between ${money(range.min)} and ${money(range.max)} per hour. Each tutor sets their own rate.`]] : []),
    [`Can I learn ${subject.name} online or at home?`, `${countInPerson(teachers)} of the ${teachers.length} listed ${teachers.length === 1 ? 'tutor offers' : 'tutors offer'} in-person lessons and ${countOnline(teachers)} ${countOnline(teachers) === 1 ? 'teaches' : 'teach'} online. See each profile for the options.`],
  ];
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Subjects', '/subjects'], [subject.name, `/subjects/${subject.slug}`], [city.name, `/subjects/${subject.slug}/${city.slug}`]]), teacherListLd(teachers)]} />
      <main className="bg-aurora">
        <section className="mx-auto max-w-7xl px-5 py-12">
          <p className="text-sm font-semibold text-teal-600">
            <Link href="/subjects" className="hover:underline">Subjects</Link> / <Link href={`/subjects/${subject.slug}`} className="hover:underline">{subject.name}</Link> / {city.name}
          </p>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">{subject.name} tutors in <span className="gradient-text">{city.name}</span></h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            {teachers.length} {subject.name} {teachers.length === 1 ? 'tutor is' : 'tutors are'} listed in {city.name}.
            {range ? ` Prices start from ${money(range.min)} per hour.` : ''} Compare reviews, then book in person or online.
          </p>
        </section>
        <section className="mx-auto max-w-7xl px-5 pb-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{teachers.map((t, i) => <Reveal key={t.id} delay={(i % 4) * 0.06}><TeacherCard t={t} /></Reveal>)}</div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href={`/subjects/${subject.slug}`} className="btn-ghost">All {subject.name} tutors</Link>
            <Link href={`/teachers/in/${city.slug}`} className="btn-ghost">All tutors in {city.name}</Link>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 pb-20"><FaqBlock items={faq} title={`${subject.name} tutoring in ${city.name}: common questions`} /></section>
      </main>
      <SiteFooter />
    </>
  );
}
