import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccountPassword } from "./account-password";
const m = vi.hoisted(() => ({
  getUser: vi.fn(),
  updateUser: vi.fn(),
  clearRecovery: vi.fn(),
  recovery: false,
}));
vi.mock("./auth-context", () => ({
  useAccount: () => ({ ...m, user: { id: "a", email: "test@example.invalid" } }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: m } }));
vi.mock("@tanstack/react-router", () => ({ Link: () => null }));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  m.recovery = false;
});
function submit() {
  for (const label of ["Nova senha", "Confirmar nova senha"]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: "example-test-only" } });
  }
  fireEvent.click(screen.getByText("Salvar nova senha"));
}
it.each([true, false])("updates the verified account, recovery=%s", async (recovery) => {
  m.recovery = recovery;
  m.getUser.mockResolvedValue({ data: { user: { id: "a" } } });
  m.updateUser.mockResolvedValue({ error: null });
  render(<AccountPassword accountId="a" requireRecovery={recovery} />);
  submit();
  await screen.findByText("Senha atualizada.");
  expect(m.updateUser).toHaveBeenCalledTimes(1);
  expect(m.clearRecovery).toHaveBeenCalledOnce();
});
it("rejects a link without recovery", () => {
  render(<AccountPassword accountId="a" requireRecovery />);
  expect(screen.queryByLabelText("Nova senha")).toBeNull();
});
it("blocks a different session before updating", async () => {
  m.getUser.mockResolvedValue({ data: { user: { id: "b" } } });
  render(<AccountPassword accountId="a" requireRecovery={false} />);
  submit();
  await screen.findByText(/A sessão mudou/);
  expect(m.updateUser).not.toHaveBeenCalled();
});
