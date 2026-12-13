import { describe, expect, it } from "vitest";
import { authFailureMessage, clearAndSignOut, confirmPersistedSession, safeAuthDestination, signupNeedsConfirmation } from "./octa-auth";

describe("Account access", () => {
  it("does not treat an unconfirmed signup as signed in", () => {
    expect(signupNeedsConfirmation(null)).toBe(true);
    expect(signupNeedsConfirmation({ access_token: "test" })).toBe(false);
  });
  it("rejects external or unapproved login destinations", () => {
    expect(safeAuthDestination("https://example.com")).toBe("/");
    expect(safeAuthDestination("//example.com")).toBe("/");
    expect(safeAuthDestination("/admin/blackpix")).toBe("/admin/blackpix");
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