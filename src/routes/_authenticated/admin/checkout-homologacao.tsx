import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { executeAdminDemoCheckout } from "@/lib/demo-checkout-admin.functions";
import { AdminAccessBoundary } from "@/components/admin-access-boundary";
import { AdminNavigation } from "@/components/admin-navigation";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/checkout-homologacao")({
  head: () => ({ meta: [{ title: "Homologação de checkout — OCTA Labs" }, { name: "description", content: "Verificação administrativa do checkout demonstrativo OCTA Labs, sem pagamentos." }, { property: "og:title", content: "Homologação de checkout — OCTA Labs" }, { property: "og:description", content: "Verificação administrativa do checkout demonstrativo OCTA Labs, sem pagamentos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: CheckoutHomologacao,
});
type Attempt = { shippingPending?: boolean; status: number; orderId?: string | undefined; created?: boolean | undefined; totalCents?: number | undefined; error?: string | undefined };
function CheckoutHomologacao() {
  return <AdminAccessBoundary><CheckoutHomologacaoContent /></AdminAccessBoundary>;
}
function CheckoutHomologacaoContent() {
  const runDemo = useServerFn(executeAdminDemoCheckout);
  const attempt = (key: string): Promise<Attempt> => runDemo({ data: { key } });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ first: Attempt; second: Attempt; passed: boolean } | null>(null);
  const [error, setError] = useState("");
  async function run() {
    setBusy(true); setError(""); setResult(null);
    try {
      const key = crypto.randomUUID();
      const first = await attempt(key);
      if (first.status !== 200 || !first.orderId || first.created !== true) {
        setResult({ first, second: { status: 0, error: "Não executado" }, passed: false }); return;
      }
      const second = await attempt(key);
      const passed = second.status === 200 && second.created === false &&
        second.orderId === first.orderId && second.totalCents === first.totalCents;
      setResult({ first, second, passed });
    } catch { setError("Não foi possível concluir o teste. Nenhuma cobrança foi criada."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-3xl p-6 space-y-6">
    <h1 className="text-2xl font-bold">Homologação do checkout B2B</h1>
    <p>Teste administrativo com Kit de Pesquisa Bioquímica fictício. Não gera Pix nem habilita pagamentos.</p>
    <AdminNavigation current="demo" />
    <Button type="button" onClick={() => void run()} disabled={busy}>{busy ? "Testando…" : "Executar teste autenticado de idempotência"}</Button>
    {error && <p role="alert">{error}</p>}
    {result && <section aria-live="polite" className="space-y-3">
      <h2 className="font-semibold">{result.passed ? "Teste aprovado" : "Teste não aprovado"}</h2>
      <p>Primeira chamada: HTTP {result.first.status}; created={String(result.first.created)}; {result.first.error ?? ""}</p>
      <p>Segunda chamada: HTTP {result.second.status}; created={String(result.second.created)}; {result.second.error ?? ""}</p>
      {result.first.orderId && <p>Pedido: {result.first.orderId}</p>}
      {result.first.totalCents !== undefined && <p>{result.first.shippingPending ? "Subtotal demonstrativo (frete pendente)" : "Total"} {(result.first.totalCents / 100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>}
    </section>}
  </main>;
}
