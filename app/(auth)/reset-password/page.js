import { redirect } from 'next/navigation';
import SiteHeader from '@/components/layout/SiteHeader';
import ResetPasswordForm from '@/components/auth/ResetPasswordForm';
import { createAuthClient } from '@/lib/supabase/auth-server';

export const metadata = { title: 'Choose a new password' };
export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage() {
  // The e-mailed link signs the person in (see /auth/callback); without that, the link was invalid or already used.
  const { data: { user } } = await createAuthClient().auth.getUser();
  if (!user) redirect('/forgot-password?error=expired');
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[70vh] place-items-center bg-aurora px-5 py-14">
        <ResetPasswordForm />
      </main>
    </>
  );
}
