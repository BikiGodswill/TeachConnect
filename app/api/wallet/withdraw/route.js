import { NextResponse } from 'next/server';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { createAdminClient } from '@/lib/supabase/admin';
import { startPayout } from '@/lib/payments/payout';
import { friendlyError } from '@/lib/errors';

export async function POST(req) {
  const db = createAuthClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const amount = Number(b.amount);
  if (!Number.isInteger(amount) || amount <= 0) return NextResponse.json({ error: 'Enter a valid amount.' }, { status: 400 });
  if (!['MOBILE_MONEY', 'BANK'].includes(b.destinationType)) return NextResponse.json({ error: 'Choose a destination.' }, { status: 400 });
  const ref = String(b.destinationRef || '').trim();
  if (ref.length < 6 || ref.length > 40) return NextResponse.json({ error: 'Enter a valid number or account.' }, { status: 400 });
  const network = b.destinationType === 'MOBILE_MONEY' ? String(b.network || '') : null;

  const { data: id, error } = await db.rpc('request_withdrawal', { p_amount: amount, p_type: b.destinationType, p_ref: ref, p_network: network });
  if (error) return NextResponse.json({ error: friendlyError(error, 'Withdrawal failed.') }, { status: 400 });

  // Mobile money is paid automatically through Fapshi. Anything that cannot be automatic stays queued for an admin.
  let state = 'QUEUED';
  if (b.destinationType === 'MOBILE_MONEY') {
    try { state = (await startPayout(createAdminClient(), id)).state; } catch { state = 'QUEUED'; }
  }
  return NextResponse.json({ id, state }, { status: 201 });
}
