import { createPixDeposit, getPixDeposit } from "./blackpix-deposits.server";
import { getBlackPixSupabaseAdmin } from "./blackpix-supabase.server";
import { assessPixDeposit } from "./blackpix-reconciliation.server";
import { validatePixCopyPasteCode } from "./blackpix-pix-code.server";

// One explicitly authorized administrative receipt, not a commercial order.
// A single database-unique key coordinates all users, sessions and workers.
export const HOMOLOGATION_KEY = "231f550b-5ab6-47d7-ab22-31884f9b1211";
const AMOUNT = 100;
const DESCRIPTION = "Homologacao PIX OCTA - teste sem venda";
type Row = { id: string; status: string; amount_cents: number; currency: string; description: string;
  idempotency_key: string; deposit_id: string | null; provider_request_id: string | null; paid_at: string | null };
type ChargeView = { state: "not_started" | "reserved" | "pending" | "paid" | "provider_paid_local_pending" | "unavailable" | "closed";
  orderId?: string; depositId?: string; pixCode?: string; expiresAt?: string; paidAt?: string; providerHttp?: number };
type Dependencies = {
  read: () => Promise<Row | null>; reserve: () => Promise<Row | null>;
  link: (row: Row, depositId: string, requestId: string) => Promise<boolean>;
  create: typeof createPixDeposit; lookup: typeof getPixDeposit;
};
const columns = "id,status,amount_cents,currency,description,idempotency_key,deposit_id,provider_request_id,paid_at";
function dependencies(): Dependencies {
  const db = getBlackPixSupabaseAdmin();
  return {
    read: async () => {
      const { data, error } = await db.from("octa_pix_orders").select(columns).eq("idempotency_key", HOMOLOGATION_KEY).maybeSingle();
      if (error) throw new Error("read_failed");
      return data as Row | null;
    },
    reserve: async () => {
      const { data, error } = await db.from("octa_pix_orders")
        .upsert({ idempotency_key: HOMOLOGATION_KEY, amount_cents: AMOUNT, currency: "BRL", description: DESCRIPTION, status: "pending" },
          { onConflict: "idempotency_key", ignoreDuplicates: true }).select(columns);
      if (error || !data || data.length > 1) throw new Error("reserve_failed");
      return (data[0] ?? null) as Row | null;
    },
    link: async (row, depositId, requestId) => {
      const { data, error } = await db.from("octa_pix_orders").update({
        deposit_id: depositId, provider_request_id: requestId, updated_at: new Date().toISOString(),
      }).eq("id", row.id).eq("idempotency_key", HOMOLOGATION_KEY).eq("status", "pending")
        .eq("currency", "BRL").eq("amount_cents", AMOUNT)
        .is("deposit_id", null).is("provider_request_id", null).select("id").maybeSingle();
      return !error && data?.id === row.id;
    },
    create: createPixDeposit, lookup: getPixDeposit,
  };
}
function valid(row: Row) {
  return row.idempotency_key === HOMOLOGATION_KEY && row.amount_cents === AMOUNT &&
    row.currency === "BRL" && row.description === DESCRIPTION &&
    !!row.deposit_id === !!row.provider_request_id;
}
async function inspect(row: Row, deps: Dependencies, raw?: unknown): Promise<ChargeView> {
  if (!valid(row)) return { state: "unavailable" };
  const ids = { orderId: row.id, ...(row.deposit_id ? { depositId: row.deposit_id } : {}) };
  if (row.status === "paid" && row.paid_at) return { state: "paid", ...ids, paidAt: row.paid_at };
  if (row.status !== "pending") return { state: "closed", ...ids };
  if (!row.deposit_id || !row.provider_request_id) return { state: "reserved", ...ids };
  const result = raw ?? await deps.lookup(row.deposit_id);
  const assessment = assessPixDeposit({ orderId: row.id, depositId: row.deposit_id, requestId: row.provider_request_id, amountCents: AMOUNT }, result);
  if (assessment.outcome === "paid") return { state: "provider_paid_local_pending", ...ids };
  if (assessment.outcome !== "pending") return { state: "unavailable", ...ids };
  if (assessment.providerStatus !== "pending") return { state: "closed", ...ids };
  const envelope = result as Record<string, unknown>;
  const deposit = (envelope["deposit"] && typeof envelope["deposit"] === "object" ? envelope["deposit"] : envelope) as Record<string, unknown>;
  const code = deposit["pixCopyPasteCode"];
  const expiresAt = deposit["expiresAt"];
  const check = validatePixCopyPasteCode(code, AMOUNT);
  if (typeof code !== "string" || (check !== "valid_amount_embedded" && check !== "valid_dynamic_amount_external") ||
      typeof expiresAt !== "string" || !Number.isFinite(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.now()) {
    return { state: "pending", ...ids };
  }
  return { state: "pending", ...ids, pixCode: code, expiresAt };
}
/** Read-only on refresh. A POST may reserve exactly one row and invoke the provider
 * only if this invocation inserted it; ambiguous failures never initiate another
 * charge. No action in this function can mark a payment paid. */
export async function runPixHomologation(start: boolean, injected?: Dependencies): Promise<ChargeView> {
  try {
    const deps = injected ?? dependencies();
    const existing = await deps.read();
    if (existing) return await inspect(existing, deps);
    if (!start) return { state: "not_started" };
    const reserved = await deps.reserve();
    if (!reserved) {
      const winner = await deps.read();
      return winner ? await inspect(winner, deps) : { state: "unavailable" };
    }
    if (!valid(reserved) || reserved.status !== "pending" || reserved.deposit_id || reserved.provider_request_id) return { state: "unavailable" };
    try {
      const response = await deps.create({ amountCents: AMOUNT, description: DESCRIPTION, idempotencyKey: HOMOLOGATION_KEY });
      const deposit = response.deposit;
      if (!deposit.id || !deposit.requestId || deposit.amountCents !== AMOUNT || deposit.currency !== "BRL" || deposit.description !== DESCRIPTION) return { state: "reserved", orderId: reserved.id };
      if (!await deps.link(reserved, deposit.id, deposit.requestId)) return { state: "reserved", orderId: reserved.id };
      return await inspect({ ...reserved, deposit_id: deposit.id, provider_request_id: deposit.requestId }, deps, response);
    } catch (e) {
      // The provider may have accepted a timed-out request. Never issue an automatic second POST.
      const code = typeof e === "object" && e !== null && "status" in e && typeof e.status === "number" ? e.status : undefined;
      return { state: "reserved", orderId: reserved.id, ...(code ? { providerHttp: code } : {}) };
    }
  } catch { return { state: "unavailable" }; }
}
