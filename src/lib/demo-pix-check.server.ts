import { assessPixDeposit } from "./blackpix-reconciliation.server";

// Only fixed fixtures. No network, payment credentials or persistent state.
export function checkDemoPix(orderId: string, amountCents: number) {
  const charge = { orderId, amountCents, depositId: "demo-deposit", requestId: "demo-request" };
  const paid = {
    id: charge.depositId,
    requestId: charge.requestId,
    amountCents,
    currency: "BRL",
    status: "paid",
    paidAt: "2026-01-01T12:00:00Z",
  };
  const cases = [
    ["Pagamento pendente mantido em aberto", { status: "pending", paidAt: null }, "pending"],
    ["Pix expirado sem baixa financeira", { status: "expired", paidAt: null }, "pending"],
    ["Pix cancelado sem baixa financeira", { status: "canceled", paidAt: null }, "pending"],
    ["Diferença de um centavo rejeitada", { amountCents: amountCents - 1 }, "mismatch"],
    ["Depósito de outro pedido rejeitado", { id: "other" }, "mismatch"],
    ["Identificador de solicitação divergente rejeitado", { requestId: "other" }, "mismatch"],
    ["Moeda diferente de BRL rejeitada", { currency: "USD" }, "invalid_provider_response"],
    ["Confirmação sem data rejeitada", { paidAt: null }, "invalid_provider_response"],
    ["Confirmação compatível reconhecida", {}, "paid"],
  ] as const;
  return cases.map(([label, patch, expected]) => ({
    label,
    passed: assessPixDeposit(charge, { deposit: { ...paid, ...patch } }).outcome === expected,
  }));
}

import { createHmac, randomUUID } from "node:crypto";
import { receiveBlackPixNotification } from "./blackpix-notification.server";
import { pixCrc16, validatePixCopyPasteCode } from "./blackpix-pix-code.server";

export async function verifyDemoFlow(orderId: string, amountCents: number) {
  const checks: { label: string; passed: boolean }[] = checkDemoPix(orderId, amountCents);
  const field = (tag: string, value: string) => tag + String(value.length).padStart(2, "0") + value;
  const account = field("00", "br.gov.bcb.pix") + field("25", "pix.example.invalid/test");
  const body =
    "000201010212" +
    field("26", account) +
    "520400005303986" +
    field("54", (amountCents / 100).toFixed(2)) +
    "5802BR5905TESTE6005TESTE62070503***6304";
  const code = body + pixCrc16(body);
  checks.push(
    {
      label: "Valor do Pix copia e cola conferido",
      passed: validatePixCopyPasteCode(code, amountCents) === "valid_amount_embedded",
    },
    {
      label: "Código adulterado rejeitado",
      passed: validatePixCopyPasteCode(code.replace("TESTE", "OUTRO"), amountCents) === "invalid",
    },
  );
  const secret = randomUUID();
  const timestamp = Math.floor(Date.now() / 1000);
  const payload = JSON.stringify({ type: "fixture", status: "paid" });
  const mac = createHmac("sha256", secret)
    .update(timestamp + "." + payload)
    .digest("hex");
  const inbox = new Set<string>();
  let calls = 0;
  const notify = (raw: string) =>
    receiveBlackPixNotification(
      new Request("https://example.invalid", {
        method: "POST",
        body: raw,
        headers: { "X-BlackPix-Signature": "t=" + timestamp + ",v1=" + mac },
      }),
      secret,
      {
        store: async (digest) => {
          inbox.add(digest);
        },
        reconcile: async () => {
          calls++;
        },
      },
    );
  const invalid = await notify(payload + " ");
  checks.push({
    label: "Webhook alterado recusado",
    passed: invalid.status === 401 && !inbox.size && !calls,
  });
  const valid = await notify(payload);
  checks.push({
    label: "Webhook assinado encaminhado para verificação",
    passed: valid.status === 200 && calls === 1,
  });
  const duplicate = await notify(payload);
  checks.push({
    label: "Reenvio manteve um único registro simulado",
    passed: duplicate.status === 200 && inbox.size === 1,
  });
  return checks;
}
