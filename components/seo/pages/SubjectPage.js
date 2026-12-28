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
import { subjectPath, blogPath } from '@/lib/paths';

export const revalidate = 300;

async function load(slug) {
  const subject = await loadSubject(slug);
  if (!subject) return {};
  const { tutors, total } = await loadTutors({ subjectName: subject.name, limit: 24 });
  return { subject, tutors, total };
}

export async function meta(params) {
  const { subject, total } = await load(params.slug).catch(() => ({}));
  if (!subject) return { title: 'Tutors', robots: { index: false } };
  const alt = aliasesFor(subject.name);
  return {
    title: `${subject.name} Tutors Online & In Cameroon`,
    description: `Find ${total > 0 ? `${total} ` : ''}qualified ${subject.name} tutors${alt.length ? ` (${alt.join(', ')})` : ''} for school, exams and university, online or at home. Compare profiles, prices and reviews, then book on Hutors.`,
    alternates: { canonical: subjectPath(subject.slug) },
    openGraph: { title: `${subject.name} Tutors Online & In Cameroon | Hutors`, type: 'website' },
    // A subject with our own study guide helps on its own, so it can be indexed before the first tutor joins; others wait for a tutor.
    robots: total > 0 || guideFor(subject.slug) ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function Page(params) {
  const { subject, tutors, total } = await load(params.slug).catch(() => ({}));
  if (!subject) notFound();
  const [idx, all] = await Promise.all([getLocationIndex(), getSubjectsWithCounts()]);
  const present = new Set(tutors.map((t) => countrySlug(t.country)));
  const countries = idx.countries.filter((c) => present.has(c.slug));
  const alt = aliasesFor(subject.name);
  const range = priceRange(tutors);
  const guide = guideFor(subject.slug);
  const here = subjectPath(subject.slug);
  const intro = total === 0
    ? [`Hutors supports ${subject.name} lessons for school, college and university learners, online and in person. No ${subject.name} tutor is listed yet; send a tutor request and we will look for one and contact you.`]
    : [`${total} ${total === 1 ? 'tutor teaches' : 'tutors teach'} ${subject.name}${alt.length ? ` (also searched as ${alt.join(', ')})` : ''} on Hutors, online and in person.${range ? ` Lessons start from ${money(range.min)} per hour.` : ''} Compare reviews and prices, then book a lesson.`];
  const relatedSubjects = (guide?.related || []).map((s) => all.find((x) => x.slug === s)).filter(Boolean);
  const others = relatedSubjects.length ? relatedSubjects : all.filter((s) => s.slug !== subject.slug).slice(0, 8);
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], [subject.name, here]]}
      h1={`Find a ${subject.name}`} accent="Tutor"
      intro={intro}
      groups={[{ title: `${subject.name} tutors by country`, items: countries.map((c) => ({ label: `${subject.name} tutors in ${countryName(c.slug, c.name)}`, href: subjectPath(subject.slug, c.slug) })) }]}
      sections={guide ? [{ title: `What ${subject.name} lessons cover`, body: [guide.covers] }, ...guide.sections.map(([title, body]) => ({ title, body }))] : []}
      tutors={tutors} total={total} seeAllHref={`/teachers?subject=${encodeURIComponent(subject.name)}`}
      emptyText={`No ${subject.name} tutors yet`}
      faq={placeFaq({ subject: subject.name, tutors, total })}
      related={[
        { title: relatedSubjects.length ? 'Related subjects' : 'Other subjects', items: others.map((s) => ({ label: `${s.name} tutors`, href: subjectPath(s.slug) })) },
        { title: `Learn more about ${subject.name}`, items: resourcesForSubject(subject.name).map((r) => ({ label: r.title, href: blogPath(r.slug) })) },
        { title: 'Tutors near you', items: [{ label: 'Tutors in Cameroon', href: '/tutors/cameroon' }, { label: 'Online tutors', href: '/online-tutors' }] },
      ]}
      schema={[serviceLd({ name: `Online ${subject.name} tutoring`, path: here, description: `Find and book ${subject.name} tutors online or in person.` })]}
    />
  );
}
