import { describe, expect, it, vi } from "vitest";
import { HOMOLOGATION_KEY, runPixHomologation } from "./blackpix-homologation.server";
import { pixCrc16 } from "./blackpix-pix-code.server";

const tlv = (tag: string, value: string) => tag + String(value.length).padStart(2, "0") + value;
const body = "000201010212" + tlv("26", tlv("00", "br.gov.bcb.pix") + tlv("25", "pix.example.invalid/test")) + "52040000530398654041.005802BR5905TESTE6005TESTE62070503***6304";
const code = body + pixCrc16(body);
const description = "Homologacao PIX OCTA - teste sem venda";
const sample = { id: "test-order", status: "pending", amount_cents: 100, currency: "BRL", description,
  idempotency_key: HOMOLOGATION_KEY, deposit_id: null as string | null, provider_request_id: null as string | null, paid_at: null as string | null };
const deposit = { id:"fixture-deposit", requestId:"fixture-request", status:"pending", amountCents:100, currency:"BRL" as const,
  description, pixCopyPasteCode:code, feeCents:0,netAmountCents:100, createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+60000).toISOString(),paidAt:null };
function fixture() {
  let row: typeof sample | null = null;
  const create = vi.fn(async () => ({ success:true as const, reused:false, deposit }));
  const lookup = vi.fn(async () => ({ success:true, deposit }));
  const reserve = vi.fn(async () => {
    if (row) return null;
    row = {...sample};
    return {...row};
  });
  const read = async () => row ? {...row} : null;
  const link = vi.fn(async (_r: typeof sample, depositId: string, requestId: string) => {
    if (!row || row.deposit_id) return false;
    row = {...row, deposit_id:depositId, provider_request_id:requestId}; return true;
  });
  return { create,lookup,reserve,read,link,markPaid: () => { if (row) row = {...row,status:"paid",paid_at:"2026-12-13T15:00:00Z"}; } };
}
describe("one isolated real-charge entry point (all providers mocked)", () => {
  it("read-only status does not create a reservation or make a provider request", async () => {
    const deps = fixture();
    expect(await runPixHomologation(false,deps)).toEqual({state:"not_started"});
    expect(deps.reserve).not.toHaveBeenCalled(); expect(deps.create).not.toHaveBeenCalled();
  });
  it("concurrent starts produce only one provider request and repeated clicks only read", async () => {
    const deps = fixture();
    await Promise.all([runPixHomologation(true,deps),runPixHomologation(true,deps)]);
    expect(deps.create).toHaveBeenCalledExactlyOnceWith({amountCents:100, description, idempotencyKey:HOMOLOGATION_KEY});
    expect(deps.link).toHaveBeenCalledOnce();
    expect(await runPixHomologation(true,deps)).toMatchObject({state:"pending",pixCode:code,depositId:deposit.id});
    expect(deps.create).toHaveBeenCalledOnce();
    deps.markPaid();
    expect(await runPixHomologation(false,deps)).toMatchObject({state:"paid",paidAt:"2026-12-13T15:00:00Z"});
    expect(deps.create).toHaveBeenCalledOnce();
  });
  it("an ambiguous provider error never creates a second payment request", async () => {
    const deps = fixture();
    deps.create.mockRejectedValueOnce(new Error("timeout"));
    expect(await runPixHomologation(true,deps)).toMatchObject({state:"reserved"});
    expect(await runPixHomologation(true,deps)).toMatchObject({state:"reserved"});
    expect(deps.create).toHaveBeenCalledOnce(); expect(deps.link).not.toHaveBeenCalled();
  });
});
