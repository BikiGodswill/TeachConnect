import { notFound } from 'next/navigation';
import { getSubjectsWithCounts } from '@/services/teachers';
import { getLocationIndex, loadTutors, loadSubject } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd, priceRange, money } from '@/lib/seo';
import { countrySlug, countryName } from '@/lib/locations';
import { aliasesFor } from '@/lib/search';
import { resourcesForSubject } from '@/lib/resources';
import { placeFaq } from '@/lib/place-faq';
import { guideFor } from '@/lib/subject-guides';

export const revalidate = 300;

async function load(slug) {
  const subject = await loadSubject(slug);
  if (!subject) return {};
  const { tutors, total } = await loadTutors({ subjectName: subject.name, limit: 24 });
  return { subject, tutors, total };
}

export async function generateMetadata({ params }) {
  const { subject, total } = await load(params.slug).catch(() => ({}));
  if (!subject) return { title: 'Subject', robots: { index: false } };
  const alt = aliasesFor(subject.name);
  const also = alt.length ? ` (${alt.join(', ')})` : '';
  return {
    title: `Online ${subject.name} Tutors`,
    description: `Find ${total > 0 ? `${total} ` : ''}qualified ${subject.name}${also} tutors for every level, online or in person. Compare profiles, prices and reviews, then book a lesson on Hutors.`,
    keywords: [`${subject.name} tutor`, `online ${subject.name} tutor`, `${subject.name} teacher`, `private ${subject.name} tutor`, `${subject.name} lessons`, ...alt.flatMap((a) => [`${a} tutor`, `online ${a} tutor`])],
    alternates: { canonical: `/subjects/${subject.slug}` },
    openGraph: { title: `Online ${subject.name} Tutors | Hutors`, type: 'website' },
    // With no tutors there is nothing useful to show in search results: kept out until the first tutor lists this subject.
    // A subject with our own study guide helps on its own, so it can be indexed before the first tutor joins; others wait for a tutor.
    robots: total > 0 || guideFor(subject.slug) ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function SubjectPage({ params }) {
  const { subject, tutors, total } = await load(params.slug).catch(() => ({}));
  if (!subject) notFound();
  const [idx, all] = await Promise.all([getLocationIndex(), getSubjectsWithCounts()]);
  const present = new Set(tutors.map((t) => countrySlug(t.country)));
  const countries = idx.countries.filter((c) => present.has(c.slug));
  const alt = aliasesFor(subject.name);
  const range = priceRange(tutors);
  const guide = guideFor(subject.slug);
  const intro = total === 0 ? [`Hutors supports ${subject.name} lessons for ${guide ? 'school, college and university learners' : 'every level'}, online and in person. No ${subject.name} tutor is listed yet; send a tutor request and we will look for one and contact you.`] : [`${total} ${total === 1 ? 'tutor teaches' : 'tutors teach'} ${subject.name}${alt.length ? ` (also searched as ${alt.join(', ')})` : ''} on Hutors, online and in person.${range ? ` Lessons start from ${money(range.min)} per hour.` : ''} Compare reviews and prices, then book a lesson.`];
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Subjects', '/subjects'], [subject.name, `/subjects/${subject.slug}`]]}
      h1={`Online ${subject.name}`} accent="tutors"
      intro={intro}
      groups={[{ title: `${subject.name} tutors by country`, items: countries.map((c) => ({ label: `${subject.name} tutors in ${countryName(c.slug, c.name)}`, href: `/subjects/${subject.slug}/${c.slug}` })) }]}
      sections={guide ? [{ title: `What ${subject.name} lessons cover`, body: [guide.covers] }, ...guide.sections.map(([title, body]) => ({ title, body }))] : []}
      tutors={tutors} total={total} seeAllHref={`/teachers?subject=${encodeURIComponent(subject.name)}`}
      emptyText={`No ${subject.name} tutors yet`}
      faq={placeFaq({ subject: subject.name, tutors, total })}
      related={[
        { title: 'Other subjects', items: all.filter((s) => s.slug !== subject.slug).slice(0, 10).map((s) => ({ label: `${s.name} tutors`, href: `/subjects/${s.slug}` })) },
        { title: `Learn more about ${subject.name}`, items: resourcesForSubject(subject.name).map((r) => ({ label: r.title, href: `/resources/${r.slug}` })) },
      ]}
      schema={[serviceLd({ name: `Online ${subject.name} tutoring`, path: `/subjects/${subject.slug}`, description: `Find and book ${subject.name} tutors online or in person.` })]}
    />
  );
}
