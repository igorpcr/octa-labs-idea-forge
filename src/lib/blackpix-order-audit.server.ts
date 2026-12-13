import { getBlackPixSupabaseAdmin } from "./blackpix-supabase.server";
import { getPixDeposit } from "./blackpix-deposits.server";
import { assessPixDeposit } from "./blackpix-reconciliation.server";
import { validatePixCopyPasteCode } from "./blackpix-pix-code.server";

/** Read-only verification of an existing, linked deposit. Return only sanitized outcomes. */
export async function auditBlackPixOrder(depositId: string, deps: {
  db?: ReturnType<typeof getBlackPixSupabaseAdmin>; lookup?: typeof getPixDeposit;
} = {}) {
  try {
    const db = deps.db ?? getBlackPixSupabaseAdmin();
    const { data: order, error } = await db.from("octa_pix_orders")
      .select("id,status,amount_cents,currency,deposit_id,provider_request_id")
      .eq("deposit_id", depositId).maybeSingle();
    if (error) return { state: "unavailable" as const };
    if (!order) return { state: "not_linked" as const };
    if (order.currency !== "BRL" || !order.provider_request_id || !Number.isSafeInteger(order.amount_cents) ||
        order.amount_cents <= 0) return { state: "unavailable" as const };
    const raw = await (deps.lookup ?? getPixDeposit)(depositId);
    const envelope = raw && typeof raw === "object" ? raw as Record<string, unknown> : null;
    const deposit = envelope?.["deposit"] && typeof envelope["deposit"] === "object" ? envelope["deposit"] as Record<string, unknown> : envelope;
    const outcome = assessPixDeposit({ orderId: order.id, depositId, requestId: order.provider_request_id, amountCents: order.amount_cents }, raw).outcome;
    const qr = deposit?.["pixCopyPasteCode"] === undefined ? "not_returned" as const :
      validatePixCopyPasteCode(deposit["pixCopyPasteCode"], order.amount_cents);
    return { state: "checked" as const, orderStatus: String(order.status), amountCents: Number(order.amount_cents), providerOutcome: outcome, qr };
  } catch { return { state: "unavailable" as const }; }
}
