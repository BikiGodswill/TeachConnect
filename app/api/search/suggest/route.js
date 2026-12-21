import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';
import { getCities, getSubjectsWithCounts } from '@/services/teachers';
import { suggestSubjects, norm } from '@/lib/search';

export const dynamic = 'force-dynamic';

// Suggestions for the search box. Public data only (subjects, cities, listed tutors).
export async function GET(req) {
  const q = String(new URL(req.url).searchParams.get('q') || '').trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ subjects: [], cities: [], tutors: [] });
  try {
    const [subjects, cities] = await Promise.all([getSubjectsWithCounts(), getCities()]);
    const nq = norm(q);
    const cityHits = cities.filter((c) => norm(c.name).startsWith(nq)).slice(0, 3).map((c) => ({ name: c.name, slug: c.slug }));
    const subjectHits = suggestSubjects(q, subjects, 5).map((s) => ({ name: s.name, slug: s.slug }));
    const safe = q.replace(/[%_,()\\]/g, '');
    let tutors = [];
    if (safe.length >= 2) {
      const { data } = await createPublicClient().from('teacher_cards').select('id,full_name,headline').ilike('full_name', `%${safe}%`).limit(3);
      tutors = (data || []).map((t) => ({ id: t.id, name: t.full_name, headline: t.headline || '' }));
    }
    return NextResponse.json({ subjects: subjectHits, cities: cityHits, tutors }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  } catch {
    return NextResponse.json({ subjects: [], cities: [], tutors: [] });
  }
}
