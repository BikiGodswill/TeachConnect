import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/supabase/auth-server';
import { HiCheckCircle, HiExclamationTriangle, HiXCircle } from 'react-icons/hi2';

export const metadata = { title: 'Launch check — Admin' };
export const dynamic = 'force-dynamic';

const has = (k) => !!process.env[k];

export default async function Launch() {
  const { db, profile } = await getSessionUser();
  if (profile?.role !== 'ADMIN') redirect('/');
  const { data: st } = await db.rpc('launch_status');
  const key = process.env.FAPSHI_API_KEY || '';
  const live = has('FAPSHI_API_KEY') && !key.startsWith('FAK_TEST_');
  const site = process.env.NEXT_PUBLIC_SITE_URL || '';
  const checks = [
    ['Supabase connection', has('NEXT_PUBLIC_SUPABASE_URL') && has('NEXT_PUBLIC_SUPABASE_ANON_KEY') ? 'ok' : 'bad', 'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'],
    ['Server key (SUPABASE_SERVICE_ROLE_KEY)', has('SUPABASE_SERVICE_ROLE_KEY') ? 'ok' : 'bad', 'Needed for payments, admin documents, guest booking and photo uploads'],
    ['Payments: Fapshi keys', has('FAPSHI_API_USER') && has('FAPSHI_API_KEY') ? 'ok' : 'bad', 'FAPSHI_API_USER and FAPSHI_API_KEY'],
    ['Payments: LIVE mode', !has('FAPSHI_API_KEY') ? 'bad' : live ? 'ok' : 'warn', live ? 'Live key detected: real money.' : 'The key starts with FAK_TEST_: this is the sandbox. Swap in the live keys to take real payments.'],
    ['Payments: provider', process.env.PAYMENT_PROVIDER === 'fapshi' ? 'ok' : 'warn', 'Set PAYMENT_PROVIDER=fapshi'],
    ['Payouts: Fapshi disbursement keys', has('FAPSHI_PAYOUT_API_USER') && has('FAPSHI_PAYOUT_API_KEY') ? 'ok' : 'bad', 'FAPSHI_PAYOUT_API_USER and FAPSHI_PAYOUT_API_KEY (the Disbursement service, not the Collection one). Without them teachers cannot be paid automatically.'],
    ['Payouts: LIVE mode', !has('FAPSHI_PAYOUT_API_KEY') ? 'bad' : (process.env.FAPSHI_PAYOUT_API_KEY || '').startsWith('FAK_TEST_') ? 'warn' : 'ok', 'A FAK_TEST_ payout key is the sandbox: no real money is sent.'],
    ['Payment webhook secret', has('PAYMENT_WEBHOOK_SECRET') ? 'ok' : 'warn', 'PAYMENT_WEBHOOK_SECRET, and the same value after ?s= in the Fapshi webhook URL'],
    ['Site address', site.startsWith('https://') ? 'ok' : 'bad', 'NEXT_PUBLIC_SITE_URL must be your https address'],
    ['Email sending (PostHog)', has('POSTHOG_EMAIL_API_KEY') && has('EMAIL_FROM') ? 'ok' : has('RESEND_API_KEY') && has('EMAIL_FROM') ? 'warn' : 'bad', 'POSTHOG_EMAIL_API_KEY (project secret key with Transactional email: Write) and EMAIL_FROM on a domain verified in PostHog. Yellow = still using the old Resend fallback. Without a sender nobody gets any e-mail.'],
    ['Email dispatch secret', has('CRON_SECRET') ? 'ok' : 'warn', 'CRON_SECRET, used by the Supabase database webhook for /api/email/dispatch'],
    ['Instant e-mail sending', st?.email_dispatch_configured && st?.email_dispatch_scheduled ? 'ok' : 'warn', 'Run in Supabase SQL: select set_app_config(\'site_url\', \'https://your-site\'); select set_app_config(\'cron_secret\', \'<CRON_SECRET>\'); then run migration 021 again. See docs/EMAIL.md.'],
    ['Analytics (PostHog)', has('POSTHOG_KEY') || has('NEXT_PUBLIC_POSTHOG_KEY') ? 'ok' : 'warn', 'Optional: POSTHOG_KEY'],
    ['Auto-release of held money (pg_cron)', st?.housekeeping_scheduled ? 'ok' : 'bad', 'Enable pg_cron in Supabase, then run migration 020 again. Without it teachers are never paid out of escrow.'],
    ['Service fee', Number(st?.service_fee) > 0 ? 'ok' : 'warn', `${st?.service_fee ?? '?'} FCFA per online lesson, non-refundable`],
    ['Commission', st?.commission_rate != null ? 'ok' : 'warn', st?.commission_rate != null ? `${Math.round(st.commission_rate * 100)}% taken from the teacher's price` : 'Not set'],
    ['Admin account', Number(st?.admins) > 0 ? 'ok' : 'bad', `${st?.admins ?? 0} admin(s)`],
    ['Teachers', Number(st?.verified_teachers) > 0 ? 'ok' : 'warn', `${st?.listed_teachers ?? 0} listed, ${st?.verified_teachers ?? 0} verified`],
  ];
  const icon = { ok: <HiCheckCircle className="text-teal-500" size={24} />, warn: <HiExclamationTriangle className="text-brandyellow-500" size={24} />, bad: <HiXCircle className="text-danger" size={24} /> };
  const bad = checks.filter((c) => c[1] === 'bad').length;
  const warn = checks.filter((c) => c[1] === 'warn').length;
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-extrabold">Launch check</h1>
      <p className={`rounded-lg p-4 text-sm font-semibold ${bad ? 'bg-peach-100' : warn ? 'bg-brandyellow-100' : 'bg-teal-100'}`}>
        {bad ? `${bad} item(s) must be fixed before you take real payments.` : warn ? `Almost ready: ${warn} recommended item(s).` : 'Everything is ready for launch.'}
      </p>
      <ul className="space-y-2">
        {checks.map(([name, state, hint]) => (
          <li key={name} className="card flex items-start gap-3 p-4">{icon[state]}<div><p className="font-bold">{name}</p><p className="text-xs text-ink-600">{hint}</p></div></li>
        ))}
      </ul>
      <p className="text-xs text-ink-400">This page only shows whether settings exist. It never displays any key.</p>
    </div>
  );
}
