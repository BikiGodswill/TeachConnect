import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbLd, faqLd, abs } from '@/lib/seo';

export const metadata = {
  title: 'Teach Online: How to Find Students as an Online Tutor',
  description: 'How online tutoring works for tutors on Hutors: build a profile students trust, get verified, set your hours and prices, teach in a live classroom and get paid.',
  alternates: { canonical: '/teach-online' },
  openGraph: { title: 'Teach Online | Hutors', type: 'website' },
};

const SECTIONS = [
  ['Start with a profile students can trust', ['Students choose a tutor by reading the profile. Add a clear photo, a headline that says what you teach and for whom, a short bio with your experience, and the levels you teach. Be specific: “Mathematics for GCE Ordinary Level students” is more useful than “I teach maths”.']],
  ['Get verified', ['Upload your ID and qualifications, and answer the short verification questions. Our team reviews them, and a Verified badge tells students and parents that your identity and qualifications have been checked.']],
  ['Set prices and hours you can keep', ['You choose your own rate for online and in-person lessons and the hours you are free. Start with times you can commit to; reliable tutors get better reviews, and reviews bring more students.']],
  ['Teach in the Hutors classroom', ['When a booking is confirmed, you and the student open the built-in online classroom at the lesson time. You need a phone, tablet or computer with a camera and microphone, a stable connection, and a quiet place. A shared whiteboard or a tablet for writing helps for maths, physics and chemistry.']],
  ['Get paid safely', ['When a student pays in the app, the money is held and released to your Hutors wallet after the lesson. You can then withdraw to mobile money.']],
];
const FAQ = [
  ['Do I need teaching experience to teach online?', 'Teaching experience helps, but it is not the only thing students look for. Strong results in a subject, patience and clear explanations matter. Describe your background honestly in your profile.'],
  ['Which subjects can I teach?', 'School subjects at every level, university courses, languages and practical skills such as programming. You choose the subjects when you complete your profile.'],
  ['How do students find me?', 'Once your profile has a bio, a price and a subject, you appear in search and on the subject and city pages that match what you teach.'],
];

export default function TeachOnline() {
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Become a tutor', '/become-a-tutor'], ['Teach online', '/teach-online']]), faqLd(FAQ), { '@context': 'https://schema.org', '@type': 'Article', headline: 'How to teach online on Hutors', mainEntityOfPage: abs('/teach-online'), author: { '@type': 'Organization', name: 'Hutors' }, publisher: { '@type': 'Organization', name: 'Hutors', logo: { '@type': 'ImageObject', url: abs('/logo.png') } } }]} />
      <main className="bg-aurora px-5 py-12">
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm font-semibold text-teal-600"><Link href="/" className="hover:underline">Home</Link> / <Link href="/become-a-tutor" className="hover:underline">Become a tutor</Link></nav>
          <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Teach online and find students</h1>
          <p className="mt-3 text-lg text-ink-600">A practical guide for tutors who want to teach online, or both online and at home, with Hutors.</p>
          {SECTIONS.map(([h, ps]) => (
            <section key={h} className="mt-8"><h2 className="text-2xl font-extrabold">{h}</h2>{ps.map((p, i) => <p key={i} className="mt-3 leading-relaxed text-ink-700">{p}</p>)}</section>
          ))}
          <div className="mt-10 flex flex-wrap gap-3"><Link href="/signup?role=teacher" className="btn-teal">Create tutor account</Link><Link href="/become-a-tutor" className="btn-ghost">More about joining</Link></div>
          <div className="mt-12"><FaqBlock items={FAQ} title="Common questions" /></div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
