import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkedAdminAuthorization } from "./blackpix-access";

export const executeAdminDemoCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ key: z.string().uuid() }).strict().parse(input))
  .handler(async ({ context, data }) => {
    const { data: role, error } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!checkedAdminAuthorization({ data: role, error }, context.claims)) return { status: 403, error: "Acesso restrito a administradores." };
    if (process.env["OCTA_STAGE_ADMIN_RPC"] === "enabled") {
      if (process.env["SUPABASE_URL"] !== "https://uwxkqxogymsrmytoklaz.supabase.co") throw new Error("stage_mismatch");
      const result = await context.supabase.rpc("octa_stage_admin", { p_mode: "demo", p_key: data.key });
      const parsed = z.object({
        orderId: z.string().uuid(), created: z.boolean(), totalCents: z.literal(10000), shippingPending: z.literal(true),
      }).strict().safeParse(result.data);
      if (result.error || !parsed.success) return { status: 503, error: "Não foi possível validar o pedido demonstrativo." };
      return { status: 200, ...parsed.data };
    }
    // Use server-only external DB credentials after the local JWT/RLS role check.
    // Never forward the Lovable Cloud user JWT to a different Supabase tenant.
    const { getBlackPixSupabaseAdmin } = await import("./blackpix-supabase.server");
    const { runAdminDemoCheckout } = await import("./demo-checkout-admin.server");
    try {
      const db = getBlackPixSupabaseAdmin();
      return await runAdminDemoCheckout(true, context.userId, data.key, {
        linkedBuyer: async userId => {
          const result = await db.from("octa_demo_admin_links").select("buyer_id").eq("app_user_id", userId).maybeSingle();
          return { data: result.data, error: result.error };
        },
        lookup: async params => {
          const result = await db.rpc("octa_demo_lookup_order", params);
          return { data: result.data, error: result.error };
        },
        create: async params => {
          const result = await db.rpc("octa_demo_create_order", params);
          return { data: result.data, error: result.error };
        },
        quote: async () => {
          // Legacy JWT is necessary for the currently deployed verified-JWT Edge Function.
          // No opaque secret string is used as a JWT; no authentication is disabled.
          const secret = process.env["OCTA_SUPABASE_SECRET_KEY"];
          const token = process.env["OCTA_SUPABASE_FUNCTION_JWT"] || (secret?.startsWith("eyJ") ? secret : undefined);
          if (!token || token.split(".").length !== 3) return { data: null, error: {} };
          const result = await db.functions.invoke("octa-superfrete-quote", {
            body: { destinationCep: "30130110", eligible: true },
            headers: { Authorization: `Bearer ${token}` },
          });
          return { data: result.data, error: result.error ? {} : null };
        },
      });
    } catch { return { status: 503, error: "Homologação temporariamente indisponível." }; }
  });
