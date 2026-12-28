import { notFound } from 'next/navigation';
import { getLocationIndex, countryExists, loadSubject } from '@/services/locations';
import * as Country from './CountryPage';
import * as City from './CityPage';
import * as Subject from './SubjectPage';
import * as SubjectCountry from './SubjectCountryPage';
import * as SubjectCity from './SubjectCityPage';

// /tutors/<a>[/<b>[/<c>]] — decides which page a URL is, from the real data:
//   a            -> a country, or a subject (online tutors for that subject)
//   a/b          -> country/city, or country/subject
//   a/b/c        -> country/city/subject
export async function resolve({ a, b, c }) {
  const idx = await getLocationIndex();
  const country = idx.countries.find((x) => x.slug === a);
  if (!b) {
    if (countryExists(country)) return { page: Country, params: { country: a } };
    if (await loadSubject(a)) return { page: Subject, params: { slug: a } };
    return null;
  }
  if (!countryExists(country)) return null;
  if (!c) {
    if (country.cities.some((x) => x.slug === b)) return { page: City, params: { country: a, city: b } };
    if (await loadSubject(b)) return { page: SubjectCountry, params: { country: a, slug: b } };
    return null;
  }
  return { page: SubjectCity, params: { country: a, city: b, slug: c } };
}

export async function metadataFor(seg) {
  const r = await resolve(seg).catch(() => null);
  return r ? r.page.meta(r.params) : { title: 'Tutors', robots: { index: false } };
}

export async function renderFor(seg) {
  const r = await resolve(seg);
  if (!r) notFound();
  return r.page.default(r.params);
}
