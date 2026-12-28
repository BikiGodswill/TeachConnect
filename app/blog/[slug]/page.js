import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteHeader from '@/components/layout/SiteHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import { RESOURCES, PUBLISHED, UPDATED, AUTHOR, getResource } from '@/lib/resources';
import { breadcrumbLd, abs } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => RESOURCES.map((r) => ({ slug: r.slug }));

export function generateMetadata({ params }) {
  const r = getResource(params.slug);
  if (!r) return { title: 'Guide', robots: { index: false } };
  return {
    title: r.title,
    description: r.description,
    alternates: { canonical: `/blog/${r.slug}` },
    openGraph: { title: `${r.title} | Hutors`, description: r.description, type: 'article', publishedTime: PUBLISHED, modifiedTime: UPDATED, authors: [AUTHOR], images: [{ url: `/blog/${r.slug}/cover`, width: 1200, height: 630, alt: r.title }] },
    twitter: { card: 'summary_large_image', images: [`/blog/${r.slug}/cover`] },
  };
}

export default function ResourcePage({ params }) {
  const r = getResource(params.slug);
  if (!r) notFound();
  const others = RESOURCES.filter((x) => x.slug !== r.slug && (x.scope === r.scope || x.scope === 'global')).slice(0, 4);
  const article = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: r.title, description: r.description,
    datePublished: PUBLISHED, dateModified: UPDATED, image: abs(`/blog/${r.slug}/cover`),
    mainEntityOfPage: abs(`/blog/${r.slug}`),
    author: { '@type': 'Organization', name: AUTHOR },
    publisher: { '@type': 'Organization', name: 'Hutors', logo: { '@type': 'ImageObject', url: abs('/logo.png') } },
  };
  return (
    <>
      <SiteHeader />
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Blog', '/blog'], [r.title, `/blog/${r.slug}`]]), article]} />
      <main className="bg-aurora px-5 py-12">
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-500">
            <Link href="/" className="hover:underline">Home</Link> / <Link href="/blog" className="hover:underline">Blog</Link>
          </nav>
          <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{r.title}</h1>
          <p className="mt-3 text-sm text-ink-500">By {AUTHOR} · Published <time dateTime={PUBLISHED}>{PUBLISHED}</time> · Updated <time dateTime={UPDATED}>{UPDATED}</time></p>
          <p className="mt-3 text-lg text-ink-600">{r.description}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/blog/${r.slug}/cover`} alt={r.title} width={1200} height={630} className="mt-6 aspect-[1200/630] w-full rounded-lg object-cover" />
          {r.sections.map(([h, paras]) => (
            <section key={h} className="mt-8">
              <h2 className="text-xl font-bold">{h}</h2>
              {paras.map((p, i) => <p key={i} className="mt-3 leading-relaxed text-ink-700">{p}</p>)}
            </section>
          ))}
          {r.links?.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-3">
              {r.links.map(([label, href], i) => <Link key={href} href={href} className={i === 0 ? 'btn-teal' : 'btn-ghost'}>{label}</Link>)}
            </div>
          )}
          {others.length > 0 && (
            <section className="mt-12">
              <h2 className="text-lg font-bold">More guides</h2>
              <ul className="mt-3 space-y-2">
                {others.map((x) => <li key={x.slug}><Link href={`/blog/${x.slug}`} className="text-brand-700 hover:underline">{x.title}</Link></li>)}
              </ul>
            </section>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
