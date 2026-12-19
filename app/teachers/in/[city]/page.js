import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import TeacherCard from '@/components/teachers/TeacherCard';
import Reveal from '@/components/ui/Reveal';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { createPublicClient } from '@/lib/supabase/server';
import { getCities, getSubjectsWithCounts } from '@/services/teachers';
import { breadcrumbLd, teacherListLd, priceRange, countOnline, countInPerson, money } from '@/lib/seo';

export const revalidate = 300;

async function load(slug) {
  const cities = await getCities();
  const city = cities.find((c) => c.slug === slug);
  if (!city) return {};
  const db = createPublicClient();
  const { data } = await db.from('teacher_cards').select('*').in('city', city.variants)
    .order('is_verified', { ascending: false }).order('rating_avg', { ascending: false }).limit(48);
  const teachers = data || [];
  if (!teachers.length) return {};
  return { city, cities, teachers };
}

export async function generateMetadata({ params }) {
  const { city, teachers } = await load(params.city).catch(() => ({}));
  if (!city) return { title: 'Tutors by city', robots: { index: false } };
  const n = teachers.length;
  return {
    title: `Private tutors in ${city.name}`,
    description: `Find ${n} ${n === 1 ? 'tutor' : 'tutors'} in ${city.name} for school subjects, exams, languages and more. Compare profiles, prices and reviews, then book in person or online on Hutors.`,
    alternates: { canonical: `/teachers/in/${city.slug}` },
    openGraph: { title: `Private tutors in ${city.name} | Hutors`, type: 'website' },
  };
}

export default async function CityPage({ params }) {
  const { city, cities, teachers } = await load(params.city).catch(() => ({}));
  if (!city) notFound();
  const all = await getSubjectsWithCounts();
  const names = [...new Set(teachers.flatMap((t) => t.subjects || []))].sort();
  const subjects = names.map((n) => all.find((s) => s.name === n)).filter(Boolean);
  const range = priceRange(teachers);
  const faq = [
    [`How do I find a tutor in ${city.name}?`, `Browse the ${teachers.length} ${teachers.length === 1 ? 'tutor' : 'tutors'} listed in ${city.name} on this page, compare their profiles, prices and reviews, then send a booking request. You pay in the app once the tutor accepts.`],
    ...(range ? [[`How much does a tutor in ${city.name} cost?`, range.min === range.max ? `Tutors in ${city.name} on Hutors currently charge about ${money(range.min)} per hour.` : `Tutors in ${city.name} on Hutors currently charge between ${money(range.min)} and ${money(range.max)} per hour. Each tutor sets their own rate, shown on their profile.`]] : []),
    [`Can I have lessons at home in ${city.name}?`, `${countInPerson(teachers)} of the ${teachers.length} listed ${teachers.length === 1 ? 'tutor offers' : 'tutors offer'} in-person lessons. ${countOnline(teachers)} ${countOnline(teachers) === 1 ? 'teaches' : 'teach'} online. Check each profile for the options.`],
    ['Are the tutors verified?', 'Tutors with the Verified badge have submitted identification and qualifications that our team has reviewed.'],
  ];

  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Teachers', '/teachers'], [city.name, `/teachers/in/${city.slug}`]]), teacherListLd(teachers)]} />
      <main className="bg-aurora">
        <section className="mx-auto max-w-7xl px-5 py-12">
          <p className="text-sm font-semibold text-teal-600"><Link href="/teachers" className="hover:underline">Teachers</Link> / {city.name}</p>
          <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">Private tutors in <span className="gradient-text">{city.name}</span></h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            {teachers.length} {teachers.length === 1 ? 'tutor is' : 'tutors are'} listed in {city.name}
            {subjects.length ? `, teaching ${subjects.slice(0, 5).map((s) => s.name).join(', ')}${subjects.length > 5 ? ' and more' : ''}` : ''}.
            {range ? ` Prices start from ${money(range.min)} per hour.` : ''} Compare reviews, then book in person or online.
          </p>
          {subjects.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {subjects.map((s) => <Link key={s.id} href={`/subjects/${s.slug}/${city.slug}`} className="glass lift rounded-full px-4 py-1.5 text-xs font-semibold">{s.name} in {city.name}</Link>)}
            </div>
          )}
        </section>
        <section className="mx-auto max-w-7xl px-5 pb-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{teachers.map((t, i) => <Reveal key={t.id} delay={(i % 4) * 0.06}><TeacherCard t={t} /></Reveal>)}</div>
          <div className="mt-10 text-center"><Link href={`/teachers?city=${encodeURIComponent(city.name)}`} className="btn-ghost">Filter and compare all tutors in {city.name}</Link></div>
        </section>
        <section className="mx-auto max-w-7xl px-5 pb-20">
          <FaqBlock items={faq} title={`Tutoring in ${city.name}: common questions`} />
          {cities.length > 1 && (
            <div className="mx-auto mt-14 max-w-3xl">
              <h2 className="text-lg font-bold">Tutors in other cities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {cities.filter((c) => c.slug !== city.slug).map((c) => <Link key={c.slug} href={`/teachers/in/${c.slug}`} className="glass lift rounded-full px-4 py-1.5 text-xs font-semibold">{c.name}</Link>)}
              </div>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
