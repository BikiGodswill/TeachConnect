import Link from 'next/link';
import { HiCheckBadge, HiLockClosed, HiDevicePhoneMobile, HiVideoCamera, HiPencilSquare, HiChatBubbleLeftRight, HiDocumentArrowUp, HiPlus } from 'react-icons/hi2';
import Reveal from '@/components/ui/Reveal';
import Stars from '@/components/ui/Stars';
import Avatar from '@/components/ui/Avatar';

/** Slim strip under the featured tutors. Only claims things the platform really does. */
export function TrustStrip({ stats }) {
  const items = [
    { Icon: HiCheckBadge, t: stats?.verified > 0 ? `${stats.verified} verified teacher${stats.verified === 1 ? '' : 's'}` : 'Verified teachers', s: 'ID and qualifications reviewed' },
    { Icon: HiDevicePhoneMobile, t: 'MTN MoMo · Orange Money', s: 'Pay securely in the app' },
    { Icon: HiLockClosed, t: 'Dispute protection', s: 'Money is held until the lesson is done' },
    { Icon: HiVideoCamera, t: 'Online classroom', s: 'Video, chat and files in one place' },
  ];
  return (
    <section className="px-5 py-6">
      <div className="glass mx-auto grid max-w-7xl gap-4 rounded-xl p-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, t, s }) => (
          <div key={t} className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-gradient text-white shadow-glow"><Icon size={22} /></span>
            <div><p className="text-sm font-bold">{t}</p><p className="text-xs text-ink-600">{s}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

const feats = [
  { Icon: HiVideoCamera, t: 'Video lessons', s: 'Join your teacher in the built-in classroom.' },
  { Icon: HiChatBubbleLeftRight, t: 'Live chat', s: 'Ask questions before, during and after class.' },
  { Icon: HiPencilSquare, t: 'Assignments & tests', s: 'Practice and get marked work back.' },
  { Icon: HiDocumentArrowUp, t: 'Shared files', s: 'Notes and homework in one place.' },
];
export function Classroom() {
  return (
    <section className="section">
      <div className="relative overflow-hidden rounded-xl bg-navy-gradient p-8 text-white shadow-float md:p-14">
        <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 animate-blob rounded-full bg-teal-500/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 left-1/3 h-72 w-72 animate-blob rounded-full bg-lavender-100/20 blur-3xl" />
        <Reveal className="relative max-w-xl">
          <p className="text-sm font-semibold text-brandyellow-400">Why Teacher Connect</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">One place for the whole lesson</h2>
          <p className="mt-3 text-white/70">Find a teacher, book, pay and learn without switching apps.</p>
        </Reveal>
        <div className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {feats.map(({ Icon, t, s }, i) => (
            <Reveal key={t} delay={i * 0.08}>
              <div className="glass-dark lift h-full rounded-lg p-5"><Icon size={28} className="text-brandyellow-400" /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-white/70">{s}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials({ reviews }) {
  if (!reviews?.length) return null; // nothing invented: shows only when real reviews exist
  return (
    <section className="section">
      <Reveal className="text-center"><h2 className="section-title squiggle">What students say</h2></Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((r, i) => (
          <Reveal key={r.id} delay={i * 0.06}>
            <figure className="card flex h-full flex-col p-6">
              <Stars value={r.rating} size={16} />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink-600">“{r.comment}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <Avatar url={r.reviewer_avatar_url} name={r.reviewer_first_name} size={40} />
                <div className="text-sm"><b>{r.reviewer_first_name}</b><p className="text-xs text-ink-400">on a lesson with <Link href={`/teachers/${r.teacher_id}`} className="font-semibold text-teal-600 hover:underline">{r.teacher_name}</Link></p></div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ['How does Teacher Connect work?', 'Search for a teacher by subject, place and price, view their profile and reviews, and send a booking request. When the teacher accepts, you pay and the lesson is confirmed.'],
  ['How much does a lesson cost?', 'Each teacher sets their own hourly rate, shown on their card and profile. Joining is free; you only pay for lessons you book.'],
  ['How do I pay?', 'Pay in the app with MTN Mobile Money, Orange Money or card. Your money is held safely and released to the teacher after the lesson, so you are protected if something goes wrong. Some teachers also allow paying them directly.'],
  ['What if there is a problem with a lesson?', 'You can report a problem within 24 hours after the lesson. The money stays frozen while our team reviews it, and you can be refunded.'],
  ['Can I learn online and in person?', 'Yes. Teachers choose whether they teach online, in person, or both. Online lessons happen in the built-in classroom.'],
  ['Can I cancel or reschedule?', 'You can cancel a booking from your bookings page before the lesson. Check the Refund Policy for the details.'],
  ['What does “Verified” mean?', 'A verified teacher has submitted identification and qualifications that our team has reviewed.'],
  ['I can’t find the right teacher.', 'Use “Request a tutor” and tell us what you need. We will match you with a suitable teacher and contact you.'],
  ['I’m a parent. Can I book for my child?', 'Yes. Create a parent account, add your children, and book and follow their lessons from your dashboard.'],
  ['I want to teach. How do I start?', 'Sign up as a teacher, complete your profile, submit your documents for verification and set your availability. It is free to join.'],
];
export function Faq() {
  return (
    <section id="faq" className="section scroll-mt-28">
      <Reveal className="text-center"><h2 className="section-title squiggle">Frequently asked questions</h2></Reveal>
      <div className="mx-auto mt-14 max-w-3xl space-y-3">
        {faqs.map(([q, a]) => (
          <details key={q} className="glass group rounded-lg px-6 py-4 transition open:shadow-float">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
              {q}<HiPlus className="shrink-0 transition duration-300 group-open:rotate-45" size={20} />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="section">
      <Reveal>
        <div className="relative overflow-hidden rounded-xl bg-sunset-gradient bg-[length:200%_200%] animate-gradient-x p-10 text-center text-white shadow-neon md:p-16">
          <h2 className="text-3xl font-extrabold md:text-5xl">Start learning today</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">Explore qualified teachers near you or online, and book your first lesson in minutes.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/signup" className="btn bg-white px-8 text-navy-900 shadow-float hover:-translate-y-1">Get started</Link>
            <Link href="/request-tutor" className="btn border border-white/60 bg-white/10 px-8 text-white backdrop-blur hover:bg-white/20">Request a tutor</Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
