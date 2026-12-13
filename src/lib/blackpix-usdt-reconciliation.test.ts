import { describe, expect, it } from "vitest";
import { correlateUsdtNotifications, type UsdtInboxRow } from "./blackpix-usdt-reconciliation.server";
const at = "2026-01-01T12:00:00.000Z";
function event(kind: "created" | "paid", id = "one", overrides: Record<string, unknown> = {}, eventId = kind + "-" + id): UsdtInboxRow {
  return { received_at: at, event_payload: { id: eventId, type: "crypto_deposit." + kind, createdAt: at, data: { cryptoDeposit: {
    id, requestId: "request-" + id, asset: "USDT", network: "BEP20", address: kind === "paid" ? null : "0x" + "a".repeat(40),
    amountUsdt: "10.00", receivedUsdt: kind === "paid" ? "9.950000" : null, creditedUsdt: kind === "paid" ? "9.55" : null,
    status: kind === "paid" ? "paid" : "pending", confirmations: kind === "paid" ? 91 : 0, requiredConfirmations: 15,
    feePercent: 4, txHash: kind === "paid" ? "0x" + "b".repeat(64) : null, createdAt: at, paidAt: kind === "paid" ? at : null, ...overrides,
  } } } };
}
describe("USDT inbox evidence", () => {
  it("matches out-of-order signed notifications and preserves micro-unit discrepancy", () => {
    const r = correlateUsdtNotifications([event("paid"), event("created", "two", {amountUsdt:"1"}), event("created")]);
    expect(r.deposits).toHaveLength(2);
    expect(r.deposits[0]).toMatchObject({state:"review_required",requested:"10.000000",received:"9.950000",credited:"9.550000",difference:"0.050000",issues:["amount_difference"]});
    expect(r.deposits[1]).toMatchObject({state:"awaiting_payment",requested:"1.000000",credited:null});
    expect(JSON.stringify(r)).not.toContain("request-one");
    expect(JSON.stringify(r)).not.toContain("0xbb");
  });
  it("does not count a repeat or an equivalent settlement notification as another deposit", () => {
    const paid = event("paid", "one", {receivedUsdt:"10.00"});
    const r = correlateUsdtNotifications([event("created"),paid,paid,event("paid","one",{receivedUsdt:"10.000000",confirmations:100},"retry-other")]);
    expect(r.duplicateEvents).toBe(2);
    expect(r.deposits).toHaveLength(1);
    expect(r.deposits[0]).toMatchObject({state:"paid_event_unverified",confirmations:100});
  });
  it("flags shared transaction hashes and inconsistent immutable identity", () => {
    const r = correlateUsdtNotifications([event("created"),event("paid","one",{requestId:"mismatch"}),event("created","two"),event("paid","two")]);
    expect(r.deposits[0].issues).toEqual(expect.arrayContaining(["identity_mismatch","shared_transaction"]));
    expect(r.deposits[1].issues).toContain("shared_transaction");
    expect(r.deposits.every(d => d.received === null)).toBe(true);
  });
  it("flags a reused request across deposits", () => {
    const r = correlateUsdtNotifications([event("created"),event("created","two",{requestId:"request-one"})]);
    expect(r.deposits.every(d => d.issues.includes("shared_request") && d.state === "review_required")).toBe(true);
  });
  it("flags incomplete, invalid and unsupported records", () => {
    const r = correlateUsdtNotifications([event("paid","one",{confirmations:3}),event("created","bad",{network:"TRC20"}),event("created","bad2",{amountUsdt:"4e2"})], true);
    expect(r.invalidEvents).toBe(2);
    expect(r.truncated).toBe(true);
    expect(r.deposits[0].issues).toEqual(expect.arrayContaining(["missing_creation","missing_confirmations"]));
  });
  it("does not accept conflicting event identifiers or paid amounts", () => {
    const r = correlateUsdtNotifications([event("created"),event("paid"),event("paid","one",{receivedUsdt:"10.00"})]);
    expect(r.deposits[0].issues).toEqual(expect.arrayContaining(["conflicting_event_id","conflicting_paid_events"]));
    expect(r.deposits[0].credited).toBeNull();
  });
});
