import { notFound } from 'next/navigation';
import { getLocationIndex, countryExists, loadTutors, loadSubject } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd } from '@/lib/seo';
import { CURATED } from '@/lib/locations';
import { resourcesForSubject } from '@/lib/resources';
import { placeFaq } from '@/lib/place-faq';
import { subjectPath, tutorsPath, blogPath } from '@/lib/paths';

export const revalidate = 300;

async function load(slug, countryParam) {
  const subject = await loadSubject(slug);
  if (!subject) return {};
  const idx = await getLocationIndex();
  const country = idx.countries.find((c) => c.slug === countryParam);
  if (!countryExists(country)) return {};
  const { tutors, total } = await loadTutors({ country: country.slug, subjectName: subject.name });
  const cities = country.cities.filter((c) => c.count > 0 && tutors.some((t) => c.variants.includes(t.city)));
  return { subject, country, tutors, total, cities };
}

export async function meta(params) {
  const { subject, country, total } = await load(params.slug, params.country).catch(() => ({}));
  if (!subject) return { title: 'Tutors', robots: { index: false } };
  return {
    title: `${subject.name} Tutors in ${country.name}`,
    description: `Find ${total > 0 ? `${total} ` : ''}${subject.name} tutors in ${country.name}, at home or online. Compare verified profiles, prices and reviews, then book on Hutors.`,
    alternates: { canonical: subjectPath(subject.slug, country.slug) },
    openGraph: { title: `${subject.name} Tutors in ${country.name} | Hutors`, type: 'website' },
    robots: total > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function Page(params) {
  const { subject, country, tutors, total, cities } = await load(params.slug, params.country).catch(() => ({}));
  if (!subject) notFound();
  const here = subjectPath(subject.slug, country.slug);
  const exams = CURATED[country.slug]?.exams || [];
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], [country.name, tutorsPath(country.slug)], [subject.name, here]]}
      h1={`${subject.name} tutors in`} accent={country.name}
      intro={[`${total} ${subject.name} ${total === 1 ? 'tutor is' : 'tutors are'} listed in ${country.name}, teaching at home or online. Compare reviews and prices, then book a lesson.`]}
      groups={[{ title: `${subject.name} tutors by city`, items: cities.map((c) => ({ label: `${subject.name} tutors in ${c.name}`, href: subjectPath(subject.slug, country.slug, c.slug) })) }]}
      tutors={tutors} total={total} seeAllHref={`/teachers?subject=${encodeURIComponent(subject.name)}&country=${encodeURIComponent(country.name)}`}
      emptyText={`No ${subject.name} tutors in ${country.name} yet`}
      faq={placeFaq({ place: country.name, subject: subject.name, tutors, total, exams })}
      related={[
        { title: 'More', items: [{ label: `Online ${subject.name} tutors`, href: subjectPath(subject.slug) }, { label: `All tutors in ${country.name}`, href: tutorsPath(country.slug) }] },
        { title: `Learn more about ${subject.name}`, items: resourcesForSubject(subject.name).filter((r) => r.scope === 'global' || r.scope === country.slug).map((r) => ({ label: r.title, href: blogPath(r.slug) })) },
      ]}
      schema={[serviceLd({ name: `${subject.name} tutors in ${country.name}`, path: here, area: country.name, description: `Find and book ${subject.name} tutors in ${country.name}.` })]}
    />
  );
}
