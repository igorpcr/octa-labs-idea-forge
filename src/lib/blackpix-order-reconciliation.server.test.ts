import { describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { receiveBlackPixNotification } from "./blackpix-notification.server";
import { reconcileStoredPixOrder } from "./blackpix-order-reconciliation.server";
import { assessPixDeposit } from "./blackpix-reconciliation.server";
import type { getBlackPixSupabaseAdmin } from "./blackpix-supabase.server";

const id = "abccdef0-1234-4567-8abc-123456789abc";
const pending = { id, status: "pending", amount_cents: 100, deposit_id: "deposit-test", provider_request_id: "request-test" };
const paid = { id: "deposit-test", requestId: "request-test", amountCents: 100, currency: "BRL", status: "paid", paidAt: "2026-12-13T12:00:00Z" };
const secret = "test-only";
const request = (body: string, t: number) => new Request("https://example.invalid/webhook", { method: "POST", body,
  headers: { "X-BlackPix-Signature": "t=" + t + ",v1=" + createHmac("sha256", secret).update(t + "." + body).digest("hex") } });
function fakeDb() {
  let row = { ...pending };
  const rpc = vi.fn(async () => {
    if (row.status !== "pending") return { data: false, error: null };
    row = { ...row, status: "paid" };
    return { data: true, error: null };
  });
  const from = vi.fn(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { ...row }, error: null }) }) }) }));
  return { db: { from, rpc } as unknown as ReturnType<typeof getBlackPixSupabaseAdmin>, rpc, status: () => row.status };
}
describe("Isolated signed financial-notification reconciliation (no real provider or payments)", () => {
  it("stores signed deliveries, transitions only after provider verification and deduplicates concurrent confirmation", async () => {
    const { db, rpc, status } = fakeDb();
    const inbox = new Set<string>();
    const outcomes: string[] = [];
    const reconcile = vi.fn(async (charge: Parameters<typeof assessPixDeposit>[0]) => assessPixDeposit(charge, paid));
    const deps = {
      store: async (digest: string) => { inbox.add(digest); },
      reconcile: async () => { outcomes.push((await reconcileStoredPixOrder(id, { db, reconcile })).outcome); },
    };
    const t = Math.floor(Date.now() / 1000);
    const body = '{"type":"fixture-only"}';
    const [first, second] = await Promise.all([
      receiveBlackPixNotification(request(body, t), secret, deps),
      receiveBlackPixNotification(request(body, t), secret, deps),
    ]);
    expect([first.status, second.status]).toEqual([200, 200]);
    expect(inbox.size).toBe(1);
    expect(outcomes.sort()).toEqual(["already_paid", "paid"]);
    expect(status()).toBe("paid");
    expect(rpc).toHaveBeenCalledWith("confirm_octa_pix_order", {
      p_order_id: id, p_deposit_id: "deposit-test", p_request_id: "request-test", p_amount_cents: 100, p_paid_at: paid.paidAt,
    });
    const calls = rpc.mock.calls.length;
    expect((await receiveBlackPixNotification(request(body, t+1), secret, deps)).status).toBe(200);
    expect(rpc.mock.calls.length).toBe(calls);
  });
  it("does not confirm a payment with incorrect amount, provider identity, or pending status", async () => {
    for (const response of [{ ...paid, amountCents: 99 }, { ...paid, requestId: "different" }, { ...paid, status: "pending" }]) {
      const { db, rpc, status } = fakeDb();
      const reconcile = vi.fn(async (charge: Parameters<typeof assessPixDeposit>[0]) => assessPixDeposit(charge, response));
      const result = await reconcileStoredPixOrder(id, { db, reconcile });
      expect(["mismatch", "pending"]).toContain(result.outcome);
      expect(status()).toBe("pending");
      expect(rpc).not.toHaveBeenCalled();
    }
  });
});
