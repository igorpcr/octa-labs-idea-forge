import { assessPixDeposit } from "./blackpix-reconciliation.server";

// Only fixed fixtures. No network, payment credentials or persistent state.
export function checkDemoPix(orderId: string, amountCents: number) {
  const charge = { orderId, amountCents, depositId: "demo-deposit", requestId: "demo-request" };
  const paid = { id: charge.depositId, requestId: charge.requestId, amountCents,
    currency: "BRL", status: "paid", paidAt: "2026-01-01T12:00:00Z" };
  const cases = [
    ["Pagamento pendente mantido em aberto", { status: "pending", paidAt: null }, "pending"],
    ["Diferença de um centavo rejeitada", { amountCents: amountCents - 1 }, "mismatch"],
    ["Depósito de outro pedido rejeitado", { id: "other" }, "mismatch"],
    ["Identificador de solicitação divergente rejeitado", { requestId: "other" }, "mismatch"],
    ["Moeda diferente de BRL rejeitada", { currency: "USD" }, "invalid_provider_response"],
    ["Confirmação sem data rejeitada", { paidAt: null }, "invalid_provider_response"],
    ["Confirmação compatível reconhecida", {}, "paid"],
  ] as const;
  return cases.map(([label, patch, expected]) => ({
    label, passed: assessPixDeposit(charge, { deposit: { ...paid, ...patch } }).outcome === expected,
  }));
}
