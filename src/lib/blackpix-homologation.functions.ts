import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkedAdminAuthorization } from "./blackpix-access";
import { withAdminAccess } from "./blackpix-diagnostics";

export const pixHomologation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ start: z.boolean() }).strict().parse(input))
  .handler(async ({ context, data }) => {
    const { data: role, error } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    return withAdminAccess(checkedAdminAuthorization({ data: role, error }, context.claims), async () =>
      (await import("./blackpix-homologation.server")).runPixHomologation(data.start));
  });
