import { notFound, permanentRedirect } from 'next/navigation';
import { getLocationIndex } from '@/services/locations';

export const dynamic = 'force-dynamic';

// Old address /teachers/in/<city>  ->  /tutors/<country>/<city>
export default async function OldCityPage({ params }) {
  const idx = await getLocationIndex();
  for (const c of idx.countries) {
    const city = c.cities.find((x) => x.slug === params.city);
    if (city) permanentRedirect(`/tutors/${c.slug}/${city.slug}`);
  }
  notFound();
}
