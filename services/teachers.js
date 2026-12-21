import { createPublicClient } from '@/lib/supabase/server';
import { slugify, titleCase } from '@/lib/seo';

// Marketing sections fail soft (the page still renders); search reports errors so the UI can say so.
export async function getSubjectsWithCounts() {
  try {
    const db = createPublicClient();
    const { data: subjects } = await db.from('subjects').select('id,name,slug,icon').order('name');
    const { data: links } = await db.from('teacher_subjects').select('subject_id');
    const counts = {};
    (links || []).forEach((l) => { counts[l.subject_id] = (counts[l.subject_id] || 0) + 1; });
    return (subjects || []).map((s) => ({ ...s, teacherCount: counts[s.id] || 0 }));
  } catch { return []; }
}

export async function getCategories() {
  try {
    const { data } = await createPublicClient().from('subject_categories').select('id,name,slug,icon').order('sort');
    return data || [];
  } catch { return []; }
}

export async function getTopTeachers(limit = 8) {
  try {
    const db = createPublicClient();
    const { data } = await db.from('teacher_cards').select('*')
      .order('is_verified', { ascending: false }).order('rating_avg', { ascending: false }).limit(limit);
    return data || [];
  } catch { return []; }
}

export async function searchTeachers(f = {}) {
  const empty = { teachers: [], total: 0, page: 1, size: 12 };
  try {
    const db = createPublicClient();
    let q = db.from('teacher_cards').select('*', { count: 'exact' });
    const text = String(f.q || '').replace(/[%_,()\\]/g, ' ').trim().slice(0, 60);
    if (text) q = q.or(`full_name.ilike.%${text}%,headline.ilike.%${text}%`);
    const country = String(f.country || '').trim().slice(0, 60);
    if (country) q = q.ilike('country', country);
    if (f.level) q = q.contains('levels', [String(f.level).slice(0, 20)]);
    if (f.subject) q = q.contains('subjects', [String(f.subject).slice(0, 80)]);
    if (f.city) q = q.ilike('city', `%${String(f.city).replace(/[%_,()]/g, '').slice(0, 60)}%`);
    if (f.mode === 'ONLINE') q = q.eq('offers_online', true);
    if (f.mode === 'PHYSICAL') q = q.eq('offers_physical', true);
    if (f.language) q = q.contains('languages', [String(f.language).trim().slice(0, 40)]);
    if (f.verified === '1') q = q.eq('is_verified', true);
    if (Number(f.minRating) > 0) q = q.gte('rating_avg', Number(f.minRating));
    if (Number(f.maxPrice) > 0) q = q.lte('hourly_rate', Number(f.maxPrice));
    const sorts = {
      rating: ['rating_avg', false], price_asc: ['hourly_rate', true],
      price_desc: ['hourly_rate', false], experience: ['years_experience', false],
    };
    const [col, asc] = sorts[f.sort] || sorts.rating;
    const page = Math.max(1, Math.min(500, Number(f.page) || 1));
    const size = 12;
    let { data, count, error } = await q.order(col, { ascending: asc, nullsFirst: false }).range((page - 1) * size, page * size - 1);
    if (error && country) return searchTeachers({ ...f, country: '' }); // the country column only exists after migration 031: search without it
    if (error) return { ...empty, page, error: true };
    return { teachers: data || [], total: count || 0, page, size };
  } catch { return { ...empty, error: true }; }
}

export async function getPlatformStats() {
  try {
    const db = createPublicClient();
    const [{ count: teachers }, { count: verified }] = await Promise.all([
      db.from('teacher_cards').select('*', { count: 'exact', head: true }),
      db.from('teacher_cards').select('*', { count: 'exact', head: true }).eq('is_verified', true),
    ]);
    return { teachers: teachers || 0, verified: verified || 0 };
  } catch { return { teachers: 0, verified: 0 }; }
}

// Real student reviews only (4-5 stars with a written comment). Returns [] when there are none.
export async function getFeaturedReviews(limit = 6) {
  try {
    const db = createPublicClient();
    const { data: reviews } = await db.from('review_cards').select('id,teacher_id,rating,comment,reviewer_first_name,reviewer_avatar_url,created_at')
      .gte('rating', 4).not('comment', 'is', null).order('created_at', { ascending: false }).limit(limit * 2);
    const list = (reviews || []).filter((r) => r.comment && r.comment.trim().length >= 15).slice(0, limit);
    if (!list.length) return [];
    const { data: t } = await db.from('teacher_cards').select('id,full_name').in('id', [...new Set(list.map((r) => r.teacher_id))]);
    const names = Object.fromEntries((t || []).map((x) => [x.id, x.full_name]));
    return list.map((r) => ({ ...r, teacher_name: names[r.teacher_id] || 'a teacher' }));
  } catch { return []; }
}

// Cities that have at least one listed teacher: [{ slug, name, count, variants }]. Used for the city pages and the sitemap.
export async function getCities() {
  try {
    const db = createPublicClient();
    const { data } = await db.from('teacher_cards').select('city').not('city', 'is', null).limit(5000);
    const map = new Map();
    for (const r of data || []) {
      const name = titleCase(String(r.city || '').split(',')[0]);
      const slug = slugify(name);
      if (!slug) continue;
      const e = map.get(slug) || { slug, name, count: 0, variants: new Set() };
      e.count += 1; e.variants.add(r.city); map.set(slug, e);
    }
    return [...map.values()].map((e) => ({ slug: e.slug, name: e.name, count: e.count, variants: [...e.variants] })).sort((a, b) => b.count - a.count);
  } catch { return []; }
}
