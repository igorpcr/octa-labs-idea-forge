import { createHash } from "node:crypto";
import { BlackPixApiError, BlackPixCryptoReadError, getCryptoDeposit, type CryptoReadFailure } from "./blackpix-deposits.server";

const kinds = { "crypto_deposit.created": "created", "crypto_deposit.paid": "paid", "crypto_deposit.expired": "expired", "crypto_deposit.failed": "failed" } as const;
export type UsdtInboxRow = { id?: string; processed_at?: string | null; received_at: string; event_payload: unknown };
type Snapshot = {
  eventId: string; depositId: string; requestId: string; kind: "created" | "paid" | "expired" | "failed";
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
  if (whole === undefined) return null;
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
  const d = object(object(event?.["data"])?.["cryptoDeposit"]);
  const eventId = event?.["id"];
  const depositId = d?.["id"];
  const requestId = d?.["requestId"];
  if (!event || !d || !identifier(eventId) || !identifier(depositId) || !identifier(requestId)) return null;
  const eventType = event["type"];
  const kind = typeof eventType === "string" && Object.hasOwn(kinds, eventType) ? kinds[eventType as keyof typeof kinds] : null;
  const createdAt = d["createdAt"];
  const address = d["address"];
  const feePercent = d["feePercent"];
  const confirmations = d["confirmations"];
  const requiredConfirmations = d["requiredConfirmations"];
  if (!kind || d["asset"] !== "USDT" || d["network"] !== "BEP20" || !date(event["createdAt"]) ||
      !date(createdAt) || !(typeof address === "string" && /^0x[0-9a-f]{40}$/i.test(address) || kind !== "created" && address === null) ||
      typeof feePercent !== "number" || !Number.isFinite(feePercent) || feePercent < 0 || feePercent > 100 ||
      !count(confirmations) || !count(requiredConfirmations) || requiredConfirmations === 0) return null;
  const requested = amount(d["amountUsdt"]);
  if (requested === null || requested <= BigInt(0)) return null;
  const received = amount(d["receivedUsdt"]), credited = amount(d["creditedUsdt"]);
  const status = d["status"];
  const txHash = d["txHash"];
  const paidAt = d["paidAt"];
  if (kind === "created" && (status !== "pending" || d["receivedUsdt"] !== null || d["creditedUsdt"] !== null)) return null;
  if ((kind === "expired" || kind === "failed") && status !== kind) return null;
  if (kind === "paid" && (status !== "paid" || received === null || received <= BigInt(0) ||
      credited === null || credited < BigInt(0) || typeof txHash !== "string" ||
      !/^0x[0-9a-f]{64}$/i.test(txHash) || !date(paidAt))) return null;
  return {
    eventId, depositId, requestId, kind, address: typeof address === "string" ? address.toLowerCase() : null,
    requested, received, credited, fee: feePercent, confirmations, required: requiredConfirmations,
    tx: kind === "paid" ? (txHash as string).toLowerCase() : null,
    paidAt: kind === "paid" ? new Date(paidAt as string).toISOString() : null,
  };
}
const identity = (s: Snapshot) => [s.depositId, s.requestId, s.requested.toString(), s.fee, s.required].join("|");
const settlement = (s: Snapshot) => [identity(s), s.kind, s.received?.toString(), s.credited?.toString(), s.tx, s.paidAt].join("|");
const fingerprint = (s: Snapshot) => settlement(s) + "|" + s.confirmations + "|" + s.address;
const reference = (id: string) => createHash("sha256").update(id).digest("hex").slice(0, 16);
export type UsdtIssue = "invalid_event" | "conflicting_event_id" | "identity_mismatch" | "conflicting_paid_events" | "conflicting_terminal_events" |
  "shared_transaction" | "shared_request" | "missing_creation" | "missing_confirmations" | "amount_difference" | "invalid_credit";
type ProviderDepositStatus = "pending" | "confirming" | "paid" | "expired" | "failed" | "review" | "processing";
export type UsdtProviderCheck = {
  status: "matched" | "mismatch" | "not_found" | "rejected" | "unavailable" | "not_checked";
  depositStatus: ProviderDepositStatus | null;
  httpStatus: number | null;
  reason: CryptoReadFailure | null;
};
export type UsdtDeposit = {
  reference: string; network: "BEP20"; state: "awaiting_payment" | "paid_event_unverified" | "terminal_event_unverified" | "review_required";
  requested: string | null; received: string | null; credited: string | null; difference: string | null;
  confirmations: number | null; requiredConfirmations: number | null; feePercent: number | null;
  issues: UsdtIssue[]; provider?: UsdtProviderCheck;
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
      const id = object(object(object(row.event_payload)?.["data"])?.["cryptoDeposit"])?.["id"];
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
    const terminal = group.filter(s => s.kind === "expired" || s.kind === "failed");
    const s = p ?? terminal[0] ?? created[0];
    // Every group contains a parsed event; guard the indexed lookup for strict typing.
    if (!s) continue;
    if (terminal.length && (paid.length || new Set(terminal.map(v=>v.kind)).size > 1)) flag(id, "conflicting_terminal_events");
    if (group.some(v => identity(v) !== identity(s)) || new Set(group.map(v => v.address).filter(Boolean)).size > 1) flag(id, "identity_mismatch");
    if (p && paid.some(v => settlement(v) !== settlement(p))) flag(id, "conflicting_paid_events");
    if (p && created.length === 0) flag(id, "missing_creation");
    if (p && p.confirmations < p.required) flag(id, "missing_confirmations");
    if (p && p.received !== p.requested) flag(id, "amount_difference");
    if (p && p.credited! > p.received!) flag(id, "invalid_credit");
    const review = [...(issues.get(id) ?? [])];
    const conflict = review.some(v => ["invalid_event", "conflicting_event_id", "identity_mismatch", "conflicting_paid_events", "conflicting_terminal_events", "shared_transaction", "shared_request", "invalid_credit"].includes(v));
    deposits.push({
      reference: reference(id), network: "BEP20",
      state: review.length ? "review_required" : p ? "paid_event_unverified" : terminal.length ? "terminal_event_unverified" : "awaiting_payment",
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

const supportedStatuses = new Set<string>(["pending", "confirming", "paid", "expired", "failed", "review", "processing"]);
const checkResult = (status: UsdtProviderCheck["status"], depositStatus: ProviderDepositStatus | null = null, httpStatus: number | null = null, reason: CryptoReadFailure | null = null): UsdtProviderCheck =>
  ({ status, depositStatus, httpStatus, reason });

/** Match provider GET to the exact server-selected deposit, not an ID provided by the browser. */
async function verifyProvider(s: Snapshot, raw: unknown): Promise<UsdtProviderCheck> {
  const envelope = object(raw);
  if (!envelope || envelope["success"] === false || envelope["error"]) return checkResult("mismatch", null, 200);
  const d = "deposit" in envelope ? object(envelope["deposit"]) : envelope;
  const providerStatus = d?.["status"];
  if (!d || d["id"] !== s.depositId || d["requestId"] !== s.requestId || d["asset"] !== "USDT" || d["network"] !== "BEP20" ||
      amount(d["amountUsdt"]) !== s.requested || d["feePercent"] !== s.fee || d["requiredConfirmations"] !== s.required ||
      typeof providerStatus !== "string" || !supportedStatuses.has(providerStatus)) return checkResult("mismatch", null, 200);
  const status = providerStatus as ProviderDepositStatus;
  if (s.kind === "expired" || s.kind === "failed") return checkResult(status === s.kind ? "matched" : "mismatch", status, 200);
  if (s.kind === "created") {
    // Without a matching paid webhook, never describe an API-paid deposit as corroborated.
    if (status === "paid") return checkResult("mismatch", status, 200);
    const address = d["address"];
    if (status === "pending" && (typeof address !== "string" || address.toLowerCase() !== s.address ||
        d["receivedUsdt"] !== null || d["creditedUsdt"] !== null)) return checkResult("mismatch", status, 200);
    return checkResult("matched", status, 200);
  }
  const txHash = d["txHash"];
  const paidAt = d["paidAt"];
  const confirmations = d["confirmations"];
  if (status !== "paid" || amount(d["receivedUsdt"]) !== s.received || amount(d["creditedUsdt"]) !== s.credited ||
      typeof txHash !== "string" || txHash.toLowerCase() !== s.tx || !date(paidAt) ||
      new Date(paidAt).toISOString() !== s.paidAt || !count(confirmations) || confirmations < s.required ||
      confirmations < s.confirmations || (s.credited ?? BigInt(-1)) > (s.received ?? BigInt(-2))) {
    return checkResult("mismatch", status, 200);
  }
  return checkResult("matched", status, 200);
}

/**
 * Bounded authenticated GETs; no settlement writes. Replayed notifications share
 * one lookup per deposit. Uncorrelated or conflicting evidence cannot be called matched.
 */
export async function reconcileUsdtWithProvider(rows: UsdtInboxRow[], truncated = false, lookup = getCryptoDeposit): Promise<UsdtReconciliation> {
  const result = correlateUsdtNotifications(rows, truncated);
  const snapshots = new Map<string, Snapshot>();
  for (const row of rows) {
    const s = parse(row);
    if (!s) continue;
    const ref = reference(s.depositId), prev = snapshots.get(ref);
    if (!prev || (s.kind === "paid" && (prev.kind !== "paid" || s.confirmations > prev.confirmations)) || ((s.kind === "expired" || s.kind === "failed") && prev.kind === "created")) snapshots.set(ref, s);
  }
  const candidates = result.deposits.filter(d => d.requested !== null && snapshots.has(d.reference)).slice(0, 12);
  for (const deposit of result.deposits) deposit.provider = checkResult("not_checked");
  // No more than four concurrent read requests; no automatic retry.
  for (let i = 0; i < candidates.length; i += 4) await Promise.all(candidates.slice(i, i + 4).map(async d => {
    const s = snapshots.get(d.reference)!;
    try { d.provider = await verifyProvider(s, await lookup(s.depositId)); }
    catch (error) {
      if (error instanceof BlackPixApiError) {
        d.provider = checkResult(error.status === 404 ? "not_found" : error.status === 401 || error.status === 403 ? "rejected" : "unavailable", null, error.status);
      } else if (error instanceof BlackPixCryptoReadError) {
        d.provider = checkResult("unavailable", null, error.status, error.reason);
      } else d.provider = checkResult("unavailable", null, null, "unknown");
    }
  }));
  return result;
}

export async function readUsdtReconciliation(): Promise<UsdtReconciliation> {
  try {
    const { getBlackPixSupabaseAdmin } = await import("./blackpix-supabase.server");
    const { data, error } = await getBlackPixSupabaseAdmin().from("blackpix_webhook_inbox")
      .select("received_at,event_payload").in("event_payload->>type", Object.keys(kinds))
      .order("received_at", { ascending: false }).limit(501);
    if (!error && data) return await reconcileUsdtWithProvider(data.slice(0, 500), data.length > 500);
  } catch { /* Return sanitized failure without details or credentials. */ }
  return { state: "unavailable", eventCount: 0, duplicateEvents: 0, invalidEvents: 0, truncated: false, deposits: [] };
}

/** Only terminal, independently matched deposits without issues may close their
 * inbox evidence. The timestamp is an audit of processing, not a ledger credit.
 * Partial/invalid history cannot safely establish the absence of conflicts. */
export function verifiedUsdtInboxIds(rows: UsdtInboxRow[], result: UsdtReconciliation): string[] {
  if (result.state !== "checked" || result.truncated || result.invalidEvents !== 0) return [];
  const eligible = new Set(result.deposits.filter(d =>
    d.issues.length === 0 && d.provider?.status === "matched" && d.provider.httpStatus === 200 &&
    ((d.state === "terminal_event_unverified" && ["expired", "failed"].includes(d.provider.depositStatus ?? "")) ||
     (d.state === "paid_event_unverified" && d.provider.depositStatus === "paid"))
  ).map(d => d.reference));
  return [...new Set(rows.filter(row => {
    const s = parse(row);
    return row.processed_at === null && typeof row.id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id) &&
      s !== null && eligible.has(reference(s.depositId));
  }).map(row => row.id!))];
}

export type UsdtInboxRegistration = { state: "recorded" | "unavailable"; recordedCount: number; reconciliation: UsdtReconciliation | null };

/** Explicit administrator action. Same signed rows are preserved; only their
 * processed_at stamp changes. No balance, PIX order, payment or ledger writes. */
export async function registerVerifiedUsdtInbox(): Promise<UsdtInboxRegistration> {
  const unavailable: UsdtInboxRegistration = {state:"unavailable",recordedCount:0,reconciliation:null};
  try {
    const { getBlackPixSupabaseAdmin } = await import("./blackpix-supabase.server");
    const db = getBlackPixSupabaseAdmin();
    const { data, error } = await db.from("blackpix_webhook_inbox")
      .select("id,processed_at,received_at,event_payload").in("event_payload->>type", Object.keys(kinds))
      .order("received_at", {ascending:false}).limit(501);
    if (error || !data) return unavailable;
    const rows = data.slice(0,500);
    const reconciliation = await reconcileUsdtWithProvider(rows,data.length > 500);
    const ids = verifiedUsdtInboxIds(rows,reconciliation);
    if (!ids.length) return {state:"recorded",recordedCount:0,reconciliation};
    const { data: updated, error: writeError } = await db.from("blackpix_webhook_inbox")
      .update({ processed_at: new Date().toISOString() })
      .in("id",ids).is("processed_at",null).select("id");
    if (writeError || !updated) return unavailable;
    return {state:"recorded",recordedCount:updated.length,reconciliation};
  } catch { return unavailable; }
}
