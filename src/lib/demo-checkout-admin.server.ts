/** Fixed, fictitious admin-only checkout fixture. No payment APIs are used. */
export type DemoAttempt = { status: number; orderId?: string; created?: boolean; totalCents?: number; error?: string };
type RpcResult = { data: unknown; error: { code?: string } | null };
type DemoDeps = {
  linkedBuyer: (appUserId: string) => Promise<RpcResult>;
  lookup: (params: Record<string, unknown>) => Promise<RpcResult>;
  create: (params: Record<string, unknown>) => Promise<RpcResult>;
  quote: () => Promise<RpcResult>;
};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (status: number, error: string): DemoAttempt => ({ status, error });
const row = (data: unknown): Record<string, unknown> | null =>
  data && typeof data === "object" && !Array.isArray(data) ? data as Record<string, unknown> : null;

function orderResult(data: unknown, created: boolean | undefined): DemoAttempt {
  const item = Array.isArray(data) && data.length === 1 ? row(data[0]) : null;
  if (!item || typeof item["order_id"] !== "string" || !uuid.test(item["order_id"]) ||
    !Number.isSafeInteger(item["total_cents"]) || Number(item["total_cents"]) <= 0)
    return fail(502, "Resposta de pedido inválida.");
  const flag = created === undefined ? item["created"] : created;
  if (typeof flag !== "boolean") return fail(502, "Resposta de pedido inválida.");
  return { status: 200, orderId: item["order_id"], created: flag, totalCents: Number(item["total_cents"]) };
}

export async function runAdminDemoCheckout(
  admin: boolean, userId: string, key: string, deps: DemoDeps,
): Promise<DemoAttempt> {
  // No credentials or external DB reads before authorization.
  if (!admin) return fail(403, "Acesso restrito a administradores.");
  if (!uuid.test(userId) || !uuid.test(key)) return fail(422, "Identificador de teste inválido.");
  try {
    const link = await deps.linkedBuyer(userId);
    if (link.error) return fail(503, "Vínculo de homologação indisponível.");
    const buyer = row(link.data)?.["buyer_id"];
    if (typeof buyer !== "string" || !uuid.test(buyer)) return fail(403, "Conta sem vínculo de homologação autorizado.");
    const params = { p_buyer_id: buyer, p_idempotency_key: key,
      p_sku: "kit-pesquisa-bioquimica", p_quantity: 1,
      p_shipping_service: "SEDEX", p_destination_cep: "30130110" };
    const existing = await deps.lookup(params);
    if (existing.error) return fail(existing.error.code === "23505" ? 409 : 503, "Consulta do pedido demonstrativo indisponível.");
    if (!Array.isArray(existing.data)) return fail(502, "Resposta de consulta inválida.");
    if (existing.data.length) return orderResult(existing.data, false);
    const quote = await deps.quote();
    if (quote.error) return fail(503, "Cotação SuperFrete indisponível; nenhum pedido criado.");
    const response = row(quote.data);
    const rates = response?.["rates"];
    if (response?.["paymentAvailable"] !== false || !Array.isArray(rates)) return fail(502, "Resposta de frete inválida.");
    const service = rates.map(row).find(rate => rate?.["serviceId"] === 2 && rate?.["name"] === "SEDEX");
    const cost = service?.["priceCents"];
    if (!Number.isSafeInteger(cost) || Number(cost) <= 0) return fail(422, "Serviço SEDEX indisponível.");
    const result = await deps.create({ ...params, p_shipping_cents: cost });
    if (result.error) return fail(result.error.code === "23505" ? 409 : 503, "Pedido demonstrativo indisponível.");
    return orderResult(result.data, undefined);
  } catch {
    return fail(503, "Homologação temporariamente indisponível.");
  }
}
