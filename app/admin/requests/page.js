import { getSessionUser } from '@/lib/supabase/auth-server';
import RpcButton from '@/components/forms/RpcButton';

export const metadata = { title: 'Tutor requests — Admin' };
export const dynamic = 'force-dynamic';

export default async function Requests() {
  const { db } = await getSessionUser();
  const { data, error } = await db.from('tutor_requests').select('*').order('created_at', { ascending: false }).limit(100);
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-3xl font-extrabold">Tutor requests</h1>
      {error && <div className="rounded-md bg-red-50 p-4 text-sm text-danger">Could not load requests. Run migration 017_tutor_requests.sql.</div>}
      {data?.length ? data.map((r) => (
        <article key={r.id} className="card space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><b>{r.name} — {r.subject}{r.level && ` (${r.level})`}</b><span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold">{r.status}</span></div>
          <p className="text-sm text-ink-600">Contact: <b>{r.contact}</b> · {r.mode}{r.city && ` · ${r.city}`} · {new Date(r.created_at).toLocaleDateString('en-GB')}</p>
          {r.details && <p className="text-sm">{r.details}</p>}
          <div className="flex gap-2">
            {r.status !== 'MATCHED' && <RpcButton rpc="set_tutor_request_status" args={{ p_id: r.id, p_status: 'MATCHED' }} label="Mark matched" kind="teal" success="Updated." />}
            {r.status !== 'CLOSED' && <RpcButton rpc="set_tutor_request_status" args={{ p_id: r.id, p_status: 'CLOSED' }} label="Close" kind="ghost" success="Updated." />}
          </div>
        </article>
      )) : !error && <div className="card p-8 text-center text-sm text-ink-600">No requests yet.</div>}
    </div>
  );
}
