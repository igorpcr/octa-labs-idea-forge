import { act, renderHook, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CartProvider, useCart } from "./cart-context";
import { DeliveryPage } from "./checkout";

vi.mock("@/routes/index", () => ({ ImportedHeader: () => null, ImportedFooter: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@tanstack/react-router", () => ({ Link: () => null, useNavigate: () => vi.fn() }));
const rate = {
  serviceId: 2,
  name: "SEDEX",
  carrier: "Correios",
  priceCents: 1432,
  deliveryDays: 1,
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});
function setup() {
  sessionStorage.setItem(
    "octa-draft-cart",
    JSON.stringify([{ id: "demo", name: "Demo", image: "/demo", quantity: 1, pixCents: 10000 }]),
  );
  render(
    <CartProvider>
      <DeliveryPage />
    </CartProvider>,
  );
  const cep = screen.getByLabelText("CEP");
  fireEvent.change(cep, { target: { value: "30130-110" } });
  fireEvent.click(screen.getByText("Calcular frete"));
  return cep;
}
it("preserves a newly chosen quote on first save and drops it for another destination", () => {
  const { result } = renderHook(() => useCart(), { wrapper: CartProvider });
  act(() => {
    result.current.setSelectedShipping({ ...rate, destinationCep: "30130110" });
    result.current.setDelivery({ ...result.current.delivery, cep: "30130-110" });
  });
  expect(result.current.selectedShipping?.priceCents).toBe(1432);
  act(() => result.current.setDelivery({ ...result.current.delivery, cep: "33239-210" }));
  expect(result.current.selectedShipping).toBeNull();
});
it("ignores a late quote after changing CEP", async () => {
  let resolve!: (response: Response) => void;
  const pending = new Promise<Response>((done) => {
    resolve = done;
  });
  vi.stubGlobal(
    "fetch",
    vi.fn(() => pending),
  );
  const cep = setup();
  fireEvent.change(cep, { target: { value: "33239-210" } });
  await act(async () => resolve(Response.json({ rates: [rate] })));
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByText("Calcular frete")).toBeEnabled();
});
it("shows a fallback when the provider returns no rates", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ rates: [] })),
  );
  setup();
  expect(await screen.findByRole("alert")).toHaveTextContent("Cotação indisponível");
});
