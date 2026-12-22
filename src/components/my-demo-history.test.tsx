import { expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { historySchema, MyDemoHistory } from "./my-demo-history";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));
const row = {
  id: crypto.randomUUID(),
  created_at: "2026-12-15T13:30:00+00:00",
  status: "shipping_pending",
  subtotal_cents: 10000,
  units: 1,
};
it("limits history to the permitted fields and 20 rows", () => {
  expect(historySchema.parse([row])).toEqual([row]);
  for (const data of [
    [{ ...row, buyer_id: "other" }],
    [{ ...row, status: "paid" }],
    Array(21).fill(row),
  ])
    expect(historySchema.safeParse(data).success).toBe(false);
});
it("keeps previous results hidden when MFA is lost", () => {
  const client = new QueryClient();
  client.setQueryData(["my-demo-history", "a"], [row]);
  const view = (verified: boolean) =>
    renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <MyDemoHistory accountId="a" verified={verified} />
      </QueryClientProvider>,
    );
  expect(view(true)).toContain(row.id);
  expect(view(false)).not.toContain(row.id);
  client.clear();
});

it("accepts mixed checkout and legacy history without exposing the destination", () => {
  const mixed = [row, ...["documentation_pending","documentation_received","reviewed","cancelled"].map(status => ({
    ...row, id: crypto.randomUUID(), status, units: 3,
  }))];
  expect(historySchema.parse(mixed)).toEqual(mixed);
  expect(historySchema.safeParse([{ ...mixed[1], destination_cep: "00000000" }]).success).toBe(false);
});
