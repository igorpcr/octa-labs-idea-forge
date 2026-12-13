import { createHmac } from "node:crypto";
import { describe, it, expect, vi } from "vitest";
import { receiveBlackPixNotification } from "./blackpix-notification.server";
const secret = "synthetic-test-secret";
function request(type: string, valid = true) {
  const body = JSON.stringify({type, id:"synthetic-event"});
  const stamp = Math.floor(Date.now() / 1000);
  const digest = createHmac("sha256", valid ? secret : "wrong").update(stamp + "." + body).digest("hex");
  return new Request("https://example.test/api/public/blackpix-webhook", {method:"POST",body,headers:{"X-BlackPix-Signature":"t="+stamp+",v1="+digest}});
}
describe("isolates crypto deposit webhook from PIX reconciliation", () => {
  it.each(["crypto_deposit.created","crypto_deposit.paid","crypto_deposit.expired"])("stores %s pending without PIX side effects", async type => {
    const store = vi.fn().mockResolvedValue(undefined), reconcile = vi.fn();
    const result = await receiveBlackPixNotification(request(type),secret,{store,reconcile});
    expect(result.status).toBe(200);
    expect(store).toHaveBeenCalledExactlyOnceWith(expect.any(String),{type,id:"synthetic-event"},null);
    expect(reconcile).not.toHaveBeenCalled();
  });
  it("does not acknowledge a storage failure or accept invalid signatures", async () => {
    const store = vi.fn().mockRejectedValue(new Error("test")), reconcile = vi.fn();
    expect((await receiveBlackPixNotification(request("crypto_deposit.paid"),secret,{store,reconcile})).status).toBe(503);
    expect((await receiveBlackPixNotification(request("crypto_deposit.paid",false),secret,{store,reconcile})).status).toBe(401);
    expect(store).toHaveBeenCalledOnce();
    expect(reconcile).not.toHaveBeenCalled();
  });
  it("preserves non-crypto dispatch", async () => {
    const store = vi.fn().mockResolvedValue(undefined), reconcile = vi.fn().mockResolvedValue(undefined);
    expect((await receiveBlackPixNotification(request("deposit.paid"),secret,{store,reconcile})).status).toBe(200);
    expect(reconcile).toHaveBeenCalledOnce();
  });
});
