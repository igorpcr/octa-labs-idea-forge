import { createHash } from "node:crypto";

const eventTypes = ["crypto_deposit.created", "crypto_deposit.paid"] as const;
export type UsdtInboxRow = { received_at: string; event_payload: unknown };
type Snapshot = {
  eventId: string; depositId: string; requestId: string; kind: "created" | "paid";
  address: string | null; requested: bigint; received: bigint | null; credited: bigint | null;
  fee: number; confirmations: number; required: number; tx: string | null; paidAt: string | null;
};
const object = (x: unknown): Record<string, unknown> | null =>
  x !== null && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : null;
const identifier = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(x);
const count = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
const date = (x: unknown): x is string => typeof x === "string" && Number.isFinite(Date.parse(x));
const scale = BigInt(1000000);
function amount(x: unknown) {
  if (typeof x !== "string" || !/^\d{1,12}(\.\d{1,6})?$/.test(x)) return null;
  const [whole, fraction = ""] = x.split(".");
  return BigInt(whole) * scale + BigInt(fraction.padEnd(6, "0"));
}
function format(x: bigint | null): string | null {
  if (x === null) return null;
  const negative = x < BigInt(0);
  const abs = negative ? -x : x;
  return (negative ? "-" : "") + (abs / scale).toString() + "." + (abs % scale).toString().padStart(6, "0");
}
function parse(row: UsdtInboxRow): Snapshot | null {
  const event = object(row.event_payload);
  const d = object(object(event?.data)?.cryptoDeposit);
  if (!event || !d || !identifier(event.id) || !identifier(d.id) || !identifier(d.requestId)) return null;
  const kind = event.type === eventTypes[0] ? "created" : event.type === eventTypes[1] ? "paid" : null;
  if (!kind || d.asset !== "USDT" || d.network !== "BEP20" || !date(event.createdAt) ||
      !date(d.createdAt) || !(typeof d.address === "string" && /^0x[0-9a-f]{40}$/i.test(d.address) || kind === "paid" && d.address === null) ||
      typeof d.feePercent !== "number" || !Number.isFinite(d.feePercent) || d.feePercent < 0 || d.feePercent > 100 ||
      !count(d.confirmations) || !count(d.requiredConfirmations) || d.requiredConfirmations === 0) return null;
  const requested = amount(d.amountUsdt);
  if (requested === null || requested <= BigInt(0)) return null;
  const received = amount(d.receivedUsdt), credited = amount(d.creditedUsdt);
  if (kind === "created" && (d.status !== "pending" || d.receivedUsdt !== null || d.creditedUsdt !== null)) return null;
  if (kind === "paid" && (d.status !== "paid" || received === null || received <= BigInt(0) ||
      credited === null || credited < BigInt(0) || typeof d.txHash !== "string" ||
      !/^0x[0-9a-f]{64}$/i.test(d.txHash) || !date(d.paidAt))) return null;
  return {
    eventId: event.id, depositId: d.id, requestId: d.requestId, kind, address: typeof d.address === "string" ? d.address.toLowerCase() : null,
    requested, received, credited, fee: d.feePercent, confirmations: d.confirmations, required: d.requiredConfirmations,
    tx: kind === "paid" ? (d.txHash as string).toLowerCase() : null,
    paidAt: kind === "paid" ? new Date(d.paidAt as string).toISOString() : null,
  };
}
const identity = (s: Snapshot) => [s.depositId, s.requestId, s.requested.toString(), s.fee, s.required].join("|");
const settlement = (s: Snapshot) => [identity(s), s.kind, s.received?.toString(), s.credited?.toString(), s.tx, s.paidAt].join("|");
const fingerprint = (s: Snapshot) => settlement(s) + "|" + s.confirmations + "|" + s.address;
const reference = (id: string) => createHash("sha256").update(id).digest("hex").slice(0, 16);
export type UsdtIssue = "invalid_event" | "conflicting_event_id" | "identity_mismatch" | "conflicting_paid_events" |
  "shared_transaction" | "missing_creation" | "missing_confirmations" | "amount_difference" | "invalid_credit";
export type UsdtDeposit = {
  reference: string; network: "BEP20"; state: "awaiting_payment" | "paid_event_unverified" | "review_required";
  requested: string | null; received: string | null; credited: string | null; difference: string | null;
  confirmations: number | null; requiredConfirmations: number | null; feePercent: number | null;
  issues: UsdtIssue[];
};
export type UsdtReconciliation = {
  state: "checked" | "unavailable"; eventCount: number; duplicateEvents: number; invalidEvents: number;
  truncated: boolean; deposits: UsdtDeposit[];
};

/** Correlate only signed inbox evidence. This is NOT a ledger, nor proof of provider settlement. */
export function correlateUsdtNotifications(rows: UsdtInboxRow[], truncated = false): UsdtReconciliation {
  const groups = new Map<string, Snapshot[]>();
  const issues = new Map<string, Set<UsdtIssue>>();
  const seen = new Map<string, Snapshot>();
  const txOwners = new Map<string, Set<string>>();
  const requestOwners = new Map<string, Set<string>>();
  let duplicateEvents = 0, invalidEvents = 0;
  function flag(id: string, issue: UsdtIssue) {
    if (!issues.has(id)) issues.set(id, new Set());
    issues.get(id)!.add(issue);
  }
  for (const row of rows) {
    const s = parse(row);
    if (!s) {
      invalidEvents++;
      const id = object(object(object(row.event_payload)?.data)?.cryptoDeposit)?.id;
      if (identifier(id)) flag(id, "invalid_event");
      continue;
    }
    const first = seen.get(s.eventId);
    if (first) {
      if (fingerprint(first) === fingerprint(s)) { duplicateEvents++; continue; }
      flag(first.depositId, "conflicting_event_id"); flag(s.depositId, "conflicting_event_id");
    } else seen.set(s.eventId, s);
    const group = groups.get(s.depositId) ?? [];
    if (group.some(p => settlement(p) === settlement(s))) duplicateEvents++;
    group.push(s);
    groups.set(s.depositId, group);
    const requestDeposits = requestOwners.get(s.requestId) ?? new Set<string>();
    requestDeposits.add(s.depositId); requestOwners.set(s.requestId, requestDeposits);
    if (s.tx) {
      const owners = txOwners.get(s.tx) ?? new Set<string>();
      owners.add(s.depositId); txOwners.set(s.tx, owners);
    }
  }
  for (const owners of txOwners.values())
    if (owners.size > 1) for (const id of owners) flag(id, "shared_transaction");
  for (const owners of requestOwners.values())
    if (owners.size > 1) for (const id of owners) flag(id, "shared_request");
  const deposits: UsdtDeposit[] = [];
  for (const [id, group] of groups) {
    const paid = group.filter(s => s.kind === "paid");
    const created = group.filter(s => s.kind === "created");
    const p = paid.sort((a,b) => b.confirmations - a.confirmations)[0];
    const s = p ?? created[0];
    if (group.some(v => identity(v) !== identity(s)) || new Set(group.map(v => v.address).filter(Boolean)).size > 1) flag(id, "identity_mismatch");
    if (p && paid.some(v => settlement(v) !== settlement(p))) flag(id, "conflicting_paid_events");
    if (p && created.length === 0) flag(id, "missing_creation");
    if (p && p.confirmations < p.required) flag(id, "missing_confirmations");
    if (p && p.received !== p.requested) flag(id, "amount_difference");
    if (p && p.credited! > p.received!) flag(id, "invalid_credit");
    const review = [...(issues.get(id) ?? [])];
    const conflict = review.some(v => ["invalid_event", "conflicting_event_id", "identity_mismatch", "conflicting_paid_events", "shared_transaction", "shared_request", "invalid_credit"].includes(v));
    deposits.push({
      reference: reference(id), network: "BEP20",
      state: review.length ? "review_required" : p ? "paid_event_unverified" : "awaiting_payment",
      requested: conflict ? null : format(s.requested),
      received: conflict ? null : format(p?.received ?? null),
      credited: conflict ? null : format(p?.credited ?? null),
      difference: conflict || !p ? null : format(p.requested - p.received!),
      confirmations: conflict || !p ? null : p.confirmations,
      requiredConfirmations: conflict ? null : s.required,
      feePercent: conflict ? null : s.fee,
      issues: review,
    });
  }
  return { state: "checked", eventCount: rows.length, duplicateEvents, invalidEvents, truncated, deposits };
}

export async function readUsdtReconciliation(): Promise<UsdtReconciliation> {
  try {
    const { getBlackPixSupabaseAdmin } = await import("./blackpix-supabase.server");
    const { data, error } = await getBlackPixSupabaseAdmin().from("blackpix_webhook_inbox")
      .select("received_at,event_payload").like("event_payload->>type", "crypto_deposit.%")
      .order("received_at", { ascending: false }).limit(501);
    if (!error && data) return correlateUsdtNotifications(data.slice(0, 500), data.length > 500);
  } catch { /* Return sanitized failure without details or credentials. */ }
  return { state: "unavailable", eventCount: 0, duplicateEvents: 0, invalidEvents: 0, truncated: false, deposits: [] };
}
