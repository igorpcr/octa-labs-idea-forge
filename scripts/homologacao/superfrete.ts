import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ORIGIN_CEP = "33239210";
const PARCEL = { height: 10, width: 15, length: 20, weight: 1 };
const API = "https://sandbox.superfrete.com/api/v0/calculator";
const reply = (status: number, body: unknown) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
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
  const key = Deno.env.get("STAGE_SHIPPING_PROXY_KEY");
  if (!key || key.length < 32) return reply(503, { error: "shipping_not_configured" });
  if (request.headers.get("x-octa-shipping-key") !== key) return reply(403, { error: "forbidden" });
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
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    Object.keys(data).some((k) => k !== "destinationCep" && k !== "eligible") ||
    (data as Record<string, unknown>).eligible !== true
  )
    return reply(422, { error: "manual_shipping_review_required" });
  const cep = (data as Record<string, unknown>).destinationCep;
  if (typeof cep !== "string" || !/^[0-9]{5}-?[0-9]{3}$/.test(cep))
    return reply(422, { error: "invalid_destination_cep" });
  const token = Deno.env.get("STAGE_SUPERFRETE_API_TOKEN");
  if (!token) return reply(503, { error: "shipping_not_configured" });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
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
    if (!upstream.ok)
      return reply(502, {
        error: "shipping_provider_unavailable",
        providerStatus: upstream.status,
      });
    const result: unknown = await upstream.json();
    if (!Array.isArray(result)) return reply(502, { error: "invalid_shipping_response" });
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
  } catch {
    return reply(502, { error: "shipping_provider_unavailable" });
  } finally {
    clearTimeout(timer);
  }
});
