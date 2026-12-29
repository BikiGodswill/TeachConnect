import Link from 'next/link';
import { getSessionUser } from '@/lib/supabase/auth-server';
import { fmtDateTime } from '@/lib/format';
import TeacherEmailPanel from '@/components/admin/TeacherEmailPanel';

export const metadata = { title: 'Teachers — Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminTeachers({ searchParams }) {
  const { db } = await getSessionUser();
  const { data, error } = await db.rpc('admin_list_teachers');
  const all = data || [];
  const filter = searchParams?.filter;
  const q = String(searchParams?.q || '').trim().toLowerCase();
  const rows = all
    .filter((t) => (filter === 'incomplete' ? !t.ready : filter === 'ready' ? t.ready : true))
    .filter((t) => !q || `${t.full_name} ${t.email} ${t.phone || ''}`.toLowerCase().includes(q));
  const incomplete = all.filter((t) => !t.ready).length;
  const tab = (key, label) => (
    <Link href={key ? `/admin/teachers?filter=${key}` : '/admin/teachers'} className={`rounded-full px-3 py-1 text-xs font-bold ${filter === key || (!filter && !key) ? 'bg-teal-500 text-white' : 'bg-white shadow-sm'}`}>{label}</Link>
  );
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Teachers</h1>
        <p className="mt-1 text-sm text-ink-600">Everyone who signed up as a teacher. “Unfinished” teachers are not listed in search and cannot be booked until they add a bio, a price and a subject.</p>
      </div>
      {error && <p className="rounded-md bg-peach-100 p-3 text-sm font-semibold text-danger">Could not load teachers. Run migration 032 (run_032.sql) in Supabase.</p>}
      <div className="flex flex-wrap items-center gap-2">
        {tab('', `All ${all.length}`)}{tab('incomplete', `Unfinished ${incomplete}`)}{tab('ready', `Ready ${all.length - incomplete}`)}
        <form className="ml-auto" action="/admin/teachers">
          {filter && <input type="hidden" name="filter" value={filter} />}
          <input name="q" defaultValue={searchParams?.q || ''} placeholder="Search name, e-mail, phone" className="input h-9 w-64 text-sm" />
        </form>
      </div>
      <TeacherEmailPanel recipients={all.filter((t) => !t.ready && t.is_active && t.email).map((t) => ({ id: t.id, name: t.full_name, email: t.email }))} />
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="card w-full text-left text-sm">
            <thead><tr className="border-b border-ink-200 text-xs text-ink-600"><th className="p-3">Teacher</th><th className="p-3">Signed up</th><th className="p-3">Profile</th><th className="p-3">Verification</th><th className="p-3">Last seen</th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t.id} className="border-b border-ink-100 align-top last:border-0">
                <td className="p-3"><p className="font-bold">{t.full_name}</p><p className="text-xs text-ink-600">{t.email}</p>{t.phone && <p className="text-xs text-ink-600">{t.phone}</p>}{t.city && <p className="text-xs text-ink-400">{t.city}</p>}</td>
                <td className="whitespace-nowrap p-3 text-xs">{fmtDateTime(t.created_at)}{!t.email_confirmed && <p className="mt-1 font-bold text-danger">E-mail not confirmed</p>}</td>
                <td className="p-3">
                  {t.ready ? <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs font-bold">Ready · {t.subjects_count} subject{t.subjects_count === 1 ? '' : 's'}</span>
                    : <><span className="rounded-full bg-brandyellow-100 px-2 py-0.5 text-xs font-bold">Unfinished</span><p className="mt-1 text-xs text-ink-600">Missing: {(t.missing || []).join(', ')}</p></>}
                  {!t.is_active && <p className="mt-1 text-xs font-bold text-danger">Account deactivated</p>}
                </td>
                <td className="p-3 text-xs">{(t.verification || 'NOT_SUBMITTED').replace('_', ' ')}</td>
                <td className="whitespace-nowrap p-3 text-xs">{t.last_sign_in_at ? fmtDateTime(t.last_sign_in_at) : 'Never'}</td>
              </tr>))}</tbody>
          </table>
        </div>
      ) : <div className="card p-10 text-center text-sm text-ink-600">No teachers match.</div>}
    </div>
  );
}
