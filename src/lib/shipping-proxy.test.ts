import { afterEach, expect, it, vi } from "vitest";
import { Route } from "../routes/api/public/superfrete-quote";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));
const rate = {
  serviceId: 2,
  name: "SEDEX",
  carrier: "Correios",
  priceCents: 1432,
  deliveryDays: 1,
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
async function quote(data: unknown) {
  vi.stubEnv("SUPABASE_URL", "https://demo.supabase.co");
  vi.stubEnv("OCTA_SUPABASE_FUNCTION_JWT", "test-only");
  vi.stubEnv(
    "OCTA_TRUSTED_CATALOG_JSON",
    JSON.stringify([{ id: "demo", name: "Demo", priceCents: 10000, enabled: true }]),
  );
  vi.stubEnv("OCTA_SHIPPING_ELIGIBLE_SKUS_JSON", '["demo"]');
  const upstream = vi.fn(async () => Response.json(data));
  vi.stubGlobal("fetch", upstream);
  const request = new Request("https://demo.example/api/public/superfrete-quote", {
    method: "POST",
    headers: { origin: "https://demo.example", "Content-Type": "application/json" },
    body: JSON.stringify({ destinationCep: "30130-110", items: [{ id: "demo", quantity: 1 }] }),
  });
  const { server } = Route.options as unknown as {
    server: { handlers: { POST: (input: { request: Request }) => Promise<Response> } };
  };
  const response = await server.handlers.POST({ request });
  expect(upstream).toHaveBeenCalledWith(
    new URL("https://demo.supabase.co/functions/v1/octa-superfrete-quote"),
    expect.objectContaining({
      redirect: "error",
      body: JSON.stringify({ destinationCep: "30130110", eligible: true }),
    }),
  );
  return response;
}
it("exposes only public fields and recomputes the total", async () => {
  const response = await quote({
    paymentAvailable: false,
    rates: [{ ...rate, internal: "private", totalCents: 1 }],
  });
  expect(await response.json()).toEqual({
    paymentAvailable: false,
    currency: "BRL",
    subtotalCents: 10000,
    rates: [{ ...rate, totalCents: 11432 }],
  });
});
it.each([
  { paymentAvailable: true, rates: [rate] },
  { paymentAvailable: false, rates: [] },
  { paymentAvailable: false, rates: [{ ...rate, priceCents: Number.MAX_SAFE_INTEGER }] },
])("rejects unusable quotes %#", async (data) => {
  expect((await quote(data)).status).toBe(502);
});
