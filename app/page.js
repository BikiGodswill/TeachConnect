import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import Hero from "@/components/home/Hero";
import QuickSearch from "@/components/home/QuickSearch";
import SubjectGrid from "@/components/home/SubjectGrid";
import {
  TopTeachers,
  NearbyTeachers,
  HowItWorks,
  TwoSidedCta,
  Resources,
} from "@/components/home/Sections";
import {
  TrustStrip,
  Classroom,
  Testimonials,
  Faq,
  FinalCta,
} from "@/components/home/Flow";
import {
  getSubjectsWithCounts,
  getTopTeachers,
  getPlatformStats,
  getFeaturedReviews,
} from "@/services/teachers";

export const revalidate = 30;

export default async function HomePage() {
  const [subjects, teachers, stats, reviews] = await Promise.all([
    getSubjectsWithCounts(),
    getTopTeachers(8),
    getPlatformStats(),
    getFeaturedReviews(6),
  ]);
  return (
    <>
      <SiteHeader />
      <main>
        <Hero stats={stats} />
        <QuickSearch subjects={subjects} />
        {/* <TopTeachers teachers={teachers} /> */}
        <TrustStrip stats={stats} />
        <SubjectGrid subjects={subjects} />
        <HowItWorks />
        <Classroom />
        {/* <NearbyTeachers teachers={teachers} /> */}
        <Testimonials reviews={reviews} />
        <TwoSidedCta />
        <FinalCta />
        <Faq />
        <Resources />
      </main>
      <SiteFooter />
    </>
  );
}
