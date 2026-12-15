import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { DemoOrders, addDemo, demoKey, type DemoRecord } from "@/components/demo-orders";
import { useAccount } from "@/components/auth-context";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { executeAdminDemoCheckout, checkStageShipping } from "@/lib/demo-checkout-admin.functions";
import { AdminAccessBoundary } from "@/components/admin-access-boundary";
import { AdminNavigation } from "@/components/admin-navigation";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/checkout-homologacao")({
  head: () => ({ meta: [{ title: "Homologação de checkout — OCTA Labs" }, { name: "description", content: "Verificação administrativa do checkout demonstrativo OCTA Labs, sem pagamentos." }, { property: "og:title", content: "Homologação de checkout — OCTA Labs" }, { property: "og:description", content: "Verificação administrativa do checkout demonstrativo OCTA Labs, sem pagamentos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: CheckoutHomologacao,
});
type Attempt = { checks?: { label: string; passed: boolean }[]; shippingPending?: boolean; status: number; orderId?: string | undefined; created?: boolean | undefined; totalCents?: number | undefined; error?: string | undefined };
function CheckoutHomologacao() {
  return <AdminAccessBoundary><CheckoutHomologacaoContent /></AdminAccessBoundary>;
}
function CheckoutHomologacaoContent() {
  const { user } = useAccount();
  const client = useQueryClient();
  const active = useRef(false);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  const quote = useServerFn(checkStageShipping);
  const [shipping, setShipping] = useState("");
  const [quoting, setQuoting] = useState(false);
  async function checkShipping() {
    setQuoting(true);
    setShipping("");
    try { setShipping(await quote()); }
    catch { setShipping("Não foi possível consultar o sandbox. Confira a sessão e a configuração de homologação."); }
    finally { setQuoting(false); }
  }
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
      if (active.current && passed && user && second.checks?.length && first.totalCents === 10000 && first.shippingPending) {
        const entry = { id: first.orderId, at: Date.now(), cents: first.totalCents,
          passed: second.checks.filter(c => c.passed).length, checks: second.checks.length };
        client.setQueryData<DemoRecord[]>(demoKey(user.id), rows => addDemo(rows, entry));
      }
      setResult({ first, second, passed });
    } catch { setError("Não foi possível concluir o teste. Nenhuma cobrança foi criada."); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-3xl p-6 pb-32 space-y-6">
    <h1 className="text-2xl font-bold">Homologação do checkout B2B</h1>
    <p>Teste administrativo com Kit de Pesquisa Bioquímica fictício. Não gera Pix nem habilita pagamentos.</p>
    <AdminNavigation current="demo" />
    <Button type="button" onClick={() => void run()} disabled={busy}>{busy ? "Testando…" : "Testar pedido e conciliação simulada"}</Button>
    {error && <p role="alert">{error}</p>}
    {result && <section aria-live="polite" className="space-y-3">
      <h2 className="font-semibold">{result.passed ? "Pedido único confirmado" : "Falha na verificação do pedido"}</h2>
      <p>Primeira chamada: HTTP {result.first.status}; created={String(result.first.created)}; {result.first.error ?? ""}</p>
      <p>Segunda chamada: HTTP {result.second.status}; created={String(result.second.created)}; {result.second.error ?? ""}</p>
      {result.first.orderId && <p className="break-all">Pedido: {result.first.orderId}</p>}
      {result.first.totalCents !== undefined && <p>{result.first.shippingPending ? "Subtotal demonstrativo (frete pendente)" : "Total"} {(result.first.totalCents / 100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>}
    </section>}
    {result?.passed && result.second.checks && (
      <section className="space-y-3 rounded-xl border p-4" aria-live="polite">
        <h2 className="font-semibold">BlackPix · Conciliação simulada</h2>
        <p>O servidor avaliou respostas fictícias. Nenhuma cobrança foi emitida e o pedido continua em aberto.</p>
        <p className="font-medium">{result.second.checks.filter(c => c.passed).length} de {result.second.checks.length} verificações aprovadas</p>
        <ul className="space-y-2 text-sm">
          {result.second.checks.map(c => <li key={c.label} className="flex gap-2">
            <strong className={c.passed ? "text-emerald-700" : "text-red-700"}>{c.passed ? "OK" : "Falha"}</strong>
            <span>{c.label}</span>
          </li>)}
        </ul>
      </section>
    )}
    {user && import.meta.env["VITE_SUPABASE_URL"] === "https://uwxkqxogymsrmytoklaz.supabase.co" && <DemoOrders admin accountId={user.id} />}
    {import.meta.env["VITE_SUPABASE_URL"] === "https://uwxkqxogymsrmytoklaz.supabase.co" && (
      <section className="space-y-3 border-t pt-5">
        <h2 className="font-semibold">SuperFrete · Ambiente de testes</h2>
        <p>Simulação de 33239-210 para 30130-110 com caixa de 20 × 15 × 10 cm e 1 kg. A consulta não altera o pedido nem emite etiqueta.</p>
        <Button type="button" variant="outline" disabled={quoting} onClick={() => void checkShipping()}>
          {quoting ? "Consultando…" : "Consultar PAC e SEDEX"}
        </Button>
        <p role="status">{shipping}</p>
      </section>
    )}
  </main>;
}
