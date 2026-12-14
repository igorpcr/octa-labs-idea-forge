import { describe, expect, it, vi } from "vitest";
import { executeAdminDemoCheckout } from "./demo-checkout-admin.functions";
import { pixHomologation } from "./blackpix-homologation.functions";

// Exercise the real handlers after the middleware has supplied a verified identity.
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware() {
      return this;
    },
    inputValidator() {
      return this;
    },
    handler: (fn: unknown) => fn,
  }),
}));

const operations = vi.hoisted(() => ({ checkout: vi.fn(), pix: vi.fn() }));
vi.mock("./blackpix-supabase.server", () => ({ getBlackPixSupabaseAdmin: operations.checkout }));
vi.mock("./blackpix-homologation.server", () => ({ runPixHomologation: operations.pix }));

describe("Administrative server handlers", () => {
  it.each([
    ["verified admin with MFA", { role: "admin" }, "aal2", null],
    ["regular user with MFA", null, "aal2", null],
    ["admin without MFA", { role: "admin" }, "aal1", null],
    ["admin without assurance", { role: "admin" }, undefined, null],
    ["role lookup failure", { role: "admin" }, "aal2", { code: "unavailable" }],
  ] as const)("checks permissions for %s", async (_, role, aal, error) => {
    vi.clearAllMocks();
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      maybeSingle: async () => ({ data: role, error }),
    };
    const from = vi.fn(() => query);
    const context = { supabase: { from }, userId: "verified-id", claims: { aal } };
    const call = (handler: unknown, data: object) =>
      (handler as (args: object) => Promise<unknown>)({ context, data });
    const checkout = call(executeAdminDemoCheckout, { key: crypto.randomUUID() });
    if (role && aal === "aal2" && !error) {
      await checkout;
      await call(pixHomologation, { start: false });
      expect(operations.checkout).toHaveBeenCalledOnce();
      expect(operations.pix).toHaveBeenCalledWith(false);
      return;
    }
    if (error) await expect(checkout).rejects.toThrow("admin_role_check_unavailable");
    else await expect(checkout).resolves.toMatchObject({ status: 403 });
    await expect(call(pixHomologation, { start: true })).rejects.toThrow(
      error ? "admin_role_check_unavailable" : "Acesso restrito",
    );
    expect(from.mock.calls).toEqual([["user_roles"], ["user_roles"]]);
    expect(query.eq.mock.calls).toEqual([
      ["user_id", context.userId],
      ["role", "admin"],
      ["user_id", context.userId],
      ["role", "admin"],
    ]);
    expect(operations.checkout).not.toHaveBeenCalled();
    expect(operations.pix).not.toHaveBeenCalled();
  });
});
