import { createPublicClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/seo';
import { tutorsPath, subjectPath } from '@/lib/paths';
import { GUIDED_SLUGS } from '@/lib/subject-guides';
import { RESOURCES, UPDATED } from '@/lib/resources';
import { CURATED, PRIORITY_COUNTRY, INDEX_EMPTY_PRIORITY_CITIES, countrySlug, cityNameOf } from '@/lib/locations';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
export const revalidate = 3600;

// Only pages with real content are listed: a country, city, subject or subject+place page appears once at least one tutor is
// listed there, so the sitemap never grows into hundreds of empty pages. The priority country is always listed.
export default async function sitemap() {
  const now = new Date();
  const u = (path, priority, lastModified = now) => ({ url: `${SITE}${path}`, lastModified, priority });
  const pages = [
    ['', 1], ['/tutors', 0.9], ['/teachers', 0.9], ['/online-tutors', 0.9], ['/subjects', 0.5], ['/blog', 0.7], ['/become-a-tutor', 0.7], ['/teach-online', 0.6], ['/request-tutor', 0.7], ['/faq', 0.6],
    ['/courses', 0.6], ['/jobs', 0.5], ['/become-a-school', 0.5], ['/about', 0.4], ['/help', 0.4], ['/safety', 0.3], ['/contact', 0.3], ['/terms', 0.2], ['/privacy', 0.2],
  ].map(([p, pr]) => u(p, pr));
  const out = [...pages, ...RESOURCES.map((r) => u(`/blog/${r.slug}`, 0.6, new Date(UPDATED)))];

  const seen = new Set(out.map((x) => x.url));
  const add = (path, priority) => { const url = `${SITE}${path}`; if (!seen.has(url)) { seen.add(url); out.push(u(path, priority)); } };

  try {
    const db = createPublicClient();
    const [subs, cardsRes] = await Promise.all([
      db.from('subjects').select('name,slug').limit(500),
      (async () => {
        let r = await db.from('teacher_cards').select('id,city,subjects,country').limit(5000);
        if (r.error) r = await db.from('teacher_cards').select('id,city,subjects').limit(5000);
        return r;
      })(),
    ]);
    const slugOf = new Map((subs.data || []).filter((s) => s.slug).map((s) => [s.name, s.slug]));
    const cards = (cardsRes.data || []).map((t) => ({ ...t, country: t.country || 'Cameroon' }));

    const countries = new Set([PRIORITY_COUNTRY]);
    const cities = new Set();
    const subjectsWith = new Set(), subjectCountry = new Set(), subjectCity = new Set();
    for (const t of cards) {
      add(`/teachers/${t.id}`, 0.8);
      const c = countrySlug(t.country);
      countries.add(c);
      const city = slugify(cityNameOf(t.city));
      if (city) cities.add(`${c}/${city}`);
      for (const name of t.subjects || []) {
        const s = slugOf.get(name); if (!s) continue;
        subjectsWith.add(s); subjectCountry.add(`${s}/${c}`);
        if (city) subjectCity.add(`${s}/${c}/${city}`);
      }
    }
    if (INDEX_EMPTY_PRIORITY_CITIES) for (const city of Object.keys(CURATED[PRIORITY_COUNTRY]?.cities || {})) cities.add(`${PRIORITY_COUNTRY}/${city}`);

    countries.forEach((c) => add(tutorsPath(c), c === PRIORITY_COUNTRY ? 0.9 : 0.8));
    cities.forEach((c) => { const [co, ci] = c.split('/'); add(tutorsPath(co, ci), 0.8); });
    GUIDED_SLUGS.forEach((g) => { if (slugOf.size === 0 || [...slugOf.values()].includes(g)) subjectsWith.add(g); }); // guide pages are indexable without tutors
    subjectsWith.forEach((s) => add(subjectPath(s), 0.8));
    subjectCountry.forEach((s) => { const [sl, co] = s.split('/'); add(subjectPath(sl, co), 0.7); });
    subjectCity.forEach((s) => { const [sl, co, ci] = s.split('/'); add(subjectPath(sl, co, ci), 0.7); });
  } catch { /* the fixed pages are still listed if the database is unreachable */ }

  return out;
}
