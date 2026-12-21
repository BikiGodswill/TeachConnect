import Link from 'next/link';

// Plain crawlable links from the home page into the global and Cameroon tutor pages.
const GLOBAL = [['Online Mathematics tutors', '/subjects/mathematics'], ['Online Physics tutors', '/subjects/physics'], ['Online Chemistry tutors', '/subjects/chemistry'], ['Online English tutors', '/subjects/english'], ['Online Computer Science tutors', '/subjects/computer-science'], ['All online tutors', '/tutors']];
const CAMEROON = [['Tutors in Cameroon', '/tutors/cameroon'], ['Home tutors in Buea', '/tutors/cameroon/buea'], ['Home tutors in Douala', '/tutors/cameroon/douala'], ['Home tutors in Yaoundé', '/tutors/cameroon/yaounde'], ['Home tutors in Kumba', '/tutors/cameroon/kumba'], ['Home tutors in Limbe', '/tutors/cameroon/limbe']];

function Group({ title, items }) {
  return (
    <div>
      <h3 className="text-lg font-bold">{title}</h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map(([label, href]) => <li key={href}><Link href={href} className="inline-block rounded-full bg-white px-4 py-2 text-sm font-medium text-ink-700 shadow-sm transition hover:text-teal-500">{label}</Link></li>)}
      </ul>
    </div>
  );
}

export default function ExploreTutors() {
  return (
    <section className="px-5 py-14">
      <div className="mx-auto max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">Find a tutor online or near you</h2>
        <p className="mt-2 max-w-2xl text-ink-600">Learn online with a tutor from anywhere, or book a home tutor in Cameroon. Read our <Link href="/resources" className="underline">tutoring guides</Link> if you are not sure where to start.</p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <Group title="Online tutors, any country" items={GLOBAL} />
          <Group title="Home and online tutors in Cameroon" items={CAMEROON} />
        </div>
      </div>
    </section>
  );
}
