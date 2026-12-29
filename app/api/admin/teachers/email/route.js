import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-guard';
import { getSessionUser } from '@/lib/supabase/auth-server';
import { sendEmail, emailConfigured } from '@/lib/email/send';
import { renderAdminMessage, siteUrl } from '@/lib/email/template';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const UUID = /^[0-9a-f-]{36}$/i;

// Admin -> teachers who have not finished their profile. Body: { subject, message, ids?: uuid[], test?: true }
// Recipients are always re-checked on the server: only active teachers whose profile is still unfinished.
export async function POST(req) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!emailConfigured()) return NextResponse.json({ error: 'E-mail is not configured on the server (see docs/EMAIL.md).' }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const subject = String(b.subject || '').trim().slice(0, 150);
  const message = String(b.message || '').trim().slice(0, 4000);
  if (subject.length < 3 || message.length < 10) return NextResponse.json({ error: 'Write a subject and a message first.' }, { status: 400 });
  const link = siteUrl() ? `${siteUrl()}/teacher/profile` : null;
  const make = (name) => renderAdminMessage({ name, subject, message, button: 'Complete my profile', link });

  const { db, user } = await getSessionUser();
  if (b.test) {   // send one copy to the admin to preview it
    try { await sendEmail({ to: user.email, templateKey: 'admin-teacher-message', distinctId: user.id, ...make('Test') }); }
    catch (e) { return NextResponse.json({ error: `Could not send: ${e.message}` }, { status: 502 }); }
    return NextResponse.json({ ok: true, sent: 1, test: true, to: user.email });
  }

  const { data, error } = await db.rpc('admin_list_teachers');
  if (error) return NextResponse.json({ error: 'Could not load teachers. Run migration 032.' }, { status: 500 });
  const wanted = Array.isArray(b.ids) ? new Set(b.ids.filter((x) => UUID.test(x))) : null;
  const to = (data || []).filter((t) => !t.ready && t.is_active && t.email && (!wanted || wanted.has(t.id))).slice(0, 200);
  if (!to.length) return NextResponse.json({ error: 'No unfinished teachers to send to.' }, { status: 400 });

  let sent = 0; const failed = [];
  for (let i = 0; i < to.length; i += 5) {
    await Promise.all(to.slice(i, i + 5).map(async (t) => {
      try { await sendEmail({ to: t.email, templateKey: 'admin-teacher-message', distinctId: t.id, ...make(t.full_name) }); sent++; }
      catch (e) { failed.push({ email: t.email, error: String(e.message || e).slice(0, 120) }); }
    }));
  }
  return NextResponse.json({ ok: true, sent, failed: failed.length, firstError: failed[0]?.error || null });
}
