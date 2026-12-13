import { describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { receiveBlackPixNotification } from "./blackpix-notification.server";

const secret = "test-only";
function req(body = '{"event":"test"}', valid = true, reverse = false) {
  const t = Math.floor(Date.now()/1000);
  const v1 = createHmac("sha256", valid ? secret : "wrong").update(t+"."+body).digest("hex");
  return new Request("https://example.test/webhook", {method:"POST",body,headers:{"X-BlackPix-Signature":reverse ? "v1="+v1+", t="+t : "t="+t+",v1="+v1}});
}
describe("live webhook handler contract (mocked storage/provider)", () => {
  it("rejects invalid signature before writes or reconciliation", async () => {
    const deps={store:vi.fn(),reconcile:vi.fn()};
    expect((await receiveBlackPixNotification(req(undefined,false),secret,deps)).status).toBe(401);
    expect(deps.store).not.toHaveBeenCalled();
    expect(deps.reconcile).not.toHaveBeenCalled();
  });
  it("rejects invalid payloads", async () => {
    const deps={store:vi.fn(),reconcile:vi.fn()};
    for (const body of ["not-json","[]","null"]) expect((await receiveBlackPixNotification(req(body),secret,deps)).status).toBe(400);
    expect(deps.store).not.toHaveBeenCalled();
  });
  it("returns 503 when durable storage fails", async () => {
    const deps={store:vi.fn().mockRejectedValue(new Error("unavailable")),reconcile:vi.fn()};
    expect((await receiveBlackPixNotification(req(),secret,deps)).status).toBe(503);
    expect(deps.reconcile).not.toHaveBeenCalled();
  });
  it("preserves stored event and requests retry when reconciliation fails", async () => {
    const deps={store:vi.fn().mockResolvedValue(undefined),reconcile:vi.fn().mockRejectedValue(new Error("provider"))};
    expect((await receiveBlackPixNotification(req(),secret,deps)).status).toBe(503);
    expect(deps.store).toHaveBeenCalledBefore(deps.reconcile);
  });
  it("stores a verified ping as processed without financial reconciliation", async () => {
    const body = '{"type":"ping","data":{"message":"test-only"}}';
    const deps = { store: vi.fn().mockResolvedValue(undefined), reconcile: vi.fn() };
    expect((await receiveBlackPixNotification(req(body), secret, deps)).status).toBe(200);
    expect(deps.store).toHaveBeenCalledWith(expect.any(String), JSON.parse(body), expect.any(String));
    expect(Number.isFinite(Date.parse(deps.store.mock.calls[0]?.[2] ?? ""))).toBe(true);
    expect(deps.reconcile).not.toHaveBeenCalled();
  });
  it("still fails closed for invalid ping signatures and unavailable storage", async () => {
    const body = '{"type":"ping"}';
    const deps = { store: vi.fn().mockRejectedValue(new Error("unavailable")), reconcile: vi.fn() };
    expect((await receiveBlackPixNotification(req(body, false), secret, deps)).status).toBe(401);
    expect(deps.store).not.toHaveBeenCalled();
    expect((await receiveBlackPixNotification(req(body), secret, deps)).status).toBe(503);
    expect(deps.reconcile).not.toHaveBeenCalled();
  });
  it("keeps other event types pending and reconciles them as before", async () => {
    const body = '{"type":"other"}';
    const deps = { store: vi.fn().mockResolvedValue(undefined), reconcile: vi.fn() };
    expect((await receiveBlackPixNotification(req(body), secret, deps)).status).toBe(200);
    expect(deps.store).toHaveBeenCalledWith(expect.any(String), JSON.parse(body), null);
    expect(deps.store).toHaveBeenCalledBefore(deps.reconcile);
  });
  it("normalizes signature ordering for retry deduplication", async () => {
    const first=req(); const signature=first.headers.get("X-BlackPix-Signature")!;
    const second=new Request("https://example.test/webhook",{method:"POST",body:'{"event":"test"}',headers:{"X-BlackPix-Signature":signature.split(",").reverse().join(", ")}});
    const deps={store:vi.fn().mockResolvedValue(undefined),reconcile:vi.fn()};
    expect((await receiveBlackPixNotification(first,secret,deps)).status).toBe(200);
    expect((await receiveBlackPixNotification(second,secret,deps)).status).toBe(200);
    expect(deps.store.mock.calls[0]?.[0]).toBe(deps.store.mock.calls[1]?.[0]);
  });
});
