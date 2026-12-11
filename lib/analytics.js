import 'server-only';

// Server-side PostHog events (optional). Does nothing unless POSTHOG_KEY (or NEXT_PUBLIC_POSTHOG_KEY) is set.
// Never sends e-mail addresses, phone numbers or message text: only the user id and non-personal properties.
export async function track(event, distinctId, properties = {}) {
  const key = process.env.POSTHOG_KEY || process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const host = (process.env.POSTHOG_HOST || process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').replace(/\/$/, '');
  try {
    await fetch(`${host}/capture/`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
      body: JSON.stringify({ api_key: key, event, distinct_id: String(distinctId || 'server'), properties: { ...properties, $lib: 'teacher-connect-server' }, timestamp: new Date().toISOString() }),
      signal: AbortSignal.timeout(3000),
    });
  } catch { /* analytics must never break the app */ }
}
