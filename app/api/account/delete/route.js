import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { createAdminClient } from '@/lib/supabase/admin';
import { track } from '@/lib/analytics';

export const dynamic = 'force-dynamic';

async function who() {
  const db = createAuthClient();
  const { data: { user } } = await db.auth.getUser();
  return { db, user };
}

// What stops this account from being deleted right now (shown before the user confirms).
export async function GET() {
  const { user } = await who();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const { data, error } = await createAdminClient().rpc('account_delete_blockers', { p_user: user.id });
  if (error) return NextResponse.json({ error: 'Could not check your account. Please try again.' }, { status: 500 });
  return NextResponse.json({ blockers: data || [] });
}

async function wipeFolder(admin, bucket, folder) {
  const { data } = await admin.storage.from(bucket).list(folder, { limit: 1000 });
  const paths = (data || []).filter((f) => f.name).map((f) => `${folder}/${f.name}`);
  if (paths.length) await admin.storage.from(bucket).remove(paths);
}

export async function POST(req) {
  const { db, user } = await who();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (String(b.confirm || '').trim().toUpperCase() !== 'DELETE') return NextResponse.json({ error: 'Type DELETE to confirm.' }, { status: 400 });

  const admin = createAdminClient();
  const { data: blockers, error: bErr } = await admin.rpc('account_delete_blockers', { p_user: user.id });
  if (bErr) return NextResponse.json({ error: 'Could not check your account. Please try again.' }, { status: 500 });
  if (blockers?.length) return NextResponse.json({ error: blockers[0], blockers }, { status: 409 });

  // 1. files (photos, documents, intro video), 2. personal data in the database, 3. close the login
  try { await Promise.all([wipeFolder(admin, 'avatars', user.id), wipeFolder(admin, 'verification-docs', user.id)]); } catch { /* files are removed again if the user retries */ }
  const { error } = await admin.rpc('anonymize_account', { p_user: user.id });
  if (error) return NextResponse.json({ error: error.message }, { status: 409 });

  // Frees the e-mail address (they may sign up again later), blocks the old login and password.
  const { error: aErr } = await admin.auth.admin.updateUserById(user.id, {
    email: `deleted-${user.id}@deleted.invalid`, phone: '', password: crypto.randomBytes(32).toString('hex'),
    ban_duration: '876000h', user_metadata: { deleted: true, full_name: 'Deleted user' }, app_metadata: {},
  });
  if (aErr) return NextResponse.json({ error: 'Your data was erased but we could not close the login. Please press delete again.' }, { status: 500 });
  await db.auth.signOut({ scope: 'global' }).catch(() => {});
  await track('account_deleted', user.id);
  return NextResponse.json({ ok: true });
}
