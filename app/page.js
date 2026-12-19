import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import Hero from '@/components/home/Hero';
import QuickSearch from '@/components/home/QuickSearch';
import SubjectGrid from '@/components/home/SubjectGrid';
import { TopTeachers, NearbyTeachers, HowItWorks, TwoSidedCta } from '@/components/home/Sections';
import { TrustStrip, Classroom, Testimonials, Faq, FinalCta } from '@/components/home/Flow';
import { getSubjectsWithCounts, getTopTeachers, getPlatformStats, getFeaturedReviews } from '@/services/teachers';

export const revalidate = 30;

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Hutors', alternateName: 'Hutors Technology Ltd', url: SITE, logo: `${SITE}/logo.png`, description: 'Marketplace connecting students and parents with qualified, verified teachers and tutors.' },
    { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: 'Hutors', publisher: { '@id': `${SITE}/#org` } },
  ],
};

export default async function HomePage() {
  const [subjects, teachers, stats, reviews] = await Promise.all([getSubjectsWithCounts(), getTopTeachers(8), getPlatformStats(), getFeaturedReviews(6)]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <SiteHeader />
      <main>
        <Hero stats={stats} />
        <QuickSearch subjects={subjects} />
        <TopTeachers teachers={teachers} />
        <TrustStrip stats={stats} />
        <SubjectGrid subjects={subjects} />
        <HowItWorks />
        <Classroom />
        <NearbyTeachers teachers={teachers} />
        <Testimonials reviews={reviews} />
        <TwoSidedCta />
        <FinalCta />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
