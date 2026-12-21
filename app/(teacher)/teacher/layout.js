import DashboardShell from '@/components/dashboard/DashboardShell';
import ProfileMissing from '@/components/dashboard/ProfileMissing';
import { requireRole } from '@/lib/require-role';
import { NAV } from '@/lib/nav';

export const metadata = { robots: { index: false, follow: false } }; // private area: never shown in search results

export default async function Layout({ children }) {
  const { profile, missingProfile } = await requireRole('TEACHER');
  if (missingProfile) return <ProfileMissing />;
  return <DashboardShell items={NAV.TEACHER} user={profile} profileHref="/teacher/profile">{children}</DashboardShell>;
}
