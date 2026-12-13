import { describe, expect, it, vi } from "vitest";
import { runAdminDemoCheckout } from "./demo-checkout-admin.server";
const user = "4ae57980-1111-4111-8111-000000000001";
const buyer = "4ae57980-2222-4222-8222-000000000002";
const key = "4ae57980-3333-4333-8333-000000000003";
const order = "4ae57980-4444-4444-8444-000000000004";
function fixture() {
  return {
    linkedBuyer: vi.fn(async (_user: string) => ({ data: { buyer_id: buyer }, error: null })),
    lookup: vi.fn(async (_params: Record<string, unknown>) => ({ data: [] as unknown[], error: null })),
    quote: vi.fn(async () => ({ data: { paymentAvailable: false, rates: [{ serviceId: 2, name: "SEDEX", priceCents: 1432 }] }, error: null })),
    create: vi.fn(async (_params: Record<string, unknown>) => ({ data: [{ order_id: order, created: true, total_cents: 11432 }], error: null })),
  };
}
describe("admin-only demo checkout cross-project", () => {
  it("blocks non-admin before reading anything", async () => {
    const d = fixture();
    expect((await runAdminDemoCheckout(false, user, key, d)).status).toBe(403);
    expect(d.linkedBuyer).not.toHaveBeenCalled();
    expect(d.create).not.toHaveBeenCalled();
  });
  it("rejects invalid keys before external requests", async () => {
    const d = fixture();
    expect((await runAdminDemoCheckout(true, user, "bad", d)).status).toBe(422);
    expect(d.linkedBuyer).not.toHaveBeenCalled();
  });
  it("rejects an unmapped admin without creating anything", async () => {
    const d = fixture();
    const linkedBuyer = vi.fn(async () => ({ data: null, error: null }));
    expect((await runAdminDemoCheckout(true, user, key, { ...d, linkedBuyer })).status).toBe(403);
    expect(d.lookup).not.toHaveBeenCalled();
    expect(d.create).not.toHaveBeenCalled();
  });
  it("quotes the fixed fictitious order, then returns the same stored total on retry without requoting", async () => {
    const d = fixture();
    const first = await runAdminDemoCheckout(true, user, key, d);
    expect(first).toEqual({status:200,orderId:order,created:true,totalCents:11432});
    expect(d.create).toHaveBeenCalledWith({p_buyer_id:buyer,p_idempotency_key:key,p_sku:"kit-pesquisa-bioquimica",p_quantity:1,p_shipping_service:"SEDEX",p_destination_cep:"30130110",p_shipping_cents:1432});
    d.lookup.mockResolvedValueOnce({ data: [{ order_id: order, total_cents: 11432 }], error: null });
    expect(await runAdminDemoCheckout(true, user, key, d)).toEqual({...first,created:false});
    expect(d.quote).toHaveBeenCalledTimes(1);
    expect(d.create).toHaveBeenCalledTimes(1);
  });
  it("never invents a shipping quote", async () => {
    const d = fixture();
    const quote = vi.fn(async () => ({ data: null, error: {} }));
    expect((await runAdminDemoCheckout(true, user, key, {...d,quote})).status).toBe(503);
    expect(d.create).not.toHaveBeenCalled();
  });
  it("rejects a response pretending payments are enabled", async () => {
    const d = fixture();
    const quote = vi.fn(async () => ({ data: { paymentAvailable: true, rates: [{serviceId:2,name:"SEDEX",priceCents:100}] }, error: null }));
    expect((await runAdminDemoCheckout(true,user,key,{...d,quote})).status).toBe(502);
    expect(d.create).not.toHaveBeenCalled();
  });
});
