import { redirect } from 'next/navigation';
import { createPublicClient } from '@/lib/supabase/server';
import { getCities, getSubjectsWithCounts } from '@/services/teachers';
import { resolveQuery } from '@/lib/search';

export const metadata = { title: 'Search', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

// /search?q=math tutors in douala  ->  sends the person to the best matching page:
//   subject + city -> /subjects/<subject>/<city>   subject -> /subjects/<subject>   city -> /teachers/in/<city>   anything else -> /teachers?q=
export default async function SearchPage({ searchParams }) {
  const q = String(searchParams?.q || '').trim().slice(0, 100);
  if (!q) redirect('/teachers');
  const [subjects, cities] = await Promise.all([getSubjectsWithCounts(), getCities()]);
  const { subject, city } = resolveQuery(q, subjects, cities);

  if (subject && city) {
    // only go to the subject+city page if it has tutors (otherwise that page does not exist)
    const db = createPublicClient();
    const { count } = await db.from('teacher_cards').select('id', { count: 'exact', head: true }).contains('subjects', [subject.name]).in('city', city.variants);
    redirect(count > 0 ? `/subjects/${subject.slug}/${city.slug}` : `/subjects/${subject.slug}`);
  }
  if (subject) redirect(`/subjects/${subject.slug}`);
  if (city) redirect(`/teachers/in/${city.slug}`);
  redirect(`/teachers?q=${encodeURIComponent(q)}`);
}
