import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import ExploreTutors from '@/components/home/ExploreTutors';
import Hero from '@/components/home/Hero';
import QuickSearch from '@/components/home/QuickSearch';
import SubjectGrid from '@/components/home/SubjectGrid';
import { TopTeachers, NearbyTeachers, HowItWorks, TwoSidedCta } from '@/components/home/Sections';
import { TrustStrip, Classroom, Testimonials, Faq, FinalCta } from '@/components/home/Flow';
import { getSubjectsWithCounts, getTopTeachers, getPlatformStats, getFeaturedReviews } from '@/services/teachers';

export const revalidate = 30;

export const metadata = {
  title: { absolute: 'Hutors | Find Trusted Tutors Online & Near You' },
  description: 'Find qualified, verified tutors for online lessons worldwide and home lessons in Cameroon. Compare profiles, prices and reviews, then book and pay securely.',
  alternates: { canonical: '/' },
};

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');
const SAME_AS = [process.env.NEXT_PUBLIC_SOCIAL_X, process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK, process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM, process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE, process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN, process.env.NEXT_PUBLIC_SOCIAL_TIKTOK].filter((u) => /^https:\/\//.test(u || ''));
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Hutors', alternateName: 'Hutors Technology Ltd', url: SITE, logo: `${SITE}/logo.png`, ...(SAME_AS.length ? { sameAs: SAME_AS } : {}), description: 'Marketplace connecting students and parents with qualified, verified teachers and tutors.' },
    { '@type': 'EducationalOrganization', '@id': `${SITE}/#edu`, name: 'Hutors', url: SITE, logo: `${SITE}/logo.png`, parentOrganization: { '@id': `${SITE}/#org` }, description: 'Online tutoring marketplace with local home-tutor coverage in Cameroon.' },
    { '@type': 'Service', '@id': `${SITE}/#service`, name: 'Find a tutor online or near you', serviceType: 'Tutoring', provider: { '@id': `${SITE}/#org` }, areaServed: [{ '@type': 'Place', name: 'Worldwide (online)' }, { '@type': 'Country', name: 'Cameroon' }], url: `${SITE}/tutors` },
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
        <ExploreTutors />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
