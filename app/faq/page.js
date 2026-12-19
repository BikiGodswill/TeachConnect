import Link from 'next/link';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import FaqBlock from '@/components/seo/FaqBlock';
import JsonLd from '@/components/seo/JsonLd';
import { FAQS } from '@/lib/faq';
import { breadcrumbLd } from '@/lib/seo';

export const metadata = {
  title: 'Frequently asked questions',
  description: 'Answers about finding a tutor, lesson prices, payments, refunds, verification and teaching on Hutors.',
  alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  return (
    <>
      <SiteHeader />
      <JsonLd data={breadcrumbLd([['Home', '/'], ['FAQ', '/faq']])} />
      <main className="bg-aurora px-5 py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold md:text-5xl">Frequently asked <span className="gradient-text">questions</span></h1>
          <p className="mt-3 text-ink-600">Everything about finding a tutor, paying safely and teaching on Hutors.</p>
        </div>
        <FaqBlock items={FAQS} title="Questions and answers" />
        <div className="mt-12 text-center">
          <p className="text-ink-600">Still need help?</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/teachers" className="btn-teal">Find a teacher</Link>
            <Link href="/request-tutor" className="btn-ghost">Request a tutor</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
