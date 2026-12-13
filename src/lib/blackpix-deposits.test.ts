import { afterEach, describe, expect, it, vi } from "vitest";
import { BlackPixApiError, createPixDeposit, getBlackPixAccount, getPixDeposit } from "./blackpix-deposits.server";

import { pixCrc16 } from "./blackpix-pix-code.server";

const field = (tag: string, value: string) => tag + String(value.length).padStart(2, "0") + value;
const qrBase = "000201010212" + field("26", field("00", "br.gov.bcb.pix") + field("25", "pix.example.invalid/test")) + "5204000053039865406197.005802BR5905TESTE6005TESTE62070503***6304";
const validQr = qrBase + pixCrc16(qrBase);
const key = "3f1c2a4e-9b7d-4c61-8e2f-5a6b7c8d9e0f";
const deposit = {
  id: "PIX-test", requestId: key, status: "pending", amountCents: 19700,
  feeCents: 0, netAmountCents: 19700, currency: "BRL",
  pixCopyPasteCode: validQr, description: "Pagamento do pedido 123",
  createdAt: "2026-01-01T12:00:00.000Z",
  expiresAt: "2026-01-01T12:30:00.000Z", paidAt: null,
};
const original = process.env["BLACKPIX_API_KEY"];
afterEach(() => {
  if (original === undefined) delete process.env["BLACKPIX_API_KEY"];
  else process.env["BLACKPIX_API_KEY"] = original;
});
describe("BlackPix deposit client", () => {
  it("sends the documented payload and headers without exposing the API key in the body", async () => {
    process.env["BLACKPIX_API_KEY"] = "bpx_live_test_only";
    const fetcher = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ success: true, reused: false, deposit }));
    const result = await createPixDeposit({ amountCents: 19700, description: deposit.description, idempotencyKey: key }, fetcher as typeof fetch);
    expect(result.deposit.pixCopyPasteCode).toBe(validQr);
    expect(fetcher).toHaveBeenCalledOnce();
    const call = fetcher.mock.calls[0];
    if (!call?.[1]) throw new Error("Expected fetch request");
    const [url, init] = call;
    expect(url).toBe("https://blackpix.site/api/integrations/v1/deposits");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({ Authorization: "Bearer bpx_live_test_only", "Idempotency-Key": key, "Content-Type": "application/json" });
    expect(JSON.parse(init.body as string)).toEqual({ amountCents: 19700, description: deposit.description });
  });
  it("rejects an invalid QR response or a mismatch without returning a charge", async () => {
    process.env["BLACKPIX_API_KEY"] = "bpx_live_test_only";
    for (const bad of [{ ...deposit, pixCopyPasteCode: "invalid" }, { ...deposit, amountCents: 1 }, { ...deposit, description: "wrong" }]) {
      const fetcher = vi.fn(async () => Response.json({ success: true, reused: false, deposit: bad }));
      await expect(createPixDeposit({ amountCents: 19700, description: deposit.description, idempotencyKey: key }, fetcher as typeof fetch)).rejects.toThrow("Invalid or mismatching Pix charge");
    }
  });
  it("rejects invalid amounts and idempotency keys without making requests", async () => {
    const fetcher = vi.fn();
    await expect(createPixDeposit({ amountCents: 0, description: "Pedido", idempotencyKey: key }, fetcher as typeof fetch)).rejects.toThrow();
    await expect(createPixDeposit({ amountCents: 100, description: "Pedido", idempotencyKey: "not-uuid" }, fetcher as typeof fetch)).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("preserves HTTP errors for caller-managed idempotent retries", async () => {
    process.env["BLACKPIX_API_KEY"] = "bpx_live_test_only";
    const fetcher = vi.fn(async () => new Response(null, { status: 503 }));
    await expect(createPixDeposit({ amountCents: 19700, description: "Pedido", idempotencyKey: key }, fetcher as typeof fetch)).rejects.toMatchObject({ status: 503, name: "BlackPixApiError" });
  });
  it("queries the documented account endpoint with GET and no body", async () => {
    process.env["BLACKPIX_API_KEY"] = "bpx_live_test_only";
    const fetcher = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ account: { id: "test" } }));
    await getBlackPixAccount(fetcher as typeof fetch);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://blackpix.site/api/integrations/v1/account", expect.objectContaining({
      method: "GET", headers: { Authorization: "Bearer bpx_live_test_only" },
    }));
    expect(fetcher.mock.calls[0]?.[1]?.body).toBeUndefined();
    await expect(getBlackPixAccount(vi.fn(async () => new Response(null, { status: 401 })) as typeof fetch)).rejects.toMatchObject({ status: 401 });
    await expect(getBlackPixAccount(vi.fn(async () => new Response(null, { status: 204 })) as typeof fetch)).rejects.toMatchObject({ status: 204 });
  });
  it("queries a deposit using the documented route", async () => {
    process.env["BLACKPIX_API_KEY"] = "bpx_live_test_only";
    const fetcher = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ success: true, deposit }));
    await getPixDeposit("PIX-test", fetcher as typeof fetch);
    expect(fetcher.mock.calls[0]?.[0]).toBe("https://blackpix.site/api/integrations/v1/deposits/PIX-test");
  });
});
