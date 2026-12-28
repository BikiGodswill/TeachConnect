/** @type {import('next').NextConfig} */
module.exports = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co' }],
  },
  // Old addresses keep working: permanent redirects pass their search ranking to the new page.
  async redirects() {
    return [
      { source: '/become-a-teacher', destination: '/become-a-tutor', permanent: true },
      { source: '/resources', destination: '/blog', permanent: true },
      { source: '/resources/:slug', destination: '/blog/:slug', permanent: true },
    ];
  },
};
