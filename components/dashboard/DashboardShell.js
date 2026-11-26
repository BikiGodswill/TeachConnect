'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { HiArrowRightOnRectangle, HiHome, HiMagnifyingGlass, HiBolt, HiCalendarDays, HiChatBubbleLeftRight, HiHeart, HiUser, HiInboxArrowDown, HiWallet, HiChartBar, HiGift, HiStar, HiUsers, HiShieldCheck, HiScale, HiBanknotes, HiShieldExclamation, HiSquares2X2, HiBookOpen, HiBriefcase, HiBuildingLibrary, HiCreditCard, HiAcademicCap, HiSparkles, HiClipboardDocumentList, HiPencilSquare } from 'react-icons/hi2';
import Logo from '@/components/ui/Logo';
import { createClient } from '@/lib/supabase/client';
import Avatar from '@/components/ui/Avatar';
import NotificationBell from '@/components/dashboard/NotificationBell';

const ICONS = { home: HiHome, search: HiMagnifyingGlass, bolt: HiBolt, calendar: HiCalendarDays, chat: HiChatBubbleLeftRight, heart: HiHeart, user: HiUser, inbox: HiInboxArrowDown, wallet: HiWallet, chart: HiChartBar, gift: HiGift, star: HiStar, users: HiUsers, shield: HiShieldCheck, scale: HiScale, bank: HiBanknotes, alert: HiShieldExclamation, book: HiBookOpen, briefcase: HiBriefcase, school: HiBuildingLibrary, card: HiCreditCard, academic: HiAcademicCap, sparkles: HiSparkles, tasks: HiClipboardDocumentList, test: HiPencilSquare };
const iconOf = (k) => ICONS[k] || HiSquares2X2;
// items: [{ href, label, icon: 'home' | ... (string key), mobile? }]
export default function DashboardShell({ items, user, profileHref, children }) {
  const path = usePathname();
  const router = useRouter();
  const active = (href) => (href === items[0].href ? path === href : path.startsWith(href));

  async function logout() {
    await createClient().auth.signOut();
    router.replace('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-sky-50/70 lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/60 bg-white/70 p-5 shadow-glass backdrop-blur-xl lg:flex">
        <Logo />
        <nav className="mt-10 flex-1 space-y-1">
          {items.map(({ href, label, icon }) => { const Icon = iconOf(icon); return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition ${active(href) ? 'bg-navy-gradient text-white shadow-float' : 'text-ink-600 hover:translate-x-1 hover:bg-white/80 hover:text-navy-900'}`}>
              <Icon size={20} /> {label}
            </Link>
          ); })}
        </nav>
        <button onClick={logout} className="flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold text-ink-600 hover:bg-sky-50">
          <HiArrowRightOnRectangle size={20} /> Log out
        </button>
      </aside>

      <div className="pb-24 lg:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/60 bg-white/60 px-5 py-4 backdrop-blur-xl">
          <div className="lg:hidden"><Logo /></div>
          <div className="hidden items-center gap-3 lg:flex">
            {profileHref ? <Link href={profileHref} aria-label="My profile"><Avatar url={user.avatar_url} name={user.full_name} size={36} /></Link> : <Avatar url={user.avatar_url} name={user.full_name} size={36} />}
            <p className="text-sm text-ink-600">Hello, <span className="font-bold text-navy-900">{user.full_name}</span></p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell userId={user.id} role={user.role} />
            {profileHref && (
              <Link href={profileHref} aria-label="My profile" className="lg:hidden"><Avatar url={user.avatar_url} name={user.full_name} size={40} /></Link>
            )}
            <button onClick={logout} aria-label="Log out" className="grid h-10 w-10 place-items-center rounded-full bg-sky-50 lg:hidden"><HiArrowRightOnRectangle size={20} /></button>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-5 md:p-8">{children}</main>
      </div>

      {/* mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-white/60 bg-white/75 px-1 py-2 backdrop-blur-xl lg:hidden">
        {items.filter((i) => i.mobile !== false).slice(0, 5).map(({ href, label, icon }) => { const Icon = iconOf(icon); return (
          <Link key={href} href={href} className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[11px] font-semibold ${active(href) ? 'text-teal-600' : 'text-ink-400'}`}>
            <Icon size={22} /> {label}
          </Link>
        ); })}
      </nav>
    </div>
  );
}
