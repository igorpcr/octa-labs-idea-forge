import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminMfaPanel } from "./admin-mfa-panel";

const mocks = vi.hoisted(() => ({
  list: vi.fn(), enroll: vi.fn(), challenge: vi.fn(), verify: vi.fn(), unenroll: vi.fn(), session: vi.fn(),
}));
vi.mock("@/components/auth-context", () => ({ useAccount: () => ({ user: { id: "admin" } }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: {
  getSession: mocks.session,
  mfa: { listFactors: mocks.list, enroll: mocks.enroll, challenge: mocks.challenge, verify: mocks.verify, unenroll: mocks.unenroll },
} } }));
const verified = { id: "verified-factor", factor_type: "totp", status: "verified" };
const empty = { data: { all: [], totp: [] }, error: null };
beforeEach(() => {
  vi.resetAllMocks();
  mocks.list.mockResolvedValue(empty);
  mocks.session.mockResolvedValue({ data: { session: { user: { id: "admin" } } }, error: null });
  mocks.enroll.mockResolvedValue({ data: { id: "new-factor", type: "totp", totp: { qr_code: "<svg></svg>", secret: "TEST-ONLY-SECRET" } }, error: null });
  mocks.challenge.mockResolvedValue({ data: { id: "challenge-id" }, error: null });
  mocks.verify.mockResolvedValue({ data: { user: { id: "admin" } }, error: null });
  mocks.unenroll.mockResolvedValue({ error: null });
});
afterEach(cleanup);

async function enterCode(value: string) {
  fireEvent.change(await screen.findByLabelText("Código de seis dígitos"), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Confirmar código" }));
}
describe("Native TOTP provisioning and challenge", () => {
  it("only provisions on explicit action and validates the enrollment through Supabase", async () => {
    const done = vi.fn();
    render(<AdminMfaPanel mode="verify" onVerified={done}/>);
    const setup = await screen.findByRole("button", { name: "Configurar autenticador" });
    expect(mocks.enroll).not.toHaveBeenCalled();
    fireEvent.click(setup);
    expect(await screen.findByRole("img", { name: "QR Code para cadastrar o autenticador" })).toBeVisible();
    expect(screen.getByText("TEST-ONLY-SECRET")).toBeVisible();
    expect(done).not.toHaveBeenCalled();
    await enterCode("012345");
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(mocks.challenge).toHaveBeenCalledExactlyOnceWith({ factorId: "new-factor" });
    expect(mocks.verify).toHaveBeenCalledExactlyOnceWith({ factorId: "new-factor", challengeId: "challenge-id", code: "012345" });
    expect(screen.queryByText("TEST-ONLY-SECRET")).not.toBeInTheDocument();
  });
  it("uses an existing verified factor and never creates another on login", async () => {
    mocks.list.mockResolvedValue({ data: { all: [verified], totp: [verified] }, error: null });
    const done = vi.fn();
    render(<AdminMfaPanel mode="verify" onVerified={done}/>);
    await enterCode("654321");
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(mocks.enroll).not.toHaveBeenCalled();
    expect(mocks.challenge).toHaveBeenCalledExactlyOnceWith({ factorId: "verified-factor" });
  });
  it("rejects failed codes without calling the success callback", async () => {
    mocks.list.mockResolvedValue({ data: { all: [verified], totp: [verified] }, error: null });
    mocks.verify.mockResolvedValue({ data: null, error: new Error("invalid") });
    const done = vi.fn();
    render(<AdminMfaPanel mode="verify" onVerified={done}/>);
    await enterCode("123456");
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível confirmar");
    expect(done).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Código de seis dígitos")).toHaveValue("");
  });
  it("fails closed if the list request fails", async () => {
    mocks.list.mockRejectedValue(new Error("unavailable"));
    render(<AdminMfaPanel mode="verify" onVerified={vi.fn()}/>);
    expect(await screen.findByRole("alert")).toHaveTextContent("permanece protegido");
    expect(screen.queryByRole("button", { name: "Configurar autenticador" })).not.toBeInTheDocument();
    expect(mocks.enroll).not.toHaveBeenCalled();
  });
  it("prevents operation if a different account is active", async () => {
    mocks.session.mockResolvedValue({ data: { session: { user: { id: "different" } } }, error: null });
    render(<AdminMfaPanel mode="verify" onVerified={vi.fn()}/>);
    fireEvent.click(await screen.findByRole("button", { name: "Configurar autenticador" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível configurar");
    expect(mocks.enroll).not.toHaveBeenCalled();
  });
  it("lets verified users explicitly add a backup and cancel incomplete enrollment", async () => {
    mocks.list.mockResolvedValue({ data: { all: [verified], totp: [verified] }, error: null });
    render(<AdminMfaPanel mode="manage"/>);
    fireEvent.click(await screen.findByRole("button", { name: "Adicionar autenticador de reserva" }));
    await screen.findByText("TEST-ONLY-SECRET");
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancelar configuração" })));
    expect(mocks.unenroll).toHaveBeenCalledExactlyOnceWith({ factorId: "new-factor" });
    expect(screen.queryByText("TEST-ONLY-SECRET")).not.toBeInTheDocument();
  });
});
