import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { createAuthClient } from '@/lib/supabase/auth-server';

export const runtime = 'nodejs';

// Light per-IP throttle (per server instance). Pair with Vercel's firewall/bot protection for stronger limits.
const hits = new Map();
function throttled(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

/**
 * "Book without an account": creates a normal STUDENT account from name + email (+ phone), signs the visitor in,
 * and the booking then continues as usual. They can set a password any time with "Forgot password".
 * An email that already has an account is NOT signed in (that would let anyone take over an account): they must log in.
 */
export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (throttled(ip)) return NextResponse.json({ error: 'Too many attempts. Please wait a few minutes and try again.' }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const name = String(b.name || '').trim().replace(/\s+/g, ' ');
  const email = String(b.email || '').trim().toLowerCase();
  const phone = String(b.phone || '').trim();
  const password = String(b.password || '');
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (phone && !/^\+?[0-9 ()-]{7,20}$/.test(phone)) return NextResponse.json({ error: 'Please enter a valid phone number or leave it empty.' }, { status: 400 });
  if (password && password.length < 8) return NextResponse.json({ error: 'A password needs at least 8 characters, or leave it empty.' }, { status: 400 });

  const login = password || crypto.randomBytes(24).toString('base64url');
  let admin;
  try { admin = createAdminClient(); } catch { return NextResponse.json({ error: 'Booking without an account is not available right now. Please create an account.' }, { status: 503 }); }
  const { error } = await admin.auth.admin.createUser({
    email, password: login, email_confirm: true,
    user_metadata: { full_name: name, role: 'STUDENT', guest: !password },
  });
  if (error) {
    if (/already|registered|exists/i.test(error.message) || error.code === 'email_exists') {
      return NextResponse.json({ error: 'An account with this email already exists. Please log in to continue.', exists: true }, { status: 409 });
    }
    return NextResponse.json({ error: 'Could not continue as a guest. Please try again.' }, { status: 400 });
  }
  const db = createAuthClient();
  const { error: signErr } = await db.auth.signInWithPassword({ email, password: login });
  if (signErr) return NextResponse.json({ error: 'Your details were saved but sign-in failed. Please log in with “Forgot password”.' }, { status: 500 });
  if (phone) { const { data: { user } } = await db.auth.getUser(); if (user) await admin.from('users').update({ phone }).eq('id', user.id); }
  return NextResponse.json({ ok: true, generated: !password });
}
