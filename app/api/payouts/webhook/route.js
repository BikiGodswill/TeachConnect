import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { syncPayout } from '@/lib/payments/payout';

export const dynamic = 'force-dynamic';

// Fapshi DISBURSEMENT webhook: https://YOUR-SITE/api/payouts/webhook?s=<PAYMENT_WEBHOOK_SECRET>
// The body is not trusted: we only read the transaction id and ask Fapshi for the real status.
export async function POST(req) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
  if (secret) {
    const given = new URL(req.url).searchParams.get('s') || '';
    const a = Buffer.from(given), b = Buffer.from(secret);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
  }
  const j = await req.json().catch(() => ({}));
  const transId = j.transId || (Array.isArray(j) && j[0]?.transId);
  if (!transId) return NextResponse.json({ error: 'No transaction id' }, { status: 400 });
  const db = createAdminClient();
  const { data: w } = await db.from('withdrawals').select('id, teacher_id, amount, provider_reference').eq('provider_reference', String(transId)).maybeSingle();
  if (!w) return NextResponse.json({ ok: true, ignored: true });
  try {
    const r = await syncPayout(db, w);
    return NextResponse.json({ ok: true, state: r.state });
  } catch (e) {
    return NextResponse.json({ error: 'Could not verify the payout yet' }, { status: 502 }); // Fapshi retries
  }
}
