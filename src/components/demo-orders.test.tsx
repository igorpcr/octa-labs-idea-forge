import { expect, it } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { addDemo, demoKey, DemoOrders } from "./demo-orders";
const row = { id: "pedido-a", at: 1000, cents: 10000, passed: 14, checks: 14 };
it("deduplicates retries and limits session records", () => {
  expect(addDemo([row], row)).toEqual([row]);
  expect(
    addDemo(
      Array.from({ length: 20 }, (_, i) => ({ ...row, id: String(i) })),
      row,
    ),
  ).toHaveLength(20);
});
it("isolates account data and hides diagnostics in customer view", () => {
  const client = new QueryClient();
  client.setQueryData(demoKey("a"), [row]);
  const view = (accountId: string, admin = false) =>
    renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <DemoOrders accountId={accountId} admin={admin} />
      </QueryClientProvider>,
    );
  expect(view("a")).toContain("pedido-a");
  expect(view("a")).not.toContain("14 de 14");
  expect(view("a", true)).toContain("14 de 14");
  expect(view("b")).not.toContain("pedido-a");
  client.clear();
  expect(view("a")).not.toContain("pedido-a");
});
