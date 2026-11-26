import Stars from '@/components/ui/Stars';

const CATS = [['teaching_quality', 'Teaching quality'], ['communication', 'Communication'], ['punctuality', 'Punctuality'], ['professionalism', 'Professionalism']];

/** Big average, 5→1 distribution bars, category averages. Pure display; data comes from teacher_rating_summary(). */
export default function RatingSummary({ s }) {
  if (!s || !s.count) return null;
  const rows = [[5, s.five], [4, s.four], [3, s.three], [2, s.two], [1, s.one]];
  const cats = CATS.filter(([k]) => s[k] != null);
  return (
    <div className="grid gap-6 rounded-xl border border-white/60 bg-gradient-to-br from-white/80 to-sky-50/80 p-6 backdrop-blur md:grid-cols-[auto_1fr_1fr] md:items-center">
      <div className="text-center md:px-4">
        <p className="gradient-text font-heading text-6xl font-extrabold">{Number(s.avg).toFixed(1)}</p>
        <div className="mt-1 flex justify-center"><Stars value={s.avg} size={18} /></div>
        <p className="mt-1 text-xs text-ink-600">{s.count} review{s.count === 1 ? '' : 's'}</p>
      </div>
      <ul className="space-y-1.5">
        {rows.map(([n, c]) => (
          <li key={n} className="flex items-center gap-2 text-xs">
            <span className="w-3 font-bold">{n}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink-100"><span className="block h-full rounded-full bg-warm-gradient transition-all duration-700" style={{ width: `${(c / s.count) * 100}%` }} /></span>
            <span className="w-6 text-right text-ink-600">{c}</span>
          </li>
        ))}
      </ul>
      {cats.length > 0 && (
        <ul className="space-y-2">
          {cats.map(([k, label]) => (
            <li key={k} className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-ink-600">{label}</span>
              <span className="flex items-center gap-2"><Stars value={s[k]} size={11} /><b className="w-6 text-right">{Number(s[k]).toFixed(1)}</b></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
