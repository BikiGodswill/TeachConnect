import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/auth-server";
import { WithdrawalActions } from "@/components/admin/AdminActions";
import { money, fmtDateTime } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { payoutsConfigured } from "@/lib/payments/payout";

export const dynamic = "force-dynamic";

export const metadata = { title: "Withdrawals — Admin" };

export default async function Withdrawals() {
  const { db, profile } = await getSessionUser();
  if (profile?.role !== "ADMIN") redirect("/");
  // Admin was verified above; read with the server key so row-level rules or a stale schema cache can never hide a withdrawal.
  const admin = createAdminClient();
  const { data: list, error } = await admin
    .from("withdrawals")
    .select("*")
    .in("status", ["REQUESTED", "PROCESSING"])
    .order("created_at");
  const ids = [...new Set((list || []).map((w) => w.teacher_id))];
  const { data: people } = ids.length
    ? await admin.from("users").select("id, full_name").in("id", ids)
    : { data: [] };
  const names = Object.fromEntries(
    (people || []).map((u) => [u.id, u.full_name]),
  );
  const rows = (list || []).map((w) => ({
    ...w,
    teacher_profiles: { users: { full_name: names[w.teacher_id] } },
  }));
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Pending withdrawals</h1>
      <p className="text-sm text-ink-600">
        Mobile money withdrawals are sent automatically through Fapshi. Use this
        page for bank withdrawals, for payouts that could not be sent, and to
        double-check one that is still sending.
      </p>
      {error && (
        <p className="rounded-md bg-peach-100 p-3 text-sm font-semibold text-danger">
          Could not load withdrawals: {error.message}
        </p>
      )}
      {rows?.length ? (
        rows.map((w) => (
          <section key={w.id} className="card space-y-3 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold">
                  {w.teacher_profiles?.users?.full_name}
                </h2>
                <p className="text-sm text-ink-600">
                  {w.destination_type === "MOBILE_MONEY"
                    ? `Mobile money${w.destination_network ? ` (${w.destination_network})` : ""}`
                    : "Bank"}{" "}
                  · {w.destination_ref} · {fmtDateTime(w.created_at)} ·{" "}
                  <b>{w.status}</b>
                </p>
                {w.payout_error && (
                  <p className="mt-1 text-xs font-semibold text-danger">
                    Last automatic attempt failed: {w.payout_error}
                  </p>
                )}
              </div>
              <p className="font-heading text-xl font-extrabold">
                {money(w.amount)}
              </p>
            </div>
            <WithdrawalActions
              id={w.id}
              status={w.status}
              hasRef={!!w.provider_reference}
              auto={payoutsConfigured()}
              mobile={w.destination_type === "MOBILE_MONEY"}
            />
          </section>
        ))
      ) : (
        <p className="text-ink-600">No withdrawals waiting.</p>
      )}
    </div>
  );
}
