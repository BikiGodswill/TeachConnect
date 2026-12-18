import { createPublicClient } from '@/lib/supabase/server';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
export const revalidate = 3600;

export default async function sitemap() {
  const now = new Date();
  const pages = [
    ['', 1], ['/teachers', 0.9], ['/subjects', 0.8], ['/become-a-teacher', 0.7], ['/courses', 0.6], ['/jobs', 0.5],
    ['/become-a-school', 0.5], ['/request-tutor', 0.7], ['/about', 0.4], ['/help', 0.4], ['/safety', 0.3], ['/contact', 0.3], ['/terms', 0.2], ['/privacy', 0.2],
  ].map(([path, priority]) => ({ url: `${SITE}${path}`, lastModified: now, priority }));

  let subjects = [];
  let teachers = [];
  try {
    const db = createPublicClient();
    const [s, t] = await Promise.all([
      db.from('subjects').select('slug').limit(500),
      db.from('teacher_cards').select('id').limit(5000),
    ]);
    subjects = (s.data || []).filter((x) => x.slug).map((x) => ({ url: `${SITE}/subjects/${x.slug}`, lastModified: now, priority: 0.7 }));
    teachers = (t.data || []).map((x) => ({ url: `${SITE}/teachers/${x.id}`, lastModified: now, priority: 0.8 }));
  } catch { /* the sitemap still lists the fixed pages if the database is unreachable */ }

  return [...pages, ...subjects, ...teachers];
}
