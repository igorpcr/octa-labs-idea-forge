import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  callback: undefined as undefined | ((event: string, session: unknown) => void),
  query: { clear: vi.fn(), invalidateQueries: vi.fn() },
  router: { invalidate: vi.fn() },
  navigate: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (callback: typeof mocks.callback) => {
        mocks.callback = callback;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
      getSession: async () => ({ data: { session: null }, error: null }),
    },
  },
}));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => mocks.query }));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useRouter: () => mocks.router,
  Link: () => null,
}));

const session = {
  user: {
    id: "test-account",
    email_confirmed_at: "2026-11-14",
    last_sign_in_at: "2026-11-14T01:00:00Z",
  },
};
async function mount() {
  const { AuthProvider } = await import("./auth-context");
  await act(async () => {
    render(
      <AuthProvider>
        <span>Account</span>
      </AuthProvider>,
    );
  });
}
async function emit(event: string, value: unknown = session) {
  await act(async () => {
    mocks.callback?.(event, value);
    // Effects are intentionally deferred until the Supabase callback releases its lock.
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  });
}
describe("Account analytics", () => {
  beforeEach(() => {
    vi.resetModules();
    mocks.navigate.mockClear();
    window.history.replaceState({}, "", "/auth");
    window.__octaEvents = { track: vi.fn(() => null) };
  });
  afterEach(() => {
    cleanup();
    delete window.__octaEvents;
  });
  it("routes a recovery session from home even after a refresh", async () => {
    window.history.replaceState({}, "", "/");
    await mount();
    await emit("PASSWORD_RECOVERY");
    await emit("TOKEN_REFRESHED");
    expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith({to:"/reset-password",replace:true});
  });
  it("does not redirect ordinary login or a recovery without a session", async () => {
    await mount();
    await emit("PASSWORD_RECOVERY",null);
    await emit("SIGNED_IN");
    expect(mocks.navigate).not.toHaveBeenCalled();
  });
  it("counts a successful login once despite repeated auth notifications", async () => {
    await mount();
    await emit("SIGNED_IN");
    await emit("SIGNED_IN");
    await emit("TOKEN_REFRESHED");
    expect(window.__octaEvents?.track).toHaveBeenCalledExactlyOnceWith(
      "project.login_completed",
    );
  });
  it("does not count restored sessions as logins", async () => {
    await mount();
    await emit("INITIAL_SESSION");
    await emit("SIGNED_IN");
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("counts a verified signup callback as confirmation, not login", async () => {
    window.history.replaceState({}, "", "/#type=signup");
    await mount();
    await emit("SIGNED_IN");
    await emit("SIGNED_IN");
    expect(window.__octaEvents?.track).toHaveBeenCalledExactlyOnceWith(
      "project.email_confirmed",
    );
  });
  it("never counts an unconfirmed callback or recovery session", async () => {
    window.history.replaceState({}, "", "/#type=signup");
    await mount();
    await emit("SIGNED_IN", { user: { id: "test", email_confirmed_at: null } });
    await emit("PASSWORD_RECOVERY");
    expect(window.__octaEvents?.track).not.toHaveBeenCalled();
  });
  it("does not reload routes when a tab restores the same login", async () => {
    await mount();
    await emit("INITIAL_SESSION");
    mocks.router.invalidate.mockClear();
    mocks.query.invalidateQueries.mockClear();
    await emit("SIGNED_IN");
    expect(mocks.router.invalidate).not.toHaveBeenCalled();
    expect(mocks.query.invalidateQueries).not.toHaveBeenCalled();
    await emit("SIGNED_IN", { user: { id: "another" } });
    expect(mocks.router.invalidate).toHaveBeenCalledTimes(1);
  });
  it("drops private cache on MFA downgrade, recovery and account switch", async () => {
    await mount();
    const token = (aal: string) => "mock." + btoa(JSON.stringify({ aal })) + ".test";
    await emit("INITIAL_SESSION", { ...session, access_token: token("aal2") });
    mocks.query.clear.mockClear();
    await emit("TOKEN_REFRESHED", { ...session, access_token: token("aal1") });
    expect(mocks.query.clear).toHaveBeenCalledTimes(1);
    await emit("PASSWORD_RECOVERY");
    expect(mocks.query.clear).toHaveBeenCalledTimes(2);
    await emit("SIGNED_IN", { user: { id: "another" } });
    expect(mocks.query.clear).toHaveBeenCalledTimes(3);
  });
  it("counts a later login after signout", async () => {
    await mount();
    await emit("SIGNED_IN");
    await emit("SIGNED_OUT", null);
    await emit("SIGNED_IN");
    expect(window.__octaEvents?.track).toHaveBeenCalledTimes(2);
  });
});
