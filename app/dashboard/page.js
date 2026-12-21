import { redirect } from 'next/navigation';
import { getSessionUser, homeForRole } from '@/lib/supabase/auth-server';

export default async function DashboardRedirect() {
  const { db, user, profile } = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard');
  // A teacher with an unfinished profile goes straight to it: students cannot find or book them until it is done.
  if (profile?.role === 'TEACHER') {
    const { data: gaps } = await db.rpc('my_teacher_gaps');
    if (Array.isArray(gaps) && gaps.length > 0) redirect('/teacher/profile?incomplete=1');
  }
  redirect(homeForRole(profile?.role));
}
