import { describe, expect, it } from "vitest";
import { authFailureMessage, clearAndSignOut, confirmPersistedSession, safeAuthDestination, signupNeedsConfirmation, protectedSessionState, verifyProtectedUser } from "./octa-auth";

describe("Account access", () => {
  it("does not treat an unconfirmed signup as signed in", () => {
    expect(signupNeedsConfirmation(null)).toBe(true);
    expect(signupNeedsConfirmation({ access_token: "test" })).toBe(false);
  });
  it("rejects external or unapproved login destinations", () => {
    expect(safeAuthDestination("https://example.com")).toBe("/");
    expect(safeAuthDestination("//example.com")).toBe("/");
    expect(safeAuthDestination("/admin/blackpix")).toBe("/admin/blackpix");
    expect(safeAuthDestination("/admin/checkout-homologacao")).toBe("/admin/checkout-homologacao");
    expect(safeAuthDestination("/admin/checkout-homologacao?next=https://example.com")).toBe("/");
    expect(safeAuthDestination("/admin/unknown")).toBe("/");
  });
  it("distinguishes rejected credentials from technical session failures", () => {
    expect(authFailureMessage({ code: "invalid_credentials" }, "login")).toMatch(/incorretos/);
    expect(authFailureMessage({ name: "SecurityError" }, "login")).toMatch(/salvar a sessão/);
    expect(authFailureMessage(new Error("private data"), "login")).toMatch(/falha técnica/);
    expect(authFailureMessage({ code: "same_password" }, "recovery")).toMatch(/diferente/);
  });
  it("requires a readable session for the authenticated user before redirect", async () => {
    const read = async (id: string | null, error: unknown = null) => ({ data: { session: id ? { user: { id } } : null }, error });
    expect(await confirmPersistedSession(() => read("admin"), "admin")).toBe(true);
    expect(await confirmPersistedSession(() => read("other"), "admin")).toBe(false);
    expect(await confirmPersistedSession(() => read(null), "admin")).toBe(false);
    expect(await confirmPersistedSession(() => read("admin", new Error()), "admin")).toBe(false);
  });
  it("stops queries and removes protected cache before signout and replaces navigation", async () => {
    const calls: string[] = [];
    await clearAndSignOut({ cancelQueries: async () => { calls.push("cancel"); }, clear: () => { calls.push("clear"); } }, async () => { calls.push("signout"); return { error: null }; }, async () => { calls.push("replace"); });
    expect(calls).toEqual(["cancel", "clear", "signout", "replace"]);
  });
});
describe("Protected session boundary", () => {
  it("allows only a verified user and treats missing sessions as signed out", async () => {
    expect(await verifyProtectedUser(async () => ({ data: { user: { id: "verified" } }, error: null }))).toEqual({ state: "verified", userId: "verified" });
    expect(await verifyProtectedUser(async () => ({ data: { user: null }, error: null }))).toEqual({ state: "signed_out" });
    expect(await verifyProtectedUser(async () => ({ data: { user: null }, error: { name: "AuthSessionMissingError" } }))).toEqual({ state: "signed_out" });
    expect(await verifyProtectedUser(async () => ({ data: { user: null }, error: { code: "session_expired" } }))).toEqual({ state: "signed_out" });
  });
  it("fails closed on technical errors even with a user in the response", async () => {
    expect(await verifyProtectedUser(async () => ({ data: { user: { id: "other" } }, error: new Error("network") }))).toEqual({ state: "unavailable" });
    expect(await verifyProtectedUser(async () => { throw new Error("configuration"); })).toEqual({ state: "unavailable" });
  });
  it("immediately hides protected content during sign-out, account switches and recovery", () => {
    const input = { userId: "admin", verifiedUserId: "admin", loading: false, recovery: false, sessionIssue: false };
    expect(protectedSessionState(input)).toBe("verified");
    expect(protectedSessionState({ ...input, userId: null })).toBe("signed_out");
    expect(protectedSessionState({ ...input, loading: true })).toBe("loading");
    expect(protectedSessionState({ ...input, userId: "other" })).toBe("loading");
    expect(protectedSessionState({ ...input, recovery: true })).toBe("recovery");
    expect(protectedSessionState({ ...input, sessionIssue: true })).toBe("unavailable");
    expect(protectedSessionState({ ...input, userId: "other", verifiedUserId: "other" })).toBe("verified");
  });
});
