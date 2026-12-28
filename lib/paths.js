// One place that builds public tutor URLs, so links and the sitemap always agree.
//   /tutors/<subject>                     online tutors for a subject
//   /tutors/<country>                     a country
//   /tutors/<country>/<city>              a city
//   /tutors/<country>/<subject>           a subject in a country
//   /tutors/<country>/<city>/<subject>    a subject in a city
export const tutorsPath = (country, city) => `/tutors${country ? `/${country}` : ''}${country && city ? `/${city}` : ''}`;
export const subjectPath = (subject, country, city) => (country ? `${tutorsPath(country, city)}/${subject}` : `/tutors/${subject}`);
export const blogPath = (slug) => (slug ? `/blog/${slug}` : '/blog');
