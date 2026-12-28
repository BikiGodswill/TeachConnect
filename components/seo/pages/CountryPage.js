import { notFound } from 'next/navigation';
import { getLocationIndex, countryExists, loadTutors, subjectsIn } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd } from '@/lib/seo';
import { CURATED } from '@/lib/locations';
import { RESOURCES } from '@/lib/resources';
import { placeFaq } from '@/lib/place-faq';
import { subjectPath } from '@/lib/paths';

export const revalidate = 300;

async function load(slug) {
  const idx = await getLocationIndex();
  const country = idx.countries.find((c) => c.slug === slug);
  if (!countryExists(country)) return {};
  const [{ tutors, total }, subjects] = await Promise.all([loadTutors({ country: slug }), subjectsIn({ country: slug })]);
  return { idx, country, tutors, total, subjects };
}

export async function meta(params) {
  const { country, tutors, total } = await load(params.country).catch(() => ({}));
  if (!country) return { title: 'Tutors by country', robots: { index: false } };
  const cur = CURATED[country.slug];
  return {
    title: `Find Tutors in ${country.name}`,
    description: cur
      ? `Find private, home and online tutors in ${country.name} for the GCE, BEPC, Probatoire, Baccalauréat and school subjects. Compare verified tutors and book on Hutors.`
      : `Find ${total} ${total === 1 ? 'tutor' : 'tutors'} in ${country.name} for school subjects, exams and skills. Compare profiles and reviews, then book on Hutors.`,
    alternates: { canonical: `/tutors/${country.slug}` },
    openGraph: { title: `Find Tutors in ${country.name} | Hutors`, type: 'website' },
    robots: tutors.length > 0 || cur ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function Page(params) {
  const { country, tutors, total, subjects } = await load(params.country).catch(() => ({}));
  if (!country) notFound();
  const cur = CURATED[country.slug];
  const base = `/tutors/${country.slug}`;
  const intro = cur ? [cur.intro] : [`${total} ${total === 1 ? 'tutor is' : 'tutors are'} listed in ${country.name} on Hutors. Compare profiles, prices and reviews, then book online or in person.`];
  const cities = country.cities.filter((c) => c.count > 0 || c.curated);
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], [country.name, base]]}
      h1={`Tutors in ${country.name}`}
      intro={intro}
      showSearch
      groups={[
        { title: `Tutors by city in ${country.name}`, items: cities.map((c) => ({ label: `Tutors in ${c.name}`, href: `${base}/${c.slug}` })) },
        { title: `Tutors by subject in ${country.name}`, items: subjects.slice(0, 16).map((s) => ({ label: `${s.name} tutors in ${country.name}`, href: subjectPath(s.slug, country.slug) })) },
      ]}
      tutors={tutors} total={total} seeAllHref={`/teachers?country=${encodeURIComponent(country.name)}`}
      emptyText={`No tutors are listed in ${country.name} yet`}
      sections={cur ? [{ title: 'Exams tutors can help with', body: [`Students in ${country.name} prepare for ${cur.exams.slice(0, -1).join(', ')} and ${cur.exams.slice(-1)[0]}. Search by subject and read each tutor’s profile to see the levels they teach, and whether they teach online, at home, or both.`] }] : []}
      faq={placeFaq({ place: country.name, tutors, total, exams: cur?.exams || [] })}
      related={[
        { title: `Learning resources for ${country.name}`, items: RESOURCES.filter((r) => r.scope === country.slug).map((r) => ({ label: r.title, href: `/blog/${r.slug}` })) },
      ]}
      schema={[serviceLd({ name: `Tutors in ${country.name}`, path: base, area: country.name, description: `Find and book private tutors in ${country.name}, online or in person.` })]}
    />
  );
}
