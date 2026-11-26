import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import SubjectGrid from '@/components/home/SubjectGrid';
import Link from 'next/link';
import { getSubjectsWithCounts } from '@/services/teachers';

export const metadata = { title: 'Subjects — Teacher Connect' };
export const revalidate = 60;

export default async function Page() {
  const subjects = await getSubjectsWithCounts();
  return (
    <>
      <SiteHeader />
      <main className="bg-aurora">
        <div className="mx-auto max-w-7xl px-5 pt-12"><h1 className="text-4xl font-extrabold">Browse by <span className="gradient-text">subject</span></h1>
          <p className="mt-3 max-w-xl text-ink-600">Pick a subject to see the teachers who teach it.</p></div>
        <SubjectGrid subjects={subjects} hideTitle />
        <div className="pb-16 text-center"><p className="text-ink-600">Can’t find your subject?</p><Link href="/request-tutor" className="btn-teal mt-3">Request a tutor</Link></div>
      </main>
      <SiteFooter />
    </>
  );
}
