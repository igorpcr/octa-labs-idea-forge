import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { pixHomologation } from "@/lib/blackpix-homologation.functions";
import { Button } from "@/components/ui/button";

export function BlackPixHomologation() {
  const execute = useServerFn(pixHomologation);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof pixHomologation>> | null>(null);
  const [error, setError] = useState("");
  async function run(start: boolean) {
    setBusy(true); setError("");
    try { setResult(await execute({ data: { start } })); }
    catch { setError("Não foi possível consultar o teste. Verifique a sessão e consulte novamente sem criar outra cobrança."); }
    finally { setBusy(false); }
  }
  const labels = { not_started:"Ainda não iniciado", reserved:"Reserva local encontrada, mas ainda não há ID de depósito confirmado pela BlackPix. Isso não comprova a criação nem o pagamento do PIX. Não será criada outra cobrança.",
    pending:"Aguardando pagamento", paid:"Pagamento confirmado no banco OCTA", provider_paid_local_pending:"BlackPix confirma pagamento; atualização local ainda pendente",
    unavailable:"Verificação indisponível ou divergente", closed:"Cobrança não disponível para pagamento" };
  return <section className="mt-8 space-y-4 rounded-lg border border-border p-5">
    <h2 className="text-xl font-semibold">Homologação financeira isolada</h2>
    <p className="text-sm text-muted-foreground">Uma única cobrança PIX real de R$ 1,00, sem venda de produtos. O checkout público permanece bloqueado. Nunca pague se o valor ou o destinatário estiverem incorretos.</p>
    <div className="flex flex-wrap gap-3">
      <Button type="button" disabled={busy || result?.state !== "not_started"} onClick={() => void run(true)}>Gerar PIX teste de R$ 1,00</Button>
      <Button type="button" variant="outline" disabled={busy} onClick={() => void run(false)}>Consultar status</Button>
    </div>
    {result === null && !busy && <p className="text-sm text-muted-foreground">Consulte o status antes de iniciar o teste.</p>}
    {busy && <p role="status">Consultando BlackPix…</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    {result && <div aria-live="polite" className="space-y-2 text-sm">
      <p>{labels[result.state]}</p>
      {result.state === "reserved" && <p>Verifique a cobrança original no painel BlackPix pela descrição “Homologacao PIX OCTA - teste sem venda” e valor de R$ 1,00. Preserve a reserva até identificar a resposta do provedor. Não gere outra cobrança nem confirme pagamento manualmente.</p>}
      {result.orderId && <p className="break-all">Pedido de teste: {result.orderId}</p>}
      {result.depositId && <p className="break-all">Depósito: {result.depositId}</p>}
      {result.providerHttp && <p>HTTP do provedor: {result.providerHttp}</p>}
      {result.pixCode && <div className="space-y-2">
        <label htmlFor="test-pix-code" className="block font-medium">Pix Copia e Cola validado</label>
        <textarea id="test-pix-code" readOnly value={result.pixCode} className="w-full break-all rounded-md border border-input bg-background p-3" rows={4} />
        <Button type="button" variant="outline" onClick={async () => {
          try { await navigator.clipboard.writeText(result.pixCode!); setError(""); }
          catch { setError("Selecione e copie o código manualmente."); }
        }}>Copiar PIX</Button>
        <p>Validade: {new Date(result.expiresAt!).toLocaleString("pt-BR")}</p>
      </div>}
      {result.paidAt && <p>Confirmado em: {new Date(result.paidAt).toLocaleString("pt-BR")}</p>}
    </div>}
  </section>;
}
