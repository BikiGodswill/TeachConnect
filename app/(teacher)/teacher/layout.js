import DashboardShell from '@/components/dashboard/DashboardShell';
import ProfileMissing from '@/components/dashboard/ProfileMissing';
import { requireRole } from '@/lib/require-role';
import { NAV } from '@/lib/nav';
import Link from 'next/link';

export const metadata = { robots: { index: false, follow: false } }; // private area: never shown in search results

export default async function Layout({ children }) {
  const { db, profile, missingProfile } = await requireRole('TEACHER');
  if (missingProfile) return <ProfileMissing />;
  const { data: gaps } = await db.rpc('my_teacher_gaps');
  const missing = Array.isArray(gaps) ? gaps : [];
  const list = missing.length < 2 ? missing.join('') : `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}`;
  return (
    <DashboardShell items={NAV.TEACHER} user={profile} profileHref="/teacher/profile">
      {missing.length > 0 && (
        <div role="alert" className="mb-6 rounded-xl border border-brandyellow-300 bg-brandyellow-100 p-4 text-sm">
          <p className="font-bold">Complete your profile to start getting bookings</p>
          <p className="mt-1">Students cannot find or book you until you add {list}.</p>
          <Link href="/teacher/profile" className="btn-primary mt-3 h-9 px-4 text-xs">Complete my profile</Link>
        </div>
      )}
      {children}
    </DashboardShell>
  );
}
