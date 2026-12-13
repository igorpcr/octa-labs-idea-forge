import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { checkBlackPixUsdt, registerBlackPixUsdt } from "@/lib/blackpix-diagnostics.functions";
import type { UsdtIssue, UsdtReconciliation, UsdtProviderCheck } from "@/lib/blackpix-usdt-reconciliation.server";

const labels: Record<UsdtIssue, string> = {
  invalid_event: "Aviso com dados inválidos", conflicting_event_id: "ID de aviso conflitante",
  identity_mismatch: "Dados do depósito divergentes", conflicting_paid_events: "Confirmações conflitantes", conflicting_terminal_events: "Avisos de encerramento conflitantes",
  shared_transaction: "Transação associada a mais de um depósito", shared_request: "Solicitação associada a mais de um depósito", missing_creation: "Aviso de criação não encontrado",
  missing_confirmations: "Confirmações de rede insuficientes", amount_difference: "Valor recebido diferente do solicitado",
  invalid_credit: "Valor líquido informado superior ao recebido",
};
const failureLabels: Record<NonNullable<UsdtProviderCheck["reason"]>, string> = {
  invalid_id: "Identificador do depósito inválido",
  configuration: "Credencial não configurada no servidor",
  timeout: "Tempo limite da consulta excedido",
  transport: "Falha de comunicação com o provedor",
  redirect: "Redirecionamento bloqueado para proteger a credencial",
  invalid_response: "Resposta do provedor não é um JSON válido",
  unknown: "Falha inesperada durante a consulta",
};
const display = (value: string | null) => value === null ? "—" : value.replace(".", ",") + " USDT";

export function BlackPixUsdtReconciliation() {
  const check = useServerFn(checkBlackPixUsdt);
  const register = useServerFn(registerBlackPixUsdt);
  const [result, setResult] = useState<UsdtReconciliation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [registered, setRegistered] = useState<number | null>(null);
  async function refresh() {
    setBusy(true); setError(false); setResult(null); setRegistered(null);
    try { setResult(await check()); } catch { setError(true); } finally { setBusy(false); }
  }
  async function record() {
    setBusy(true); setError(false); setRegistered(null);
    try {
      const response = await register();
      if (response.state !== "recorded") setError(true);
      else { setRegistered(response.recordedCount); setResult(response.reconciliation); }
    } catch { setError(true); } finally { setBusy(false); }
  }
  return (
    <section className="mt-8 space-y-4 rounded-lg border border-border p-5" aria-labelledby="usdt-title">
      <h2 id="usdt-title" className="text-xl font-semibold">Conciliação de depósitos USDT</h2>
      <p className="text-sm text-muted-foreground">Consulta somente leitura: verifica os avisos autenticados contra a API BlackPix na rede BEP20. Até 12 depósitos por consulta. Nenhum saldo é creditado pelo aplicativo e nenhum pagamento é liberado.</p>
      <Button type="button" disabled={busy} onClick={() => void refresh()}>{busy ? "Consultando…" : "Consultar depósitos USDT"}</Button>
      <p className="text-sm text-muted-foreground">Registrar avisos encerra somente o histórico de depósitos terminais conferidos pela API, sem divergências. Nenhum saldo é alterado; avisos em revisão permanecem pendentes.</p>
      <Button type="button" variant="outline" disabled={busy || result?.state !== "checked"} onClick={() => void record()}>Registrar avisos verificados</Button>
      {registered !== null && <p role="status">Avisos regularizados nesta operação: {registered}. Histórico preservado; nenhum saldo creditado.</p>}
      {(error || result?.state === "unavailable") && <p role="alert" className="text-destructive">Não foi possível consultar os avisos USDT.</p>}
      {result?.state === "checked" && <div className="space-y-4" aria-live="polite">
        <p className="text-sm">Avisos: {result.eventCount} · Repetições: {result.duplicateEvents} · Inválidos: {result.invalidEvents}</p>
        {result.truncated && <p role="alert">Histórico parcial: exibindo os 500 avisos mais recentes. Não use este recorte para fechar o saldo.</p>}
        {result.invalidEvents > 0 && <p role="alert">Existem avisos não classificados. Revise o histórico antes da conciliação.</p>}
        {result.deposits.length === 0 && <p>Nenhum depósito BEP20 identificado.</p>}
        {result.deposits.map(d => <article key={d.reference} className="space-y-2 rounded-md border border-border p-4 text-sm">
          <h3 className="font-semibold">Depósito {d.reference} · {d.network}</h3>
          <p className="font-medium">{d.state === "awaiting_payment" ? "Aviso de criação recebido" : d.state === "review_required" ? "Revisão necessária" : d.state === "terminal_event_unverified" ? "Aviso de encerramento recebido" : "Aviso de pagamento recebido"}</p>
          {d.provider && <p role="status">API: {({
            matched: "Dados conferidos com o provedor", mismatch: "Divergência ou aviso ausente",
            unavailable: "Consulta indisponível", rejected: "Chave rejeitada", not_found: "Depósito não encontrado",
            not_checked: "Consulta não realizada",
          })[d.provider.status]}{d.provider.reason ? " — " + failureLabels[d.provider.reason] : ""}{d.provider.httpStatus !== null ? " (HTTP " + d.provider.httpStatus + ")" : ""}{d.provider.depositStatus ? " · Status BlackPix: " + ({
            pending: "Pendente", confirming: "Confirmando", paid: "Creditado pelo provedor",
            expired: "Expirado", failed: "Falha", review: "Em revisão", processing: "Processando",
          })[d.provider.depositStatus] : ""}</p>}
          <dl className="grid grid-cols-2 gap-2">
            <dt>Solicitado</dt><dd>{display(d.requested)}</dd>
            <dt>Recebido (aviso)</dt><dd>{display(d.received)}</dd>
            <dt>Líquido (aviso)</dt><dd>{display(d.credited)}</dd>
            <dt>Diferença (solicitado − recebido)</dt><dd>{display(d.difference)}</dd>
            <dt>Taxa informada</dt><dd>{d.feePercent === null ? "—" : d.feePercent + "%"}</dd>
            <dt>Confirmações</dt><dd>{d.confirmations === null ? "—" : d.confirmations + " / " + d.requiredConfirmations}</dd>
          </dl>
          {d.issues.length > 0 && <ul className="list-disc pl-5">{d.issues.map(issue => <li key={issue}>{labels[issue]}</li>)}</ul>}
        </article>)}
      </div>}
    </section>
  );
}
