import { getSessionUser } from '@/lib/supabase/auth-server';
import { getSubjectsWithCounts } from '@/services/teachers';
import { getLocationIndex } from '@/services/locations';
import { buildKeywordMap } from '@/lib/keyword-map';

export const metadata = { title: 'SEO keyword map — Admin' };
export const dynamic = 'force-dynamic';

const TONE = { live: 'bg-teal-100', 'live-when-tutors': 'bg-brandyellow-100', planned: 'bg-sky-100', none: 'bg-ink-100' };

export default async function SeoMap() {
  const { profile } = await getSessionUser();
  if (profile?.role !== 'ADMIN') return null;
  const [subjects, idx] = await Promise.all([getSubjectsWithCounts(), getLocationIndex()]);
  const rows = buildKeywordMap({ subjects, countries: idx.countries });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">SEO keyword map</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-600">One page owns each topic, so pages do not compete. “Live when tutors” pages exist but stay out of Google (and the sitemap) until a tutor is listed there. Edit the map in <code>lib/keyword-map.js</code>. Compare it with Search Console → Performance → Queries every week.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="card w-full text-left text-sm">
          <thead><tr className="border-b border-ink-200 text-xs text-ink-600"><th className="p-3">Primary keyword</th><th className="p-3">Also covers</th><th className="p-3">Intent</th><th className="p-3">Page</th><th className="p-3">Priority</th><th className="p-3">Indexing</th></tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={i} className="border-b border-ink-100 align-top last:border-0">
              <td className="p-3 font-bold">{r.primary}</td>
              <td className="max-w-xs p-3 text-xs text-ink-600">{r.secondary.slice(0, 8).join(', ')}{r.secondary.length > 8 ? ` +${r.secondary.length - 8}` : ''}{r.note && <p className="mt-1 italic">{r.note}</p>}</td>
              <td className="p-3 text-xs">{r.intent}</td>
              <td className="p-3 text-xs"><span className="font-mono">{r.url}</span><p className="text-ink-400">{r.type}{r.location ? ` · ${r.location}` : ''}</p></td>
              <td className="p-3 text-xs">{r.priority}</td>
              <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${TONE[r.status] || ''}`}>{r.status}</span></td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
