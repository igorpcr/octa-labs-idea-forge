import { webcrypto } from "node:crypto";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PaymentPage, simulationKey } from "./checkout";
import { safeAuthDestination } from "@/lib/octa-auth";
const m = vi.hoisted(() => ({ invoke: vi.fn(), session: vi.fn(), user: "a" }));
vi.mock("@/routes/index", () => ({ ImportedHeader: () => null, ImportedFooter: () => null }));
vi.mock("../../docs/catalog-mapping-review.json", () => ({ default: { products: [{displayTitle:"Demo",serverSku:"test"}] } }));
vi.mock("@/components/auth-context", () => ({ useAccount: () => ({user:m.user ? {id:m.user}:null}) }));
vi.mock("@/components/cart-context", () => ({ useCart: () => ({ ready:true,
  items:[{id:"test",name:"Demo",quantity:2,pixCents:100}],
  delivery:{name:"Demo",email:"demo@example.invalid",phone:"0000000000",cep:"00000-000",street:"A",number:"1",city:"B",district:"C",state:"MG"}
}) }));
vi.mock("@/integrations/supabase/client", () => ({supabase:{auth:{getSession:m.session},functions:{invoke:m.invoke}}}));
vi.mock("@tanstack/react-router", () => ({ Link: ({children}:{children:string}) => <span>{children}</span> }));
const data={simulation:true,created:true,orderId:"12345678-1234-4321-8123-123456789012",paymentAvailable:false,shippingStatus:"manual_review",documentationStatus:"pending",totalCents:200};
beforeEach(()=>{
  vi.stubGlobal("crypto",webcrypto);
  m.user="a";
  m.session.mockResolvedValue({data:{session:{user:{id:"a"},access_token:"mock"}}});
  m.invoke.mockReset();
});
afterEach(()=>{cleanup();sessionStorage.clear();vi.unstubAllGlobals()});
const submit=()=>fireEvent.click(screen.getByText("Registrar pedido simulado"));
it("reuses the key after a lost response, remount and repeat submit",async()=>{
  m.invoke.mockRejectedValueOnce(new Error("timeout")).mockResolvedValue({data:{...data,created:false}});
  const view=render(<PaymentPage/>);
  expect(screen.getByText("Gerar Pix").closest("button")).toBeDisabled();
  submit();
  await screen.findByRole("alert");
  view.unmount();
  render(<PaymentPage/>);
  submit();
  await screen.findByText(data.orderId);
  expect(m.invoke).toHaveBeenCalledTimes(2);
  expect(m.invoke.mock.calls[0]).toEqual(m.invoke.mock.calls[1]);
  expect(m.invoke.mock.calls[0]?.[1].body).toEqual({destinationCep:"00000000",items:[{sku:"test",quantity:2}],idempotencyKey:expect.any(String)});
  expect(screen.getByText(/já registrada/)).toBeInTheDocument();
});
it("shows a new simulation and drops it after switching accounts",async()=>{
  m.invoke.mockResolvedValue({data});
  const view=render(<PaymentPage/>);
  submit();
  await screen.findByText(data.orderId);
  m.user="b";
  view.rerender(<PaymentPage/>);
  expect(screen.queryByText(data.orderId)).toBeNull();
  submit();
  await screen.findByRole("alert");
  expect(m.invoke).toHaveBeenCalledTimes(1);
});
it("does not accept a payment-enabled response",async()=>{
  m.invoke.mockResolvedValue({data:{...data,paymentAvailable:true}});
  render(<PaymentPage/>);submit();
  await screen.findByRole("alert");
  expect(screen.queryByText(data.orderId)).toBeNull();
});
it("keeps the route local and requires login",()=>{
  m.user=""; render(<PaymentPage/>);
  expect(screen.getByText("Acessar minha conta")).toBeInTheDocument();
  expect(safeAuthDestination("/finalizar/pagamento")).toBe("/finalizar/pagamento");
  expect(safeAuthDestination("//example.invalid")).toBe("/");
});
it("separates retries by account, destination and quantities",async()=>{
  const items=[{sku:"one",quantity:1},{sku:"two",quantity:2}];
  const key=await simulationKey("a","00000000",items);
  expect(await simulationKey("a","00000000",[...items].reverse())).toBe(key);
  expect(await simulationKey("b","00000000",items)).not.toBe(key);
  expect(await simulationKey("a","11111111",items)).not.toBe(key);
  expect(await simulationKey("a","00000000",items.map(i=>({...i,quantity:3})))).not.toBe(key);
});

it("keeps the coupon scoped to a distinct retry key",async()=>{
 const items=[{sku:"test",quantity:2}];
 const base=await simulationKey("a","00000000",items);
 const key=await simulationKey("a","00000000",items,"TESTE");
 expect(key).not.toBe(base);
 expect(await simulationKey("a","00000000",items,"TESTE")).toBe(key);
});