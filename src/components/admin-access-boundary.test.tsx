import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { AdminAccessBoundary } from "./admin-access-boundary";
import { AdminNavigation } from "./admin-navigation";

const mocks = vi.hoisted(() => ({
  account: { user: { id: "first" } as { id: string } | null, loading: false, sessionIssue: false, recovery: false, assurance: "aal2" as "aal1" | "aal2" | null },
  check: vi.fn(),
}));
vi.mock("@/components/auth-context", () => ({ useAccount: () => mocks.account }));
vi.mock("@/lib/blackpix-diagnostics.functions", () => ({ diagnosticAccess: mocks.check }));
vi.mock("@/components/admin-mfa-panel", () => ({ AdminMfaPanel: ({ onVerified }: { onVerified?: () => void }) => <button onClick={onVerified}>Confirmar MFA</button> }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...props }: { to: string; children: ReactNode; [key: string]: unknown }) =>
    <a href={to} {...props}>{children}</a>,
}));

const content = () => <AdminAccessBoundary><AdminNavigation current="blackpix"/><p>Conteúdo privado</p></AdminAccessBoundary>;
const permission = (userId: string, isAdmin: boolean, mfaVerified = true) => ({ userId, isAdmin, mfaVerified });
beforeEach(() => {
  mocks.account = { user: { id: "first" }, loading: false, sessionIssue: false, recovery: false, assurance: "aal2" };
  mocks.check.mockReset();
});
afterEach(cleanup);

describe("Administrative access boundary", () => {
  it("does not query or mount private content when the session is unavailable", () => {
    mocks.account.user = null;
    const view = render(content());
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
    mocks.account.user = { id: "first" };
    mocks.account.recovery = true;
    view.rerender(content());
    expect(screen.getByRole("alert")).toHaveTextContent("recuperação");
    mocks.account.recovery = false;
    mocks.account.sessionIssue = true;
    view.rerender(content());
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
    expect(mocks.check).not.toHaveBeenCalled();
  });
  it("exposes navigation only after the server approves the exact identity", async () => {
    mocks.check.mockResolvedValue(permission("first", true));
    render(content());
    expect(await screen.findByText("Conteúdo privado")).toBeVisible();
    expect(screen.getByRole("link", { name: "Diagnóstico BlackPix" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Homologação demonstrativa" })).toHaveAttribute("href", "/admin/checkout-homologacao");
  });
  it("does not show the admin menu for a regular account", async () => {
    mocks.check.mockResolvedValue(permission("first", false));
    render(content());
    expect(await screen.findByRole("alert")).toHaveTextContent("não possui permissão");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
  it("rejects an admin response for a different identity", async () => {
    mocks.check.mockResolvedValue(permission("other", true));
    render(content());
    expect(await screen.findByRole("alert")).toHaveTextContent("validar sua sessão");
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
  });
  it("distinguishes technical failures and allows a fresh verification", async () => {
    mocks.check.mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce(permission("first", true));
    render(content());
    expect(await screen.findByRole("alert")).toHaveTextContent("falha técnica");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Conteúdo privado")).toBeVisible();
    expect(mocks.check).toHaveBeenCalledTimes(2);
  });
  it("unmounts the administrative life cycle on account switch and ignores stale approvals", async () => {
    let resolvePrevious!: (value: { userId: string; isAdmin: boolean }) => void;
    mocks.check.mockImplementationOnce(() => new Promise(resolve => { resolvePrevious = resolve; }))
      .mockResolvedValueOnce(permission("second", false));
    const view = render(content());
    mocks.account.user = { id: "second" };
    view.rerender(content());
    expect(await screen.findByRole("alert")).toHaveTextContent("não possui permissão");
    await act(async () => resolvePrevious(permission("first", true)));
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
  });
  it("requires a new verified server response after the second factor", async () => {
    mocks.check.mockResolvedValueOnce(permission("first", true, false)).mockResolvedValueOnce(permission("first", true, true));
    render(content());
    const confirm = await screen.findByRole("button", { name: "Confirmar MFA" });
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
    fireEvent.click(confirm);
    expect(await screen.findByText("Conteúdo privado")).toBeVisible();
    expect(mocks.check).toHaveBeenCalledTimes(2);
  });
  it("fails closed if the response does not specify MFA verification", async () => {
    mocks.check.mockResolvedValue({ userId: "first", isAdmin: true });
    render(content());
    expect(await screen.findByRole("button", { name: "Confirmar MFA" })).toBeVisible();
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
  });
  it("unmounts private content immediately when the browser assurance level drops", async () => {
    mocks.check.mockResolvedValueOnce(permission("first", true)).mockResolvedValueOnce(permission("first", true, false));
    const view = render(content());
    expect(await screen.findByText("Conteúdo privado")).toBeVisible();
    mocks.account.assurance = "aal1";
    view.rerender(content());
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Confirmar MFA" })).toBeVisible();
  });
  it("immediately removes already authorized content on logout", async () => {
    mocks.check.mockResolvedValue(permission("first", true));
    const view = render(content());
    expect(await screen.findByText("Conteúdo privado")).toBeVisible();
    mocks.account.user = null;
    view.rerender(content());
    expect(screen.queryByText("Conteúdo privado")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });
});
