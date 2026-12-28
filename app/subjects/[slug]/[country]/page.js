import { notFound, permanentRedirect } from 'next/navigation';
import { getLocationIndex } from '@/services/locations';

export const dynamic = 'force-dynamic';

// Old addresses: /subjects/<subject>/<country>  ->  /tutors/<country>/<subject>
//                /subjects/<subject>/<city>     ->  /tutors/<country>/<city>/<subject>
export default async function OldSubjectPlace({ params }) {
  const idx = await getLocationIndex();
  if (idx.countries.some((c) => c.slug === params.country)) permanentRedirect(`/tutors/${params.country}/${params.slug}`);
  for (const c of idx.countries) {
    const city = c.cities.find((x) => x.slug === params.country);
    if (city) permanentRedirect(`/tutors/${c.slug}/${city.slug}/${params.slug}`);
  }
  notFound();
}
