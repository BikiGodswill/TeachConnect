import { HiPlus } from 'react-icons/hi2';
import JsonLd from '@/components/seo/JsonLd';
import { faqLd } from '@/lib/seo';

// Visible questions and answers plus matching FAQPage data (same text, so they always agree).
export default function FaqBlock({ items, title = 'Frequently asked questions' }) {
  if (!items?.length) return null;
  return (
    <section className="mx-auto mt-16 max-w-3xl">
      <JsonLd data={faqLd(items)} />
      <h2 className="text-2xl font-extrabold">{title}</h2>
      <div className="mt-5 space-y-3">
        {items.map(([q, a]) => (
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
