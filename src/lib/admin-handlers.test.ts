import { describe, expect, it, vi } from "vitest";
import { executeAdminDemoCheckout, checkStageShipping } from "./demo-checkout-admin.functions";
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

it("uses only the session RPC for staging and rejects a different project or an invalid draft", async () => {
  vi.clearAllMocks();
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: async () => ({ data: { role: "admin" }, error: null }),
  };
  const rpc = vi.fn();
  const context = {
    supabase: { from: () => query, rpc },
    userId: "verified-id",
    claims: { aal: "aal2" },
  };
  const key = crypto.randomUUID();
  const run = () =>
    (executeAdminDemoCheckout as unknown as (args: object) => Promise<unknown>)({
      context,
      data: { key },
    });
  try {
    vi.stubEnv("OCTA_STAGE_ADMIN_RPC", "enabled");
    vi.stubEnv("SUPABASE_URL", "https://other.supabase.co");
    await expect(run()).rejects.toThrow("stage_mismatch");
    expect(rpc).not.toHaveBeenCalled();
    vi.stubEnv("SUPABASE_URL", "https://uwxkqxogymsrmytoklaz.supabase.co");
    const draft = {
      orderId: crypto.randomUUID(),
      created: true,
      totalCents: 10000,
      shippingPending: true,
    };
    rpc
      .mockResolvedValueOnce({ data: draft })
      .mockResolvedValueOnce({ data: { ...draft, totalCents: 1 } });
    await expect(run()).resolves.toEqual({ status: 200, ...draft });
    expect(rpc).toHaveBeenCalledWith("octa_stage_admin", { p_mode: "demo", p_key: key });
    await expect(run()).resolves.toMatchObject({ status: 503 });
    rpc.mockResolvedValueOnce({ data: { ...draft, created: false } });
    await expect(run()).resolves.toMatchObject({
      status: 200, created: false, checks: Array.from({ length: 14 }, () => ({ passed: true })),
    });
    expect(operations.checkout).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllEnvs();
  }
});

it("limits the sandbox quote to an MFA admin on the staging project", async () => {
  const invoke = vi.fn();
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn(),
  };
  const context = {
    userId: "test",
    claims: { aal: "aal1" },
    supabase: { from: () => query, functions: { invoke } },
  };
  const run = () => (checkStageShipping as unknown as (x: object) => Promise<string>)({ context });
  try {
    vi.stubEnv("OCTA_STAGE_ADMIN_RPC", "enabled");
    vi.stubEnv("SUPABASE_URL", "https://other.supabase.co");
    await expect(run()).rejects.toThrow("stage_only");
    vi.stubEnv("SUPABASE_URL", "https://uwxkqxogymsrmytoklaz.supabase.co");
    query.maybeSingle.mockResolvedValue({ data: { role: "admin" }, error: null });
    await expect(run()).rejects.toThrow("forbidden");
    context.claims.aal = "aal2";
    query.maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    await expect(run()).rejects.toThrow("forbidden");
    expect(invoke).not.toHaveBeenCalled();
    invoke.mockResolvedValueOnce({ data: { state: "missing_sandbox_token" } });
    await expect(run()).resolves.toContain("ausente");
    const result = {
      originCep: "33239210",
      destinationCep: "30130110",
      paymentAvailable: false,
      rates: [{ serviceId: 2, priceCents: 1432, deliveryDays: 1 }],
    };
    invoke.mockResolvedValueOnce({ data: result });
    await expect(run()).resolves.toContain("14,32");
    expect(invoke).toHaveBeenCalledWith("octa-superfrete-quote", { body: { mode: "admin_demo" } });
    invoke.mockResolvedValueOnce({ data: { ...result, paymentAvailable: true } });
    await expect(run()).rejects.toThrow();
  } finally {
    vi.unstubAllEnvs();
  }
});
