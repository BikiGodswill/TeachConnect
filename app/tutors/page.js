import { getSubjectsWithCounts, getTopTeachers } from '@/services/teachers';
import { getLocationIndex, countryExists } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd } from '@/lib/seo';
import { FAQS } from '@/lib/faq';
import { RESOURCES } from '@/lib/resources';

export const revalidate = 300;

export const metadata = {
  title: 'Online Tutors & Private Tutors: Find a Tutor Near You',
  description: 'Find online tutors and private tutors, or a home tutor near you. Compare verified tutors for maths, physics, chemistry, English, computer science and more, then book lessons on Hutors.',
  alternates: { canonical: '/tutors' },
  openGraph: { title: 'Find a Tutor Online & Near You | Hutors', type: 'website' },
};

export default async function TutorsHub() {
  const [subjects, idx, top] = await Promise.all([getSubjectsWithCounts(), getLocationIndex(), getTopTeachers(8)]);
  const countries = idx.countries.filter(countryExists);
  const withTutors = subjects.filter((s) => s.teacherCount > 0);
  const shown = (withTutors.length ? withTutors : subjects).slice(0, 16);
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors']]}
      h1="Find a tutor, online or near you"
      intro={[
        'Hutors is a tutoring platform where students and parents find and book trusted private tutors, online or in person. Tutors teach school subjects, exam preparation, languages and professional skills, and every profile shows prices, reviews and whether the tutor is verified.',
        'Cameroon is our home market, with tutors in Buea, Douala, Yaoundé and other cities, and we are growing to more countries.',
      ]}
      showSearch
      groups={[
        { title: 'Online tutors by subject', items: shown.map((s) => ({ label: `${s.name} tutors`, href: `/subjects/${s.slug}` })) },
        { title: 'Tutors by country', items: countries.map((c) => ({ label: `Tutors in ${c.name}`, href: `/tutors/${c.slug}` })) },
      ]}
      tutors={top} total={top.length} seeAllHref="/teachers" seeAllLabel="Filter and compare all tutors"
      emptyText="Tutors are joining every week"
      sections={[{ title: 'How Hutors works', body: [
        'Search by subject, level, place and price, open a tutor’s profile, and send a booking request. When the tutor accepts, you pay in the app and the lesson is confirmed. The money is held safely and released to the tutor after the lesson.',
        'Lessons can be online in the built-in classroom or in person. If you cannot find the right tutor, send a tutor request and we will help you find one.',
      ] }]}
      faq={FAQS.slice(0, 6)}
      related={[{ title: 'Learning resources', items: RESOURCES.filter((r) => r.scope === 'global').map((r) => ({ label: r.title, href: `/resources/${r.slug}` })) }]}
      schema={[serviceLd({ name: 'Online and in-person tutoring', path: '/tutors', description: 'Find and book verified private tutors online or in person.' })]}
    />
  );
}
