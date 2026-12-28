import Link from 'next/link';
import { HiBanknotes, HiCheckBadge, HiCalendarDays, HiLockClosed } from 'react-icons/hi2';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbLd, faqLd } from '@/lib/seo';

export const metadata = {
  title: 'Become a Tutor: Teach Online or at Home',
  description: 'Join Hutors as a tutor, set your own subjects, prices and hours, get verified, and find students who need your help. Free to join.',
  alternates: { canonical: '/become-a-tutor' },
  openGraph: { title: 'Become a Tutor | Hutors', type: 'website' },
};

const perks = [
  { Icon: HiBanknotes, title: 'Free to join', text: 'No subscription. We only earn a small fee when a lesson is paid through the app.' },
  { Icon: HiCalendarDays, title: 'You set the schedule', text: 'Choose your subjects, prices, areas and the hours you are available.' },
  { Icon: HiCheckBadge, title: 'Get verified', text: 'Upload your ID and qualifications to earn a Verified badge students trust.' },
  { Icon: HiLockClosed, title: 'Protected payments', text: 'In-app payments go to your wallet. Choose how long to hold them before withdrawing.' },
];
const steps = ['Create your free tutor account', 'Complete your profile: a short bio, your price and the subjects you teach', 'Submit your documents for verification', 'Accept requests and start teaching online or at home'];
const FAQ = [
  ['Who can become a tutor on Hutors?', 'Anyone who can teach a subject well, such as teachers, university graduates and students with strong results in a subject. You describe your experience and qualifications, and you can submit documents to earn the Verified badge.'],
  ['How much does it cost to join?', 'Joining is free. Hutors earns a small fee when a lesson is paid through the app.'],
  ['Can I teach online and at home?', 'Yes. You choose whether to teach online, in person, or both, and you set your own prices.'],
  ['When can students find and book me?', 'Once your profile has a short bio, your price and at least one subject. Until then your profile is not listed.'],
  ['How do I get paid?', 'Lesson payments made in the app go to your Hutors wallet. You can withdraw to mobile money once the payment has been released.'],
];

export default function BecomeTutor() {
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Become a tutor', '/become-a-tutor']]), faqLd(FAQ)]} />
      <main>
        <section className="bg-gradient-to-br from-lavender-50 via-white to-sky-50">
          <div className="mx-auto max-w-4xl px-5 py-20 text-center">
            <h1 className="text-5xl font-extrabold md:text-6xl"><span className="relative inline-block squiggle">Become a Tutor</span></h1>
            <p className="mx-auto mt-8 max-w-xl text-lg text-ink-600">Teach what you know, online or at home. Join Hutors and connect with students and parents who are looking for a tutor like you.</p>
            <Link href="/signup?role=teacher" className="btn-teal mt-8 px-10">Create tutor account</Link>
            <p className="mt-4 text-sm text-ink-600">Want to know more first? Read <Link href="/teach-online" className="underline">how teaching online works</Link>.</p>
          </div>
        </section>
        <section className="section">
          <h2 className="sr-only">Why teach on Hutors</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {perks.map(({ Icon, title, text }) => (
              <div key={title} className="card p-7">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-teal-100 text-teal-600"><Icon size={24} /></span>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-ink-600">{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="bg-sky-50">
          <div className="section">
            <h2 className="section-title squiggle">How it works for tutors</h2>
            <ol className="mt-12 grid gap-4 md:grid-cols-2">
              {steps.map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-lg bg-white p-5 shadow-card">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brandyellow-500 font-extrabold">{i + 1}</span>
                  <span className="font-semibold">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="px-5 py-14"><FaqBlock items={FAQ} title="Questions from new tutors" /></section>
      </main>
      <SiteFooter />
    </>
  );
}
