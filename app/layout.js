import './globals.css';
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';
import AppProviders from '@/providers/AppProviders';
import SupportButton from '@/components/layout/SupportButton';

const heading = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-heading' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hutors.com').replace(/\/$/, '');

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Hutors | Find Trusted Tutors Online & Near You', template: '%s | Hutors' },
  description: 'Find qualified, verified tutors for online lessons worldwide and home lessons in Cameroon. Compare profiles, prices and reviews, then book and pay securely on Hutors.',
  keywords: ['online tutors', 'private tutors', 'find a tutor', 'home tutors', 'tutors in Cameroon', 'maths tutor', 'physics tutor', 'GCE tutor', 'Hutors'],
  applicationName: 'Hutors',
  openGraph: { type: 'website', siteName: 'Hutors', url: SITE, title: 'Hutors | Find Trusted Tutors Online & Near You', description: 'Find qualified, verified tutors for online lessons worldwide and home lessons in Cameroon.' },
  twitter: { card: 'summary_large_image', title: 'Hutors | Find Trusted Tutors Online & Near You', description: 'Find qualified, verified tutors for online lessons worldwide and home lessons in Cameroon.' },
  robots: { index: true, follow: true },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body><AppProviders>{children}</AppProviders>
        <SupportButton /></body>
    </html>
  );
}
