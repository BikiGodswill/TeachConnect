import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { renderAuthEmail } from '@/lib/email/template';
import { sendEmail, emailConfigured } from '@/lib/email/send';

export const dynamic = 'force-dynamic';

// Supabase "Send Email" auth hook: Supabase calls this instead of sending the confirm / reset e-mails itself,
// so every e-mail of the platform goes through the same provider (PostHog).
// Supabase signs each call (Standard Webhooks). Secret: SUPABASE_SEND_EMAIL_HOOK_SECRET, copied from Supabase, looks like "v1,whsec_...".
function verified(req, raw) {
  const secret = process.env.SUPABASE_SEND_EMAIL_HOOK_SECRET || '';
  const id = req.headers.get('webhook-id'), ts = req.headers.get('webhook-timestamp'), sigs = req.headers.get('webhook-signature');
  if (!secret || !id || !ts || !sigs) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false; // replayed or very old
  const key = Buffer.from(secret.replace(/^v1,whsec_/, '').replace(/^whsec_/, ''), 'base64');
  const expected = crypto.createHmac('sha256', key).update(`${id}.${ts}.${raw}`).digest();
  return sigs.split(' ').some((part) => {
    const given = Buffer.from(part.replace(/^v1,/, ''), 'base64');
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  });
}

const fail = (message, status = 500) => NextResponse.json({ error: { http_code: status, message } }, { status });

const KINDS = {
  signup: ['Confirm your email', 'Welcome to Teacher Connect! Please confirm your email address to finish creating your account.', 'Confirm my email'],
  recovery: ['Reset your password', 'We received a request to reset your password. Press the button to choose a new one.', 'Choose a new password'],
  magiclink: ['Your log-in link', 'Press the button to log in to Teacher Connect.', 'Log in'],
  invite: ['You have been invited', 'You have been invited to Teacher Connect. Press the button to accept and create your account.', 'Accept invitation'],
  reauthentication: ['Confirm it is you', 'Enter this code to confirm the action you requested.', null],
};

export async function POST(req) {
  const raw = await req.text();
  if (!verified(req, raw)) return fail('Invalid signature.', 401);
  if (!emailConfigured()) return fail('E-mail is not configured on the server.');
  let body;
  try { body = JSON.parse(raw); } catch { return fail('Invalid body.', 400); }
  const user = body.user || {}, d = body.email_data || {};
  const kind = KINDS[d.email_action_type];
  if (!kind || !user.email) return fail(`Unsupported e-mail type: ${d.email_action_type}`, 400);

  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const link = kind[2] ? `${base}/auth/v1/verify?token=${encodeURIComponent(d.token_hash)}&type=${encodeURIComponent(d.email_action_type)}&redirect_to=${encodeURIComponent(d.redirect_to || d.site_url || '')}` : null;
  const mail = renderAuthEmail({
    subject: kind[0], intro: kind[1], button: kind[2], link,
    code: d.email_action_type === 'reauthentication' ? d.token : null,
    note: 'If you did not ask for this, you can ignore this email.',
  });
  try {
    await sendEmail({ to: user.email, templateKey: `auth-${d.email_action_type}`, distinctId: user.id, sensitive: true, ...mail });
  } catch (e) {
    return fail(`Could not send the e-mail: ${e.message}`);
  }
  return NextResponse.json({});
}
