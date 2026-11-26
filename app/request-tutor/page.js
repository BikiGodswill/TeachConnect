import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import RequestForm from '@/components/request/RequestForm';
import { getSubjectsWithCounts } from '@/services/teachers';

export const metadata = { title: 'Request a tutor — Teacher Connect' };
export const revalidate = 60;

export default async function Page() {
  const subjects = await getSubjectsWithCounts();
  return (
    <>
      <SiteHeader />
      <main className="bg-aurora px-5 py-14">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-4xl font-extrabold">Can’t find the right <span className="gradient-text">teacher?</span></h1>
          <p className="mb-8 mt-3 text-ink-600">Tell us what you need. We will match you with a suitable teacher and get back to you.</p>
          <RequestForm subjects={subjects} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
