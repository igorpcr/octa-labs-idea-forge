import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";

const mocks = vi.hoisted(() => ({
  pages: {} as Record<string, ComponentType>,
  account: { user: null as null | { id: string }, loading: false, signOut: vi.fn() },
  signup: vi.fn(),
  permission: vi.fn(),
  receipts: vi.fn(),
  checkRuntime: vi.fn(),
  pixHomologation: vi.fn(),
  checkUsdt: vi.fn(),
  registerUsdt: vi.fn(),
  navigate: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: (path: string) => (options: { component: ComponentType }) => {
    mocks.pages[path] = options.component;
    return { useSearch: () => ({ redirect: "/" }) };
  },
  useNavigate: () => mocks.navigate,
  Link: () => null,
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/components/auth-context", () => ({ useAccount: () => mocks.account }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { signUp: mocks.signup } } }));
vi.mock("@/routes/index", () => ({ ImportedHeader: () => null, ImportedFooter: () => null }));
vi.mock("@/lib/blackpix-diagnostics.functions", () => ({
  diagnosticAccess: mocks.permission,
  analyzeBlackPix: vi.fn(),
  listBlackPixReceipts: mocks.receipts,
  checkBlackPixRuntime: mocks.checkRuntime,
  checkBlackPixUsdt: mocks.checkUsdt,
  registerBlackPixUsdt: mocks.registerUsdt,
}));

vi.mock("@/lib/blackpix-homologation.functions", () => ({ pixHomologation: mocks.pixHomologation }));

async function open(path: string) {
  if (path === "/auth") await import("../routes/auth");
  else await import("../routes/_authenticated/admin/blackpix");
  const Page = mocks.pages[path];
  if (!Page) throw new Error("Missing existing page");
  await act(async () => {
    render(<Page />);
  });
}
async function register() {
  await open("/auth");
  fireEvent.click(screen.getByRole("tab", { name: "Criar conta" }));
  fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "test@example.test" } });
  fireEvent.change(screen.getByLabelText("Senha", { exact: true }), {
    target: { value: "test-password-123" },
  });
  fireEvent.change(screen.getByLabelText("Confirmar senha"), {
    target: { value: "test-password-123" },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /^Criar conta$/ }));
  });
}
describe("Existing account flow events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.account.user = null;
    mocks.permission.mockReset();
    mocks.receipts.mockResolvedValue({ receipts: [], error: null });
    window.__octaEvents = { track: vi.fn(() => null) };
  });
  afterEach(() => {
    cleanup();
    delete window.__octaEvents;
  });
  it("emits signup only after a new registration succeeds without personal fields", async () => {
    mocks.signup.mockResolvedValue({
      data: { user: { identities: [{}] }, session: null },
      error: null,
    });
    await register();
    expect(window.__octaEvents?.track).toHaveBeenCalledExactlyOnceWith(
      "project.signup_completed",
      { confirmation_required: true },
    );
  });
  it("keeps signup confirmation visible if optional telemetry fails", async () => {
    window.__octaEvents = { track: () => { throw new Error("offline"); } };
    mocks.signup.mockResolvedValue({ data: { user: { identities: [{}] }, session: null }, error: null });
    await register();
    expect(screen.getByText(/Confira seu e-mail e clique/)).toBeInTheDocument();
  });
  it("does not count rejected or obfuscated duplicate signups", async () => {
    mocks.signup.mockResolvedValue({
      data: { user: { identities: [] }, session: null },
      error: null,
    });
    await register();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
    cleanup();
    mocks.signup.mockResolvedValue({ data: {}, error: { code: "failure" } });
    await register();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("counts entry only after successful administrator authorization", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockResolvedValue({ isAdmin: true, userId: "test-admin", mfaVerified: true });
    await open("/_authenticated/admin/blackpix");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Analisar aviso" })).toBeTruthy(),
    );
    expect(window.__octaEvents?.track).toHaveBeenCalledExactlyOnceWith(
      "project.admin_access_granted",
      { area: "blackpix" },
    );
  });
  it("does not count denied administrator access", async () => {
    mocks.account.user = { id: "test-nonadmin" };
    mocks.permission.mockResolvedValue({ isAdmin: false, userId: "test-nonadmin" });
    await open("/_authenticated/admin/blackpix");
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("does not call server authorization or expose admin controls when signed out", async () => {
    mocks.account.user = null;
    await open("/_authenticated/admin/blackpix");
    expect(mocks.permission).not.toHaveBeenCalled();
    expect(mocks.receipts).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Analisar aviso" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Verificar conexão" })).toBeNull();
    expect(mocks.checkRuntime).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Gerar PIX teste de R$ 1,00" })).toBeNull();
    expect(mocks.pixHomologation).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", {name: "Consultar depósitos USDT"})).toBeNull();
    expect(mocks.checkUsdt).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", {name:"Registrar avisos verificados"})).toBeNull();
    expect(mocks.registerUsdt).not.toHaveBeenCalled();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("denies non-admin response from the server without fetching private receipts", async () => {
    mocks.account.user = { id: "test-nonadmin" };
    mocks.permission.mockResolvedValue({ isAdmin: false, userId: "test-nonadmin" });
    await open("/_authenticated/admin/blackpix");
    await waitFor(() => expect(screen.getByText("Sua conta não possui permissão de administrador.")).toBeTruthy());
    expect(mocks.permission).toHaveBeenCalledOnce();
    expect(mocks.receipts).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Analisar aviso" })).toBeNull();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("fails closed on server authorization errors without treating them as a role denial", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockRejectedValue(new Error("admin_role_check_unavailable"));
    await open("/_authenticated/admin/blackpix");
    await waitFor(() => expect(screen.getByText(/falha técnica/)).toBeTruthy());
    expect(screen.queryByText("Sua conta não possui permissão de administrador.")).toBeNull();
    expect(screen.queryByRole("button", { name: "Analisar aviso" })).toBeNull();
    expect(mocks.receipts).not.toHaveBeenCalled();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("does not expose admin operations or count entry after a technical failure", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockRejectedValue(new Error("admin_role_check_unavailable"));
    await open("/_authenticated/admin/blackpix");
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(mocks.receipts).not.toHaveBeenCalled();
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
    mocks.permission.mockResolvedValue({ isAdmin: true, userId: "test-admin", mfaVerified: true });
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    await waitFor(() => expect(mocks.receipts).toHaveBeenCalledOnce());
  });
  it("runs read-only connection validation only on explicit admin action", async () => {
    mocks.account.user={id:"test-admin"};
    mocks.permission.mockResolvedValue({isAdmin:true,userId:"test-admin",mfaVerified:true});
    mocks.checkRuntime.mockResolvedValue({provider:{status:"verified",httpStatus:200},databaseAvailable:true,inboxCount:1,pendingCount:1});
    await open("/_authenticated/admin/blackpix");
    const button=await screen.findByRole("button",{name:"Verificar conexão"});
    expect(mocks.checkRuntime).not.toHaveBeenCalled();
    await act(async()=>{fireEvent.change(screen.getByLabelText("ID de depósito existente (opcional)"),{target:{value:"existing-test-deposit"}});fireEvent.click(button);});
    expect(mocks.checkRuntime).toHaveBeenCalledExactlyOnceWith({data:{depositId:"existing-test-deposit"}});
    expect(await screen.findByText(/Consulta autenticada confirmada/)).toBeTruthy();
  });
  it("only starts the isolated payment on explicit administrative action and refreshes read-only", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockResolvedValue({ isAdmin: true, userId: "test-admin", mfaVerified: true });
    mocks.pixHomologation.mockResolvedValueOnce({ state: "not_started" }).mockResolvedValue({ state: "pending", orderId: "test-only", depositId: "test-deposit" });
    await open("/_authenticated/admin/blackpix");
    const start = await screen.findByRole("button", { name: "Gerar PIX teste de R$ 1,00" });
    expect(mocks.pixHomologation).not.toHaveBeenCalled();
    expect(start).toBeDisabled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Consultar status" })));
    expect(mocks.pixHomologation).toHaveBeenCalledExactlyOnceWith({ data: { start: false } });
    expect(start).toBeEnabled();
    await act(async () => fireEvent.click(start));
    expect(mocks.pixHomologation).toHaveBeenCalledTimes(2);
    expect(mocks.pixHomologation).toHaveBeenLastCalledWith({ data: { start: true } });
    expect(start).toBeDisabled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Consultar status" })));
    expect(mocks.pixHomologation).toHaveBeenLastCalledWith({ data: { start: false } });
  });
  it("allows USDT evidence lookup only on administrator action", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockResolvedValue({ isAdmin: true, userId: "test-admin", mfaVerified: true });
    mocks.checkUsdt.mockResolvedValue({ state: "checked", eventCount: 2, duplicateEvents: 0, invalidEvents: 0, truncated: false, deposits: [] });
    await open("/_authenticated/admin/blackpix");
    const button = await screen.findByRole("button", { name: "Consultar depósitos USDT" });
    const register = screen.getByRole("button", {name:"Registrar avisos verificados"});
    expect(mocks.checkUsdt).not.toHaveBeenCalled();
    expect(mocks.registerUsdt).not.toHaveBeenCalled();
    expect(register).toBeDisabled();
    await act(async () => fireEvent.click(button));
    expect(mocks.checkUsdt).toHaveBeenCalledOnce();
    expect(screen.getByText("Nenhum depósito BEP20 identificado.")).toBeTruthy();
    expect(mocks.registerUsdt).not.toHaveBeenCalled();
    expect(register).toBeEnabled();
    mocks.registerUsdt.mockResolvedValue({state:"recorded",recordedCount:0,reconciliation:{state:"checked",eventCount:2,duplicateEvents:0,invalidEvents:0,truncated:false,deposits:[]}});
    await act(async()=>fireEvent.click(register));
    expect(mocks.registerUsdt).toHaveBeenCalledOnce();
    expect(screen.getByText(/Avisos regularizados nesta operação: 0/)).toBeTruthy();
  });
  it("shows verified webhook history without identifiers or private content", async () => {
    mocks.account.user = { id: "test-admin" };
    mocks.permission.mockResolvedValue({ isAdmin: true, userId: "test-admin", mfaVerified: true });
    mocks.receipts.mockResolvedValue({
      receipts: [
        {
          id: "123e4567-e89b-42d3-a456-426614174000",
          received_at: "2026-11-14T10:00:00.000Z",
          processing_status: "blocked",
          signature_status: "verified",
          error_code: "event_processing_unavailable",
          http_status: 503,
          duration_ms: 12,
        },
      ],
      error: null,
    });
    await open("/_authenticated/admin/blackpix");
    const history = await screen.findByRole("region", { name: "Avisos recebidos" });
    await waitFor(() =>
      expect(
        within(history).getByText("Processamento de eventos ainda não disponível."),
      ).toBeTruthy(),
    );
    expect(within(history).getByText("Bloqueado")).toBeTruthy();
    expect(within(history).getByText("Resposta HTTP 503 · 12 ms")).toBeTruthy();
    expect(within(history).queryByText(/123e4567/)).toBeNull();
  });
});
