import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/admin-guard';
import { createAdminClient } from '@/lib/supabase/admin';
import { startPayout, syncPayout } from '@/lib/payments/payout';

export async function POST(req) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/i.test(b.id || '')) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const db = createAdminClient();

  // Retry the automatic payout / re-check it with Fapshi
  if (b.action === 'send') {
    const r = await startPayout(db, b.id);
    if (r.state === 'PROCESSING') return NextResponse.json({ ok: true, state: r.state });
    return NextResponse.json({ error: r.message || 'Could not send the payout.' }, { status: 400 });
  }
  if (b.action === 'check') {
    const { data: w } = await db.from('withdrawals').select('id, teacher_id, amount, provider_reference').eq('id', b.id).maybeSingle();
    if (!w?.provider_reference) return NextResponse.json({ error: 'This payout has no Fapshi reference yet.' }, { status: 400 });
    try { const r = await syncPayout(db, w); return NextResponse.json({ ok: true, state: r.state }); }
    catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
  }

  if (typeof b.paid !== 'boolean') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { error } = await db.rpc('process_withdrawal', {
    p_id: b.id, p_admin: admin.id, p_paid: b.paid, p_ref: String(b.reference || '').slice(0, 120),
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
