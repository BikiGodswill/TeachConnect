const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');

// Public pages may be crawled; private areas (dashboards, admin, APIs, payments, classroom) may not.
export default function robots() {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/search', '/admin', '/student', '/parent', '/teacher/', '/school/', '/dashboard', '/classroom', '/lesson', '/payments', '/auth/', '/login', '/signup', '/forgot-password', '/reset-password'],
    }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
