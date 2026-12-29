// Sends one e-mail. Provider: Resend when RESEND_API_KEY + EMAIL_FROM are set; otherwise PostHog (transactional email API)
// if POSTHOG_EMAIL_API_KEY is set (kept as an alternative). Both use plain HTTP, no SDK.
//
// PostHog: POSTHOG_EMAIL_API_KEY = a *project secret API key* (starts with phs_) with "Transactional email: Write".
//          POSTHOG_API_HOST      = https://us.posthog.com (default) or https://eu.posthog.com for EU Cloud.
//          EMAIL_FROM            = "Hutors <notifications@yourdomain.com>" on a domain verified in PostHog.
const posthogHost = () => (process.env.POSTHOG_API_HOST || 'https://us.posthog.com').replace(/\/$/, '');
// PostHog wants reply_to as a LIST of plain addresses (no display name). EMAIL_REPLY_TO may hold one or several, separated by commas.
const replyToList = () => {
  const list = String(process.env.EMAIL_REPLY_TO || '').split(',')
    .map((x) => (x.match(/<([^>]+)>/)?.[1] || x).trim()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)).slice(0, 10);
  return list.length ? list : undefined;
};
export const emailProvider = () => (process.env.RESEND_API_KEY && process.env.EMAIL_FROM ? 'resend' : process.env.POSTHOG_EMAIL_API_KEY ? 'posthog' : null);
export const emailConfigured = () => emailProvider() !== null;

// Every e-mail shows "Hutors" as the sender name, whatever display name is in EMAIL_FROM (only the address matters).
export const fromHeader = () => {
  const raw = String(process.env.EMAIL_FROM || '').trim();
  const addr = raw.match(/<([^>]+)>/)?.[1] || raw;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr) ? `Hutors <${addr}>` : undefined;
};

const keyOf = (s) => String(s || 'notification').toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 60) || 'notification';

/**
 * @param {{to:string, subject:string, html:string, text?:string, templateKey?:string, distinctId?:string, sensitive?:boolean, idempotencyKey?:string}} m
 */
export async function sendEmail({ to, subject, html, text, templateKey, distinctId, sensitive = false, idempotencyKey }) {
  const provider = emailProvider();
  if (!provider) throw new Error('E-mail is not configured.');

  if (provider === 'posthog') {
    const res = await fetch(`${posthogHost()}/api/messaging/send/email/`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.POSTHOG_EMAIL_API_KEY}`, 'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': String(idempotencyKey) } : {}), // a retried request can never send twice
      },
      body: JSON.stringify({
        template_key: keyOf(templateKey), to, subject, html, text,
        distinct_id: distinctId ? String(distinctId) : undefined,
        from: fromHeader(),
        reply_to: replyToList(),
        sensitive, // reset links and codes: PostHog does not keep a copy and does not track link clicks
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    if (res.status !== 202 && !res.ok) {
      const detail = await res.json().catch(() => null);
      const msg = detail ? [detail.code, detail.detail || detail.message, detail.attr].filter(Boolean).join(' ') : '';
      throw new Error(`PostHog ${res.status}: ${msg || 'send failed'}`.slice(0, 220));
    }
    return;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: fromHeader() || process.env.EMAIL_FROM, to: [to], subject, html, text, reply_to: process.env.EMAIL_REPLY_TO || undefined }),
    cache: 'no-store',
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Provider ${res.status}: ${detail.slice(0, 200)}`);
  }
}
