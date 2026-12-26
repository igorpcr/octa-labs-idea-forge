import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ORIGIN_CEP = "33239210";
const PARCEL = { height: 10, width: 15, length: 20, weight: 1 };
const API = "https://sandbox.superfrete.com/api/v0/calculator";
const reply = (status: number, body: unknown) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
// Diagnostic only. Never authorize from unverified claims or log credential material.
function credentialHint(value: string): string {
  if (value === "STAGE_SUPERFRETE_API_TOKEN") return "variable_name";
  if (/^[a-f0-9]{64}$/i.test(value)) return "possible_digest";
  if (/\s|["'…]|\.\.\./.test(value)) return "copy_format";
  if (!value.startsWith("eyJ")) return "unknown_format";
  const parts = value.split(".");
  if (parts.length !== 3 || parts.some(p => !/^[\w-]+$/.test(p))) return "malformed";
  try {
    const decode = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
    const header = decode(parts[0]);
    const payload = decode(parts[1]);
    if (!header?.alg || !payload || typeof payload !== "object") return "malformed";
    if (header.alg === "HS256" && parts[2].length !== 43) return "signature_length";
    const now = Date.now() / 1000;
    if (typeof payload.exp === "number" && payload.exp <= now) return "expired_claim";
    if (typeof payload.nbf === "number" && payload.nbf > now) return "future_claim";
    return "jwt_shape_ok";
  } catch {
    return "malformed";
  }
}
const validMoney = (v: unknown): number | null => {
  if (typeof v !== "number" && (typeof v !== "string" || !/^[0-9]+(?:[.][0-9]{1,2})?$/.test(v)))
    return null;
  const n = Number(v),
    cents = Math.round(n * 100);
  return Number.isFinite(n) && cents > 0 && Number.isSafeInteger(cents) ? cents : null;
};

Deno.serve(async (request: Request) => {
  // Staging only. The gateway also checks the JWT. Never trust eligible from a public client.
  if (Deno.env.get("SUPABASE_URL") !== "https://uwxkqxogymsrmytoklaz.supabase.co")
    return reply(503, { error: "wrong_environment" });
  if (request.method !== "POST") return reply(405, { error: "method_not_allowed" });
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json")
    return reply(415, { error: "invalid_content_type" });
  if (Number(request.headers.get("content-length") || 0) > 1024)
    return reply(413, { error: "request_too_large" });
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return reply(400, { error: "invalid_request" });
  }
  if (new TextEncoder().encode(raw).length > 1024)
    return reply(413, { error: "request_too_large" });
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return reply(400, { error: "invalid_json" });
  }
  const demo =
    data &&
    typeof data === "object" &&
    Object.keys(data).length === 1 &&
    (data as Record<string, unknown>).mode === "admin_demo";
  let cep = "30130110";
  if (demo) {
    const authorization = request.headers.get("authorization");
    const apikey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!authorization?.startsWith("Bearer ") || !apikey) return reply(403, { error: "forbidden" });
    // Recheck the caller's admin role and AAL2 inside Postgres. Fixed parcel and CEP only.
    try {
      const check = await fetch(
        "https://uwxkqxogymsrmytoklaz.supabase.co/rest/v1/rpc/octa_stage_admin",
        {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(4000),
          headers: { authorization, apikey, "Content-Type": "application/json" },
          body: JSON.stringify({ p_mode: "summary" }),
        },
      );
      if (!check.ok || !Number.isSafeInteger((await check.json())?.inbox))
        return reply(403, { error: "forbidden" });
    } catch {
      return reply(503, { error: "verification_unavailable" });
    }
  } else {
    const key = Deno.env.get("STAGE_SHIPPING_PROXY_KEY");
    if (!key || key.length < 32) return reply(503, { error: "shipping_not_configured" });
    if (request.headers.get("x-octa-shipping-key") !== key)
      return reply(403, { error: "forbidden" });
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      Object.keys(data).some((k) => k !== "destinationCep" && k !== "eligible") ||
      (data as Record<string, unknown>).eligible !== true
    )
      return reply(422, { error: "manual_shipping_review_required" });
    const inputCep = (data as Record<string, unknown>).destinationCep;
    if (typeof inputCep !== "string" || !/^[0-9]{5}-?[0-9]{3}$/.test(inputCep))
      return reply(422, { error: "invalid_destination_cep" });
    cep = inputCep;
  }
  const token = Deno.env.get("STAGE_SUPERFRETE_API_TOKEN")?.trim().replace(/^Bearer\s+/i, "");
  if (!token)
    return demo
      ? reply(200, { state: "missing_sandbox_token", paymentAvailable: false })
      : reply(503, { error: "shipping_not_configured" });
  if (demo) console.info("sandbox_quote_format", credentialHint(token));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), demo ? 20000 : 8000);
  try {
    const upstream = await fetch(API, {
      method: "POST",
      redirect: "error",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "OctaLabs/1.0 (suporte@octalabs.com.br)",
      },
      body: JSON.stringify({
        from: { postal_code: ORIGIN_CEP },
        to: { postal_code: cep.replace("-", "") },
        services: "1,2",
        package: PARCEL,
        options: { own_hand: false, receipt: false, insurance_value: 0 },
      }),
    });
    if (!upstream.ok) {
      console.warn("sandbox_quote_provider_status", upstream.status);
      return reply(502, {
        error: "shipping_provider_unavailable",
        providerStatus: upstream.status,
      });
    }
    const result: unknown = await upstream.json();
    if (!Array.isArray(result)) {
      console.warn("sandbox_quote_invalid_response");
      return reply(502, { error: "invalid_shipping_response" });
    }
    const rates = [];
    for (const item of result) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const x = item as Record<string, unknown>;
      const cents = validMoney(x.price);
      const carrier =
        x.company && typeof x.company === "object" && !Array.isArray(x.company)
          ? (x.company as Record<string, unknown>).name
          : null;
      if (
        x.has_error !== false ||
        ![1, 2].includes(Number(x.id)) ||
        cents === null ||
        typeof x.name !== "string" ||
        typeof carrier !== "string" ||
        !Number.isSafeInteger(x.delivery_time) ||
        Number(x.delivery_time) < 1
      )
        continue;
      rates.push({
        serviceId: Number(x.id),
        name: x.name,
        carrier,
        priceCents: cents,
        deliveryDays: x.delivery_time,
      });
    }
    return reply(200, {
      originCep: ORIGIN_CEP,
      destinationCep: cep.replace("-", ""),
      parcel: PARCEL,
      rates,
      paymentAvailable: false,
    });
  } catch (error) {
    console.warn(controller.signal.aborted ? "sandbox_quote_timeout" :
      error instanceof SyntaxError ? "sandbox_quote_invalid_json" : "sandbox_quote_network_error");
    return reply(502, { error: "shipping_provider_unavailable" });
  } finally {
    clearTimeout(timer);
  }
});
