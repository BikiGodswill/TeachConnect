import { Suspense } from 'react';
import SiteHeader from '@/components/layout/SiteHeader';
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm';

export const metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[70vh] place-items-center bg-aurora px-5 py-14">
        <Suspense><ForgotPasswordForm /></Suspense>
      </main>
    </>
  );
}
