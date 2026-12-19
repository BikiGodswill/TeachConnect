import { createPublicClient } from '@/lib/supabase/server';
import { slugify, titleCase } from '@/lib/seo';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const pages = [
    ['', 1], ['/teachers', 0.9], ['/subjects', 0.8], ['/become-a-teacher', 0.7], ['/request-tutor', 0.7], ['/faq', 0.6], ['/courses', 0.6], ['/jobs', 0.5],
    ['/become-a-school', 0.5], ['/about', 0.4], ['/help', 0.4], ['/safety', 0.3], ['/contact', 0.3], ['/terms', 0.2], ['/privacy', 0.2],
  ].map(([path, priority]) => ({ url: `${SITE}${path}`, lastModified: now, priority }));

  const extra = [];
  try {
    const db = createPublicClient();
    const [subs, cards] = await Promise.all([
      db.from('subjects').select('name,slug').limit(500),
      db.from('teacher_cards').select('id,city,subjects').limit(5000),
    ]);
    const subjects = (subs.data || []).filter((x) => x.slug);
    const bySubjectName = new Map(subjects.map((s) => [s.name, s.slug]));
    const cities = new Set();
    const combos = new Set();
    for (const t of cards.data || []) {
      extra.push({ url: `${SITE}/teachers/${t.id}`, lastModified: now, priority: 0.8 });
      const city = slugify(titleCase(String(t.city || '').split(',')[0]));
      if (!city) continue;
      cities.add(city);
      for (const name of t.subjects || []) { const sl = bySubjectName.get(name); if (sl) combos.add(`${sl}/${city}`); }
    }
    subjects.forEach((s) => extra.push({ url: `${SITE}/subjects/${s.slug}`, lastModified: now, priority: 0.7 }));
    cities.forEach((c) => extra.push({ url: `${SITE}/teachers/in/${c}`, lastModified: now, priority: 0.8 }));
    combos.forEach((c) => extra.push({ url: `${SITE}/subjects/${c}`, lastModified: now, priority: 0.7 })); // only pairs that have at least one tutor
  } catch { /* the sitemap still lists the fixed pages if the database is unreachable */ }

  return [...pages, ...extra];
}
