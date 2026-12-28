import { notFound } from 'next/navigation';
import { getLocationIndex, countryExists, loadTutors, loadSubject } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd } from '@/lib/seo';
import { resourcesForSubject } from '@/lib/resources';
import { placeFaq } from '@/lib/place-faq';
import { subjectPath, tutorsPath, blogPath } from '@/lib/paths';

export const revalidate = 300;

async function load(slug, countryParam, cityParam) {
  const subject = await loadSubject(slug);
  if (!subject) return {};
  const idx = await getLocationIndex();
  const country = idx.countries.find((c) => c.slug === countryParam);
  if (!countryExists(country)) return {};
  const city = country.cities.find((c) => c.slug === cityParam);
  if (!city || !city.variants.length) return {}; // exists only where tutors are listed (otherwise 404, never a thin page)
  const { tutors, total } = await loadTutors({ country: country.slug, variants: city.variants, subjectName: subject.name });
  if (!total) return {};
  return { subject, country, city, tutors, total };
}

export async function meta(params) {
  const { subject, country, city, total } = await load(params.slug, params.country, params.city).catch(() => ({}));
  if (!subject) return { title: 'Tutors', robots: { index: false } };
  return {
    title: `${subject.name} Tutors in ${city.name}, ${country.name}`,
    description: `Find ${total} ${subject.name} ${total === 1 ? 'tutor' : 'tutors'} in ${city.name}, ${country.name}, at home or online. Compare profiles, prices and reviews, then book on Hutors.`,
    alternates: { canonical: subjectPath(subject.slug, country.slug, city.slug) },
    openGraph: { title: `${subject.name} Tutors in ${city.name} | Hutors`, type: 'website' },
  };
}

export default async function Page(params) {
  const { subject, country, city, tutors, total } = await load(params.slug, params.country, params.city).catch(() => ({}));
  if (!subject) notFound();
  const here = subjectPath(subject.slug, country.slug, city.slug);
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], [country.name, tutorsPath(country.slug)], [city.name, tutorsPath(country.slug, city.slug)], [subject.name, here]]}
      h1={`${subject.name} tutors in`} accent={`${city.name}, ${country.name}`}
      intro={[`${total} ${subject.name} ${total === 1 ? 'tutor is' : 'tutors are'} listed in ${city.name}. Compare reviews and prices, then book a lesson at home or online.`]}
      tutors={tutors} total={total} seeAllHref={`/teachers?subject=${encodeURIComponent(subject.name)}&city=${encodeURIComponent(city.name)}`}
      faq={placeFaq({ place: `${city.name}, ${country.name}`, subject: subject.name, tutors, total })}
      related={[
        { title: 'More', items: [
          { label: `${subject.name} tutors in ${country.name}`, href: subjectPath(subject.slug, country.slug) },
          { label: `All tutors in ${city.name}`, href: tutorsPath(country.slug, city.slug) },
          { label: `Online ${subject.name} tutors`, href: subjectPath(subject.slug) },
        ] },
        { title: `Learn more about ${subject.name}`, items: resourcesForSubject(subject.name).filter((r) => r.scope === 'global' || r.scope === country.slug).map((r) => ({ label: r.title, href: blogPath(r.slug) })) },
      ]}
      schema={[serviceLd({ name: `${subject.name} tutors in ${city.name}`, path: here, area: city.name, areaType: 'City', description: `Find and book ${subject.name} tutors in ${city.name}.` })]}
    />
  );
}
