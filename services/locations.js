import { createPublicClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/seo';
import { CURATED, PRIORITY_COUNTRY, countrySlug, countryName, cityNameOf } from '@/lib/locations';

// Works before and after migration 031 (the `country` column): tutors without a country count as Cameroon.
async function rows(select) {
  const db = createPublicClient();
  let r = await db.from('teacher_cards').select(`${select},country`).limit(5000);
  if (r.error) r = await db.from('teacher_cards').select(select).limit(5000);
  return (r.data || []).map((t) => ({ ...t, country: t.country || 'Cameroon' }));
}

// { countries: [{ slug, name, count, curated, cities: [{ slug, name, count, variants, curated }] }] }, biggest first.
export async function getLocationIndex() {
  const map = new Map();
  const ensure = (slug, stored) => { if (!map.has(slug)) map.set(slug, { slug, name: countryName(slug, stored), count: 0, curated: !!CURATED[slug], cities: new Map() }); return map.get(slug); };
  for (const [slug, c] of Object.entries(CURATED)) {
    const e = ensure(slug);
    for (const [cs, ci] of Object.entries(c.cities)) e.cities.set(cs, { slug: cs, name: ci.name, count: 0, variants: new Set(), curated: true });
  }
  try {
    for (const t of await rows('id,city')) {
      const e = ensure(countrySlug(t.country), t.country);
      e.count += 1;
      const name = cityNameOf(t.city); const cs = slugify(name);
      if (!cs) continue;
      const c = e.cities.get(cs) || { slug: cs, name, count: 0, variants: new Set(), curated: false };
      c.count += 1; c.variants.add(t.city); e.cities.set(cs, c);
    }
  } catch { /* the curated Cameroon structure still works */ }
  const countries = [...map.values()].map((e) => ({ ...e, cities: [...e.cities.values()].map((c) => ({ ...c, variants: [...c.variants] })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)) }));
  return { countries: countries.sort((a, b) => (b.slug === PRIORITY_COUNTRY) - (a.slug === PRIORITY_COUNTRY) || b.count - a.count) };
}

// A country page exists for the priority country and for any country with at least one tutor.
export const countryExists = (c) => !!c && (c.slug === PRIORITY_COUNTRY || c.count > 0);

// Tutors for a place and/or subject. Returns up to `limit` cards and the real total.
export async function loadTutors({ country, variants, subjectName, online = false, limit = 48 }) {
  const db = createPublicClient();
  let q = db.from('teacher_cards').select('*');
  if (variants?.length) q = q.in('city', variants);
  if (subjectName) q = q.contains('subjects', [subjectName]);
  if (online) q = q.eq('offers_online', true);
  const { data } = await q.order('is_verified', { ascending: false }).order('rating_avg', { ascending: false }).limit(500);
  const all = (data || []).map((t) => ({ ...t, country: t.country || 'Cameroon' })).filter((t) => !country || countrySlug(t.country) === country);
  return { tutors: all.slice(0, limit), total: all.length };
}

// Subjects that have tutors in a place: [{ name, slug, count }]
export async function subjectsIn({ country, variants }) {
  const { tutors } = await loadTutors({ country, variants, limit: 500 });
  const db = createPublicClient();
  const { data: subs } = await db.from('subjects').select('name,slug');
  const slugOf = new Map((subs || []).map((s) => [s.name, s.slug]));
  const counts = new Map();
  for (const t of tutors) for (const n of t.subjects || []) counts.set(n, (counts.get(n) || 0) + 1);
  return [...counts.entries()].filter(([n]) => slugOf.has(n)).map(([name, count]) => ({ name, slug: slugOf.get(name), count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export async function loadSubject(slug) {
  const { data } = await createPublicClient().from('subjects').select('id,name,slug').eq('slug', slug).maybeSingle();
  return data || null;
}
