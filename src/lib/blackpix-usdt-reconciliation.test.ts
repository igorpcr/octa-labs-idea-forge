import { describe, expect, it, vi } from "vitest";
import { BlackPixApiError, BlackPixCryptoReadError } from "./blackpix-deposits.server";
import { correlateUsdtNotifications, reconcileUsdtWithProvider, verifiedUsdtInboxIds, type UsdtInboxRow } from "./blackpix-usdt-reconciliation.server";
const at = "2026-01-01T12:00:00.000Z";
function event(kind: "created" | "paid", id = "one", overrides: Record<string, unknown> = {}, eventId = kind + "-" + id): UsdtInboxRow {
  return { received_at: at, event_payload: { id: eventId, type: "crypto_deposit." + kind, createdAt: at, data: { cryptoDeposit: {
    id, requestId: "request-" + id, asset: "USDT", network: "BEP20", address: kind === "paid" ? null : "0x" + "a".repeat(40),
    amountUsdt: "10.00", receivedUsdt: kind === "paid" ? "9.950000" : null, creditedUsdt: kind === "paid" ? "9.55" : null,
    status: kind === "paid" ? "paid" : "pending", confirmations: kind === "paid" ? 91 : 0, requiredConfirmations: 15,
    feePercent: 4, txHash: kind === "paid" ? "0x" + "b".repeat(64) : null, createdAt: at, paidAt: kind === "paid" ? at : null, ...overrides,
  } } } };
}
function depositAt(result: ReturnType<typeof correlateUsdtNotifications>, index: number) {
  const deposit = result.deposits[index];
  if (!deposit) throw new Error(`Expected deposit at index ${index}`);
  return deposit;
}
const providerData = (row: UsdtInboxRow) => (row.event_payload as {data:{cryptoDeposit:Record<string,unknown>}}).data.cryptoDeposit;
describe("independent USDT provider consultation", () => {
  it("independently verifies the paid event, retaining the difference and preventing duplicate requests", async () => {
    const paid = event("paid");
    const lookup = vi.fn(async () => ({success:true,deposit:{...providerData(paid),confirmations:100}}));
    const r = await reconcileUsdtWithProvider([event("created"),paid,paid],false,lookup);
    expect(lookup).toHaveBeenCalledExactlyOnceWith("one");
    expect(depositAt(r, 0)).toMatchObject({state:"review_required",difference:"0.050000",provider:{status:"matched",depositStatus:"paid",httpStatus:200}});
    expect(JSON.stringify(r)).not.toContain("request-one");
  });
  it("rejects false success, a different deposit, incorrect amount or transaction hash", async () => {
    const paid = event("paid");
    for (const raw of [
      {success:false,deposit:providerData(paid)}, {deposit:{...providerData(paid),id:"other"}}, 
      {deposit:{...providerData(paid),creditedUsdt:"9.56"}}, {deposit:{...providerData(paid),txHash:"0x"+"c".repeat(64)}},
    ]) {
      const r = await reconcileUsdtWithProvider([event("created"),paid],false,async()=>raw);
      expect(depositAt(r, 0).provider?.status).toBe("mismatch");
    }
  });
  it("reports an expired pending deposit and flags a paid API result without a paid notification", async () => {
    const row = event("created");
    const r = await reconcileUsdtWithProvider([row],false,async()=>({deposit:{...providerData(row),status:"expired",address:null}}));
    expect(depositAt(r, 0).provider).toMatchObject({status:"matched",depositStatus:"expired"});
    const paid = await reconcileUsdtWithProvider([row],false,async()=>({deposit:providerData(event("paid"))}));
    expect(depositAt(paid, 0).provider?.status).toBe("mismatch");
  });
  it("handles documented expiration and flags contradictory terminal events", async () => {
    const created = event("created");
    const expired: UsdtInboxRow = {received_at:at,event_payload:{id:"expired-one",type:"crypto_deposit.expired",createdAt:at,data:{cryptoDeposit:{...providerData(created),status:"expired",address:null}}}};
    const r = await reconcileUsdtWithProvider([created,expired],false,async()=>({deposit:providerData(expired)}));
    expect(depositAt(r, 0)).toMatchObject({state:"terminal_event_unverified",provider:{status:"matched",depositStatus:"expired"}});
    const conflict = correlateUsdtNotifications([created,expired,event("paid")]);
    expect(depositAt(conflict, 0).issues).toContain("conflicting_terminal_events");
  });
  it("returns only sanitized diagnostic categories and never paid on failed GETs", async () => {
    const rows = [event("created"), event("paid")];
    for (const [error, expected] of [
      [new BlackPixCryptoReadError("timeout"), {status:"unavailable",httpStatus:null,reason:"timeout"}],
      [new BlackPixCryptoReadError("redirect",302), {status:"unavailable",httpStatus:302,reason:"redirect"}],
      [new BlackPixCryptoReadError("invalid_response",200), {status:"unavailable",httpStatus:200,reason:"invalid_response"}],
      [new BlackPixApiError(401), {status:"rejected",httpStatus:401,reason:null}],
      [new BlackPixApiError(404), {status:"not_found",httpStatus:404,reason:null}],
      [new BlackPixApiError(503), {status:"unavailable",httpStatus:503,reason:null}],
      [new Error("private details"), {status:"unavailable",httpStatus:null,reason:"unknown"}],
    ] as const) {
      const r = await reconcileUsdtWithProvider(rows,false,async()=>{throw error;});
      expect(depositAt(r, 0).provider).toMatchObject({...expected,depositStatus:null});
      expect(depositAt(r, 0).state).toBe("review_required");
      expect(JSON.stringify(r)).not.toContain("private details");
    }
  });
  it("never queries conflicted evidence or claims a success on provider failure", async () => {
    const lookup = vi.fn(async()=>{throw new Error("network");});
    const first = await reconcileUsdtWithProvider([event("created"),event("paid","one",{requestId:"mismatch"})],false,lookup);
    expect(depositAt(first, 0).provider?.status).toBe("not_checked");
    expect(lookup).not.toHaveBeenCalled();
    const next = await reconcileUsdtWithProvider([event("created")],false,lookup);
    expect(depositAt(next, 0).provider?.status).toBe("unavailable");
  });
});
describe("USDT inbox evidence", () => {
  it("matches out-of-order signed notifications and preserves micro-unit discrepancy", () => {
    const r = correlateUsdtNotifications([event("paid"), event("created", "two", {amountUsdt:"1"}), event("created")]);
    expect(r.deposits).toHaveLength(2);
    expect(depositAt(r, 0)).toMatchObject({state:"review_required",requested:"10.000000",received:"9.950000",credited:"9.550000",difference:"0.050000",issues:["amount_difference"]});
    expect(depositAt(r, 1)).toMatchObject({state:"awaiting_payment",requested:"1.000000",credited:null});
    expect(JSON.stringify(r)).not.toContain("request-one");
    expect(JSON.stringify(r)).not.toContain("0xbb");
  });
  it("does not count a repeat or an equivalent settlement notification as another deposit", () => {
    const paid = event("paid", "one", {receivedUsdt:"10.00"});
    const r = correlateUsdtNotifications([event("created"),paid,paid,event("paid","one",{receivedUsdt:"10.000000",confirmations:100},"retry-other")]);
    expect(r.duplicateEvents).toBe(2);
    expect(r.deposits).toHaveLength(1);
    expect(depositAt(r, 0)).toMatchObject({state:"paid_event_unverified",confirmations:100});
  });
  it("flags shared transaction hashes and inconsistent immutable identity", () => {
    const r = correlateUsdtNotifications([event("created"),event("paid","one",{requestId:"mismatch"}),event("created","two"),event("paid","two")]);
    expect(depositAt(r, 0).issues).toEqual(expect.arrayContaining(["identity_mismatch","shared_transaction"]));
    expect(depositAt(r, 1).issues).toContain("shared_transaction");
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
    expect(depositAt(r, 0).issues).toEqual(expect.arrayContaining(["missing_creation","missing_confirmations"]));
  });
  it("does not accept conflicting event identifiers or paid amounts", () => {
    const r = correlateUsdtNotifications([event("created"),event("paid"),event("paid","one",{receivedUsdt:"10.00"})]);
    expect(depositAt(r, 0).issues).toEqual(expect.arrayContaining(["conflicting_event_id","conflicting_paid_events"]));
    expect(depositAt(r, 0).credited).toBeNull();
  });
});

describe("verified USDT inbox processing (no financial credit)", () => {
  const first = "00000000-0000-4000-8000-000000000001", second = "00000000-0000-4000-8000-000000000002",
    third = "00000000-0000-4000-8000-000000000003", fourth = "00000000-0000-4000-8000-000000000004";
  const created = {...event("created"), id:first, processed_at:null};
  const expired: UsdtInboxRow = {id:second,processed_at:null,received_at:at,event_payload:{id:"expired-one",type:"crypto_deposit.expired",createdAt:at,data:{cryptoDeposit:{...providerData(created),status:"expired",address:null}}}};
  const paidCreated = {...event("created","two"),id:third,processed_at:null};
  const paid = {...event("paid","two"),id:fourth,processed_at:null};
  const rows = [created,expired,paidCreated,paid];
  const lookup = async (id:string) => ({deposit:providerData(id==="one"?expired:paid)});
  it("closes only confirmed terminal events and preserves amount differences", async () => {
    const result = await reconcileUsdtWithProvider(rows,false,lookup);
    expect(verifiedUsdtInboxIds(rows,result)).toEqual([first,second]);
    expect(verifiedUsdtInboxIds([{...created,processed_at:at},{...expired,processed_at:at},paidCreated,paid],result)).toEqual([]);
    expect(depositAt(result, 1).issues).toContain("amount_difference");
  });
  it("never closes partial history, invalid events, provider failure or unconfirmed status", async () => {
    const truncated = await reconcileUsdtWithProvider(rows,true,lookup);
    expect(verifiedUsdtInboxIds(rows,truncated)).toEqual([]);
    const unavailable = await reconcileUsdtWithProvider(rows,false,async()=>{throw new Error("network");});
    expect(verifiedUsdtInboxIds(rows,unavailable)).toEqual([]);
    const onlyCreated = await reconcileUsdtWithProvider([created],false,async()=>({deposit:providerData(created)}));
    expect(verifiedUsdtInboxIds([created],onlyCreated)).toEqual([]);
    const invalid = await reconcileUsdtWithProvider([...rows,{received_at:at,event_payload:{}}],false,lookup);
    expect(verifiedUsdtInboxIds(rows,invalid)).toEqual([]);
  });
});
