import { NextResponse } from 'next/server';
import { createAuthClient } from '@/lib/supabase/auth-server';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

// Opens the PDF of a verification question (kind=question) or of its answer (kind=answer).
// Only the teacher it belongs to, or an admin, gets a link (row-level security decides who can see the question row);
// the link itself is private and expires after 5 minutes.
export async function GET(req) {
  const u = new URL(req.url);
  const id = u.searchParams.get('q') || '';
  const kind = u.searchParams.get('kind') === 'answer' ? 'answer' : 'question';
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Invalid link.' }, { status: 400 });
  const db = createAuthClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', req.url));
  const { data: q } = await db.from('verification_questions').select('question_file, answer_file').eq('id', id).maybeSingle();
  const path = kind === 'answer' ? q?.answer_file : q?.question_file;
  if (!path) return NextResponse.json({ error: 'File not found.' }, { status: 404 });
  const { data, error } = await createAdminClient().storage.from('verification-docs').createSignedUrl(path, 300);
  if (error || !data?.signedUrl) return NextResponse.json({ error: 'Could not open the file.' }, { status: 502 });
  return NextResponse.redirect(data.signedUrl);
}
