// Supabase staging only.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
const allowedOrigins = new Set([
  "https://octa-labs-homologacao.onrender.com",
  "https://octa-labs-idea-forge.lovable.app",
]);

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (origin !== null && !allowedOrigins.has(origin)) {
    return new Response(null, { status: 403, headers: { Vary: "Origin", "Cache-Control": "no-store" } });
  }
  const cors: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (origin) cors["Access-Control-Allow-Origin"] = origin;
  const reply = (status: number, body: unknown) => Response.json(body, { status, headers: { ...cors, "Cache-Control": "no-store" } });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  const token = request.headers.get("Authorization") ?? "";
  if (!/^Bearer\s+\S+$/.test(token)) return reply(401, { error: "unauthorized" });
  const url = Deno.env.get("SUPABASE_URL");
  const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return reply(503, { error: "not_configured" });
  const headers = { apikey: secret, Authorization: `Bearer ${secret}` };
  try {
    const auth = await fetch(`${url}/auth/v1/user`, { headers: { ...headers, Authorization: token }, signal: AbortSignal.timeout(8000) });
    if (!auth.ok) return reply(401, { error: "unauthorized" });
    const user = await auth.json();
    if (!user?.id) return reply(401, { error: "unauthorized" });
    // Auth has just verified this exact bearer token. Require its trusted AAL2 and matching subject.
    try {
      const encoded = token.slice(7).split(".")[1];
      const claims = JSON.parse(atob(encoded.replace(/-/g, "+").replace(/_/g, "/")));
      if (claims.sub !== user.id || claims.aal !== "aal2") return reply(403, { error: "mfa_required" });
    } catch { return reply(403, { error: "mfa_required" }); }
    // Authorization is enforced on the server, not merely by the admin page.
    const role = await fetch(`${url}/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&role=eq.admin&select=role&limit=1`, { headers, signal: AbortSignal.timeout(8000) });
    if (!role.ok) return reply(503, { error: "role_check_unavailable" });
    const roles = await role.json();
    if (!Array.isArray(roles) || roles.length !== 1) return reply(403, { error: "forbidden" });
    let legacyOrders;
    if (url !== "https://uwxkqxogymsrmytoklaz.supabase.co") {
    const orders = await fetch(`${url}/rest/v1/octa_demo_orders?select=id,created_at,status,subtotal_cents,shipping_cents,total_cents,shipping_source&order=created_at.desc&limit=30`, { headers, signal: AbortSignal.timeout(8000) });
    if (!orders.ok) return reply(503, { error: "orders_unavailable" });
    legacyOrders = await orders.json();
    }
    const sim = await fetch(`${url}/rest/v1/octa_sim_orders?select=id,created_at,status,subtotal_cents,shipping_cents,total_cents,octa_sim_documentation(status)&order=created_at.desc&limit=30`, { headers, signal: AbortSignal.timeout(8000) });
    // The new schema is staged separately; do not misreport missing deployment as an empty result.
    if (!sim.ok) return reply(503, { error: "simulated_orders_schema_not_deployed" });
    const simulatedOrders = await sim.json();
    return reply(200, { orders: legacyOrders ?? simulatedOrders, simulatedOrders, paymentAvailable: false });
  } catch { return reply(503, { error: "temporarily_unavailable" }); }
});
