import { NextResponse } from 'next/server';
import { createAuthClient } from '@/lib/supabase/auth-server';

export const dynamic = 'force-dynamic';

// Connection servers for the video classroom. STUN is free and works for most people. A TURN relay (needed when one side is
// behind a strict network or some mobile networks) is optional: set TURN_URLS (comma separated), TURN_USERNAME and
// TURN_CREDENTIAL. They stay on the server and are given only to signed-in users.
export async function GET() {
  const db = createAuthClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 });
  const iceServers = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  const urls = (process.env.TURN_URLS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (urls.length && process.env.TURN_USERNAME && process.env.TURN_CREDENTIAL) {
    iceServers.push({ urls, username: process.env.TURN_USERNAME, credential: process.env.TURN_CREDENTIAL });
  }
  return NextResponse.json({ iceServers, relay: urls.length > 0 }, { headers: { 'Cache-Control': 'no-store' } });
}
