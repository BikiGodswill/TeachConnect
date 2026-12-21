// Helpers for search-engine pages. Everything here is computed from real data; nothing is invented.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
export const abs = (path = '') => `${SITE}${path}`;

export const slugify = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const titleCase = (s) => String(s || '').trim().toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
export const money = (n) => `${Number(n).toLocaleString('en-US')} FCFA`;

// Lowest and highest hourly price (FCFA) found on these teacher cards, or null.
export function priceRange(teachers) {
  const v = [];
  for (const t of teachers || []) {
    if (t.currency && t.currency !== 'XAF') continue;
    for (const k of ['hourly_rate', 'online_rate', 'physical_rate']) if (Number(t[k]) > 0) v.push(Number(t[k]));
  }
  return v.length ? { min: Math.min(...v), max: Math.max(...v) } : null;
}
export const countOnline = (teachers) => (teachers || []).filter((t) => t.offers_online).length;
export const countInPerson = (teachers) => (teachers || []).filter((t) => t.offers_physical).length;

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});
export const teacherListLd = (teachers) => ({
  '@context': 'https://schema.org', '@type': 'ItemList',
  itemListElement: (teachers || []).slice(0, 24).map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/teachers/${t.id}`), name: t.full_name })),
});
export const faqLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

// A tutoring service available in a place (or worldwide when `area` is omitted). Provider is Hutors; no ratings or reviews are claimed.
export const serviceLd = ({ name, path, area, areaType = 'Country', description }) => ({
  '@context': 'https://schema.org', '@type': 'Service', name, serviceType: 'Tutoring', url: abs(path),
  ...(description ? { description } : {}),
  provider: { '@type': 'EducationalOrganization', name: 'Hutors', url: SITE, logo: abs('/logo.png') },
  ...(area ? { areaServed: { '@type': areaType, name: area } } : { areaServed: 'Worldwide' }),
});
