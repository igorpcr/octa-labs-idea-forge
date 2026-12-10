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
  it("acknowledges stored event even when reconciliation fails", async () => {
    const deps={store:vi.fn().mockResolvedValue(undefined),reconcile:vi.fn().mockRejectedValue(new Error("provider"))};
    expect((await receiveBlackPixNotification(req(),secret,deps)).status).toBe(200);
    expect(deps.store).toHaveBeenCalledBefore(deps.reconcile);
  });
  it("normalizes signature ordering for retry deduplication", async () => {
    const first=req(); const signature=first.headers.get("X-BlackPix-Signature")!;
    const second=new Request("https://example.test/webhook",{method:"POST",body:'{"event":"test"}',headers:{"X-BlackPix-Signature":signature.split(",").reverse().join(", ")}});
    const deps={store:vi.fn().mockResolvedValue(undefined),reconcile:vi.fn()};
    expect((await receiveBlackPixNotification(first,secret,deps)).status).toBe(200);
    expect((await receiveBlackPixNotification(second,secret,deps)).status).toBe(200);
    expect(deps.store.mock.calls[0][0]).toBe(deps.store.mock.calls[1][0]);
  });
});
