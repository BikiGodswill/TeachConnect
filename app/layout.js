import "./globals.css";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import AppProviders from "@/providers/AppProviders";
import SupportButton from "@/components/layout/SupportButton";

const heading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
});
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://hutors.com").replace(
  /\/$/,
  "",
);

export const metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Hutors — Find the Right Teacher. Learn Better.",
    template: "%s | Hutors",
  },
  description:
    "Find qualified, verified teachers and private tutors in Cameroon for online and in-person lessons. Compare profiles and reviews, book and pay securely on Hutors.",
  keywords: [
    "teachers",
    "tutors",
    "private tutor",
    "online tutoring",
    "home lessons",
    "find a teacher",
    "Cameroon",
    "Douala",
    "Yaoundé",
    "Hutors",
  ],
  applicationName: "Hutors",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Hutors",
    url: SITE,
    title: "Hutors — Find the Right Teacher. Learn Better.",
    description:
      "Find qualified, verified teachers and private tutors for online and in-person lessons.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hutors — Find the Right Teacher. Learn Better.",
    description:
      "Find qualified, verified teachers and private tutors for online and in-person lessons.",
  },
  robots: { index: true, follow: true },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
        <SupportButton />
      </body>
    </html>
  );
}
