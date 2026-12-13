import { afterEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { brokeredPreviewStorage } from "./previewAuthStorage";

const key = "octa-test-session";
afterEach(() => { vi.restoreAllMocks(); localStorage.removeItem(key); });
describe("persistent browser authentication storage", () => {
  it("preserves session state across a new storage adapter, and clears it on logout", async () => {
    const initial = brokeredPreviewStorage()!;
    await initial.setItem(key, "test-only-value");
    const afterReload = brokeredPreviewStorage()!;
    expect(await afterReload.getItem(key)).toBe("test-only-value");
    await afterReload.removeItem(key);
    expect(await brokeredPreviewStorage()!.getItem(key)).toBeNull();
  });
  it("restores and clears a password login using the real Supabase SDK with a simulated API", async () => {
    const user = { id: "test-user", aud: "authenticated", role: "authenticated", email: "test@example.invalid", created_at: "2026-01-01T00:00:00Z", app_metadata: {}, user_metadata: {} };
    const payload = btoa(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600, role: "authenticated" }));
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${payload}.test-signature`;
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.includes("/token?grant_type=password")) {
        return new Response(JSON.stringify({ access_token: token, refresh_token: "test-refresh", token_type: "bearer", expires_in: 3600, user }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (url.includes("/logout")) return new Response(null, { status: 204 });
      throw new Error("Unexpected test-auth request");
    });
    const makeClient = () => createClient("https://octa-test.supabase.co", "sb_publishable_test_only", {
      global: { fetch: fetchMock },
      auth: { storage: brokeredPreviewStorage(), storageKey: key, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const first = makeClient();
    const signedIn = await first.auth.signInWithPassword({ email: user.email, password: "test-only-password" });
    expect(signedIn.error).toBeNull();
    expect(signedIn.data.user?.id).toBe(user.id);
    const afterReload = makeClient();
    const restored = await afterReload.auth.getSession();
    expect(restored.error).toBeNull();
    expect(restored.data.session?.user.id).toBe(user.id);
    expect(restored.data.session?.access_token).toBe(token);
    expect((await afterReload.auth.signOut({ scope: "local" })).error).toBeNull();
    expect((await makeClient().auth.getSession()).data.session).toBeNull();
  });
  it("does not pretend to persist a session when browser storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(() => brokeredPreviewStorage()!.setItem(key, "test-only-value")).toThrow(new DOMException("blocked", "SecurityError"));
  });
  it("lets initialization proceed in memory when reading persistent storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(brokeredPreviewStorage()).toBeUndefined();
  });
});
