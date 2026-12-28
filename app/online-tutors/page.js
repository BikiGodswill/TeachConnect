import { getSubjectsWithCounts } from '@/services/teachers';
import { loadTutors } from '@/services/locations';
import LocationLayout from '@/components/seo/LocationLayout';
import { serviceLd, priceRange, money } from '@/lib/seo';
import { placeFaq } from '@/lib/place-faq';
import { subjectPath, blogPath } from '@/lib/paths';
import { RESOURCES } from '@/lib/resources';

export const revalidate = 300;

export const metadata = {
  title: 'Online Tutors: Learn One-to-One From Anywhere',
  description: 'Learn with a verified online tutor in a live one-to-one classroom. Compare online tutors for maths, physics, chemistry, English, computer science and more, then book on Hutors.',
  alternates: { canonical: '/online-tutors' },
  openGraph: { title: 'Online Tutors | Hutors', type: 'website' },
};

export default async function OnlineTutors() {
  const [{ tutors, total }, subjects] = await Promise.all([loadTutors({ online: true, limit: 12 }), getSubjectsWithCounts()]);
  const range = priceRange(tutors);
  const shown = subjects.filter((s) => s.teacherCount > 0).slice(0, 16);
  return (
    <LocationLayout
      crumbs={[['Home', '/'], ['Find tutors', '/tutors'], ['Online tutors', '/online-tutors']]}
      h1="Online tutors," accent="one-to-one"
      intro={[
        'Online tutoring means a live lesson with one tutor, over video, from your own home. You choose the subject and level, agree a time, and meet in the Hutors classroom with no travel and no waiting.',
        `${total > 0 ? `${total} ${total === 1 ? 'tutor offers' : 'tutors offer'} online lessons on Hutors right now.${range ? ` Online rates start from ${money(range.min)} per hour.` : ''} ` : ''}Every profile shows the tutor’s subjects, price, reviews and whether they are verified.`,
      ]}
      showSearch
      groups={[{ title: 'Online tutors by subject', items: (shown.length ? shown : subjects.slice(0, 12)).map((s) => ({ label: `Online ${s.name} tutors`, href: subjectPath(s.slug) })) }]}
      tutors={tutors} total={total} seeAllHref="/teachers" seeAllLabel="Filter and compare all tutors"
      emptyText="Online tutors are joining every week"
      sections={[
        { title: 'How online lessons work on Hutors', body: [
          'Pick a tutor, choose a time that suits you, and send a booking request. When the tutor accepts, you pay in the app and the lesson is confirmed. At the lesson time you both open the built-in classroom.',
          'Payments are held safely and released to the tutor after the lesson, and you can report a problem within 24 hours.',
        ] },
        { title: 'Online or at home?', body: ['Online lessons save travel time and give you a wider choice of tutors. Home lessons suit younger learners or subjects where being in the room helps. Many Hutors tutors offer both, and each profile says which.'] },
      ]}
      faq={placeFaq({ subject: 'online', tutors, total }).slice(0, 1).concat([
        ['What do I need for an online lesson?', 'A phone, tablet or computer with a camera and microphone, a stable internet connection, and paper or a notebook. A laptop or tablet makes diagrams and graphs easier to follow.'],
        ['Is online tutoring as good as home tutoring?', 'It depends on the learner and the subject. Many students do well online because the lesson is one-to-one and focused. Book a first lesson and see whether it works for you.'],
        ['Can I book a tutor from another country?', 'Yes. Online lessons do not depend on where you and the tutor are. Check the tutor’s language, price and available times on their profile.'],
      ])}
      related={[
        { title: 'Guides', items: RESOURCES.filter((r) => /online/.test(r.slug)).map((r) => ({ label: r.title, href: blogPath(r.slug) })) },
        { title: 'Find tutors near you', items: [{ label: 'Tutors in Cameroon', href: '/tutors/cameroon' }, { label: 'All tutors', href: '/tutors' }] },
      ]}
      schema={[serviceLd({ name: 'Online tutoring', path: '/online-tutors', description: 'One-to-one online lessons with verified tutors.' })]}
    />
  );
}
