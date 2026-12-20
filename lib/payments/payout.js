import "server-only";
import { track } from "@/lib/analytics";

/**
 * Teacher payouts through the Fapshi DISBURSEMENT service (a separate service from collection, with its own keys).
 *   FAPSHI_PAYOUT_API_USER / FAPSHI_PAYOUT_API_KEY  (FAK_TEST_ keys use the sandbox)
 * The browser never decides anything: a withdrawal becomes PAID or FAILED only from what Fapshi itself reports
 * (GET /payment-status/{transId} with our key), through the service-role function settle_withdrawal().
 */
export const payoutsConfigured = () =>
  !!(process.env.FAPSHI_PAYOUT_API_USER && process.env.FAPSHI_PAYOUT_API_KEY);
const base = () =>
  (process.env.FAPSHI_PAYOUT_API_KEY || "").startsWith("FAK_TEST_")
    ? "https://sandbox.fapshi.com"
    : "https://live.fapshi.com";
const headers = () => ({
  "Content-Type": "application/json",
  apiuser: process.env.FAPSHI_PAYOUT_API_USER,
  apikey: process.env.FAPSHI_PAYOUT_API_KEY,
});
const mapStatus = (s) =>
  ({ SUCCESSFUL: "SUCCESS", FAILED: "FAILED", EXPIRED: "FAILED" })[
    String(s || "").toUpperCase()
  ] || "PENDING";

async function fapshiPayStatus(transId) {
  const r = await fetch(
    `${base()}/payment-status/${encodeURIComponent(transId)}`,
    {
      headers: headers(),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );
  const j = await r.json().catch(() => null);
  if (!r.ok || !j)
    throw new Error(
      (j && j.message) || "Could not check the payout with Fapshi.",
    );
  const t = Array.isArray(j) ? j[0] : j;
  if (!t) throw new Error("Payout not found at Fapshi.");
  return {
    status: mapStatus(t.status),
    externalId: t.externalId,
    amount: Number(t.amount),
  };
}

/** Send the money for one withdrawal. db = service-role client. Returns { state, message? } */
export async function startPayout(db, withdrawalId) {
  if (!payoutsConfigured())
    return { state: "MANUAL", message: "Automatic payouts are not set up." };
  const { data: w, error } = await db.rpc("begin_payout", {
    p_id: withdrawalId,
  });
  if (error) return { state: "SKIPPED", message: error.message };

  const [{ data: u }, { data: au }] = await Promise.all([
    db.from("users").select("full_name").eq("id", w.teacher_id).maybeSingle(),
    db.auth.admin.getUserById(w.teacher_id),
  ]);

  let res, body;
  try {
    res = await fetch(`${base()}/payout`, {
      method: "POST",
      headers: headers(),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        amount: Number(w.amount),
        phone: w.destination_ref,
        medium:
          w.destination_network === "ORANGE" ? "orange money" : "mobile money",
        name: u?.full_name || undefined,
        email: au?.user?.email || undefined,
        userId: w.teacher_id,
        externalId: w.id,
        message: "Hutors payout",
      }),
    });
    body = await res.json().catch(() => ({}));
  } catch {
    // We do not know whether Fapshi received it. Leave it PROCESSING (funds stay locked) so an admin checks, instead of risking a double payout.
    return {
      state: "UNKNOWN",
      message: "Could not reach Fapshi. An admin will check this payout.",
    };
  }
  if (res.ok && body.transId) {
    await db.rpc("payout_started", { p_id: w.id, p_ref: body.transId });
    await track("payout_started", w.teacher_id, {
      amount: Number(w.amount),
      network: w.destination_network,
    });
    return { state: "PROCESSING" };
  }
  if (res.status >= 500)
    return {
      state: "UNKNOWN",
      message: "Fapshi had a problem. An admin will check this payout.",
    };
  const message = body.message || "Fapshi refused the payout.";
  await db.rpc("payout_rejected", { p_id: w.id, p_error: message });
  await track("payout_rejected", w.teacher_id, { amount: Number(w.amount) });
  return { state: "REJECTED", message };
}

/** Ask Fapshi what happened to one withdrawal and settle it. w needs { id, provider_reference, amount, teacher_id }. */
export async function syncPayout(db, w) {
  if (!payoutsConfigured() || !w.provider_reference)
    return { state: "SKIPPED" };
  const t = await fapshiPayStatus(w.provider_reference);
  if (t.externalId && String(t.externalId) !== String(w.id))
    return { state: "MISMATCH" };
  if (t.status === "PENDING") return { state: "PROCESSING" };
  const paid = t.status === "SUCCESS";
  if (paid && Number.isFinite(t.amount) && t.amount !== Number(w.amount))
    return { state: "MISMATCH" };
  const { data, error } = await db.rpc("settle_withdrawal", {
    p_id: w.id,
    p_paid: paid,
    p_ref: w.provider_reference,
  });
  if (error) throw new Error(error.message);
  if (data === "PAID" || data === "FAILED")
    await track(paid ? "payout_paid" : "payout_failed", w.teacher_id, {
      amount: Number(w.amount),
    });
  return { state: data };
}

/** Settle every withdrawal that is waiting on Fapshi (optionally only one teacher's). Never throws. */
export async function syncProcessingPayouts(db, teacherId) {
  if (!payoutsConfigured()) return 0;
  let q = db
    .from("withdrawals")
    .select("id, teacher_id, amount, provider_reference")
    .eq("status", "PROCESSING")
    .not("provider_reference", "is", null)
    .limit(50);
  if (teacherId) q = q.eq("teacher_id", teacherId);
  const { data } = await q;
  let n = 0;
  for (const w of data || []) {
    try {
      const r = await syncPayout(db, w);
      if (r.state === "PAID" || r.state === "FAILED") n++;
    } catch {
      /* try again next run */
    }
  }
  return n;
}
