import { notFound } from 'next/navigation';
import { getLocationIndex, countryExists, loadTutors, subjectsIn } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd } from '@/lib/seo';
import { curatedCity, INDEX_EMPTY_PRIORITY_CITIES } from '@/lib/locations';
import { RESOURCES } from '@/lib/resources';
import { placeFaq } from '@/lib/place-faq';
import { subjectPath } from '@/lib/paths';

export const revalidate = 300;

async function load(countrySlug, citySlug) {
  const idx = await getLocationIndex();
  const country = idx.countries.find((c) => c.slug === countrySlug);
  if (!countryExists(country)) return {};
  const city = country.cities.find((c) => c.slug === citySlug);
  if (!city) return {};
  const variants = city.variants;
  const [{ tutors, total }, subjects] = variants.length
    ? await Promise.all([loadTutors({ country: countrySlug, variants }), subjectsIn({ country: countrySlug, variants })])
    : [{ tutors: [], total: 0 }, []];
  return { country, city, tutors, total, subjects, info: curatedCity(countrySlug, citySlug) };
}

export async function meta(params) {
  const { country, city, tutors, total, info } = await load(params.country, params.city).catch(() => ({}));
  if (!city) return { title: 'Tutors by city', robots: { index: false } };
  const indexable = tutors.length > 0 || (info && INDEX_EMPTY_PRIORITY_CITIES);
  return {
    title: `Home Tutors in ${city.name}, ${country.name}`,
    description: total > 0
      ? `Find ${total} home and online ${total === 1 ? 'tutor' : 'tutors'} in ${city.name}, ${country.name}. Compare verified profiles, prices and reviews, then book your first lesson on Hutors.`
      : `Looking for a home or online tutor in ${city.name}, ${country.name}? Tell Hutors what you need and we will help you find one.`,
    alternates: { canonical: `/tutors/${country.slug}/${city.slug}` },
    openGraph: { title: `Home Tutors in ${city.name}, ${country.name} | Hutors`, type: 'website' },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function Page(params) {
  const { country, city, tutors, total, subjects, info } = await load(params.country, params.city).catch(() => ({}));
  if (!city) notFound();
  const base = `/tutors/${country.slug}`;
  const here = `${base}/${city.slug}`;
  const intro = [];
  if (info) intro.push(info.blurb);
  else intro.push(`${total} ${total === 1 ? 'tutor is' : 'tutors are'} listed in ${city.name}, ${country.name}. Compare profiles, prices and reviews, then book at home or online.`);
  if (info?.areas?.length) intro.push(`Looking for a tutor in ${info.areas.slice(0, -1).join(', ')}${info.areas.length > 1 ? ' or ' : ''}${info.areas.slice(-1)[0]}? Search here, or send a tutor request with your area and we will help you find one.`);
  const nearby = country.cities.filter((c) => c.slug !== city.slug && (c.count > 0 || c.curated));
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], [country.name, base], [city.name, here]]}
      h1={`Home tutors in ${city.name}`}
      accent={`, ${country.name}`}
      intro={intro}
      groups={[{ title: `Subjects with tutors in ${city.name}`, items: subjects.slice(0, 16).map((s) => ({ label: `${s.name} tutors in ${city.name}`, href: subjectPath(s.slug, country.slug, city.slug) })) }]}
      tutors={tutors} total={total} seeAllHref={`/teachers?city=${encodeURIComponent(city.name)}`}
      emptyText={`No tutors are listed in ${city.name} yet`}
      faq={placeFaq({ place: `${city.name}, ${country.name}`, tutors, total })}
      related={[
        { title: `Tutors in other ${country.name} cities`, items: nearby.map((c) => ({ label: `Tutors in ${c.name}`, href: `${base}/${c.slug}` })) },
        { title: 'More', items: [{ label: `All tutors in ${country.name}`, href: base }, ...RESOURCES.filter((r) => r.scope === country.slug).slice(0, 3).map((r) => ({ label: r.title, href: `/blog/${r.slug}` }))] },
      ]}
      schema={[serviceLd({ name: `Tutors in ${city.name}, ${country.name}`, path: here, area: city.name, areaType: 'City', description: `Find and book home and online tutors in ${city.name}.` })]}
    />
  );
}
