import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { checkedAdminRole } from "./blackpix-access";
import { withAdminAccess } from "./blackpix-diagnostics";

export const pixHomologation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ start: z.boolean() }).strict().parse(input))
  .handler(async ({ context, data }) => {
    const { data: role, error } = await context.supabase.from("user_roles")
      .select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    return withAdminAccess(checkedAdminRole({ data: role, error }), async () =>
      (await import("./blackpix-homologation.server")).runPixHomologation(data.start));
  });
