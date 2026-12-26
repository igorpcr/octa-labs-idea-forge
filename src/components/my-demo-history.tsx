import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const labels = {
  documentation_pending: "Documentação pendente",
  documentation_received: "Documentação recebida",
  reviewed: "Pedido revisado",
  cancelled: "Pedido cancelado",
  draft: "Rascunho",
  shipping_pending: "Frete pendente",
  ready: "Pronto para revisão",
  failed: "Falha no pedido",
};
export const historySchema = z
  .array(
    z
      .object({
        id: z.string().uuid(),
        created_at: z.string().datetime({ offset: true }),
        status: z.enum(["draft", "shipping_pending", "ready", "failed", "documentation_pending", "documentation_received", "reviewed", "cancelled"]),
        subtotal_cents: z.number().int().nonnegative().safe(),
        discount:z.number().int().nonnegative().optional(),
        tracking:z.string().optional(),
        updates:z.array(z.object({at:z.string().datetime({offset:true}),event:z.string()}).strict()).optional(),
        lines: z.array(z.object({title:z.string(), quantity:z.number().int().positive(), unit:z.number().int().nonnegative()}).strict()).optional(),
        mail: z.array(z.object({
          at: z.string().datetime({ offset: true }),
          result: z.enum(["failed", "simulated"]),
        }).strict()).min(1).max(3).optional(),
        units: z.number().int().nonnegative().safe(),
      })
      .strict(),
  )
  .max(20);

// No recipient or delivery credentials on the client. A future adapter must
// build this payload on the server from trusted order data only.
export function confirmationEmail(orderId: string) {
  const id = z.string().uuid().parse(orderId);
  const subject = "[Teste] OCTA Labs · Simulação registrada #" + id.slice(0, 8);
  const note = "Nenhuma cobrança ou postagem foi gerada. Você pode acompanhar a simulação em Minha conta.";
  const text = [subject, "Pedido " + id, note].join("\n\n");
  const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8">
    <body style="margin:0;background:#0c1320;color:#f5f7fc;font:15px/1.5 Arial,sans-serif">
    <div style="max-width:520px;padding:20px;margin:auto">
    <strong style="letter-spacing:3px">OCTA LABS</strong>
    <p style="color:#75e5bd">HOMOLOGAÇÃO · E-MAIL SIMULADO</p>
    <h1 style="font-size:21px">Simulação registrada</h1>
    <p style="overflow-wrap:anywhere;color:#c5d1e4">Pedido ${id}</p>
    <p>${note}</p></div></body></html>`;
  return { subject, text, html, idempotencyKey: "simulation_created_v1:" + id };
}

export function MailPreview({ row }: { row: z.infer<typeof historySchema>[number] }) {
  if (!row.mail) return null;
  const ok = row.mail.at(-1)?.result === "simulated";
  const message = confirmationEmail(row.id);
  return <section className="mt-4 space-y-2 border-t pt-3">
    <h3 className="font-semibold">{ok ? "E-mail simulado" : "Falha na simulação do e-mail"}</h3>
    <p>Nenhum e-mail foi enviado. O pedido continua registrado.</p>
    <ol>{row.mail.map((entry, i) => <li key={i}>
      Tentativa {i + 1} · {new Date(entry.at).toLocaleString("pt-BR")} · {entry.result === "simulated" ? "Simulada" : "Falhou"}
    </li>)}</ol>
    <details><summary className="cursor-pointer underline">Prévia do e-mail</summary>
      <p className="my-2">{message.subject}</p>
      <iframe loading="lazy" className="w-full rounded-lg" height="350" sandbox="" title={message.subject} srcDoc={message.html} />
    </details>
  </section>;
}

export function useHistory(accountId:string,verified:boolean) {
  return useQuery({
    queryKey: ["my-demo-history", accountId],
    enabled: verified,
    retry: false,
    refetchInterval: verified ? 60000 : false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase.rpc("octa_customer_history", {}).abortSignal(signal);
      if (error) throw new Error("history_unavailable");
      return historySchema.parse(data);
    },
  });
}

export function MyDemoHistory({ accountId, verified, notifications=false }: { accountId: string; verified: boolean; notifications?: boolean }) {
  const history=useHistory(accountId,verified);
  const rows=history.data?.filter(r=>!notifications||r.mail?.length||r.updates?.length)??[];
  return (
    <section className="rounded-xl border p-4 space-y-3">
      <h2 className="font-semibold">{notifications?"Notificações":"Meus pedidos de teste"}</h2>
      {!verified ? (
        <p>Confirme o segundo fator para consultar o histórico.</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            Até 20 pedidos recentes da sua conta. As simulações não geram cobranças nem envios.
          </p>
          {history.isError ? (
            <p role="alert">
              Não foi possível consultar o histórico. Confira sua sessão e tente novamente.
            </p>
          ) : history.isPending ? (
            <p role="status">Consultando pedidos…</p>
          ) : !rows.length ? (
            <p>{notifications?"Nenhuma notificação recente.":"Nenhum pedido de teste registrado."}</p>
          ) : (
            rows.map((row) => (
              <details key={row.id} className="border-t pt-3 text-sm">
                <summary className="cursor-pointer font-medium">
                  #{row.id.slice(0, 8)} · {notifications?(row.updates?.[0]?.event??"Confirmação da simulação"):labels[row.status]}
                  <span className="block mt-1 text-muted-foreground">
                    {new Date(row.created_at).toLocaleString("pt-BR")} ·{" "}
                    {(row.subtotal_cents / 100).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}{" "}
                    sem frete
                  </span>
                </summary>
                <p className="mt-3 break-all">Pedido {row.id}</p>
                <p>
                  {row.units} {row.units === 1 ? "unidade" : "unidades"} · Sem cobrança
                </p>
                {!notifications&&<ul className="my-3 space-y-2">{row.lines?.map((line,i)=><li key={i} className="break-words">
                  {line.quantity} × {line.title} · {(line.unit/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} por unidade
                </li>)}</ul>}
                {!!row.discount&&<p>Desconto aplicado · {(row.discount/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p>}
                {row.tracking&&<p>Rastreio de teste · {row.tracking}</p>}
                {row.updates?.map((e,i)=><p key={i}>{new Date(e.at).toLocaleString("pt-BR")} · {e.event}</p>)}
                <MailPreview row={row} />
              </details>
            ))
          )}
          <Button
            type="button"
            variant="outline"
            disabled={history.isFetching}
            onClick={() => void history.refetch()}
          >
            {history.isFetching ? "Atualizando…" : "Atualizar histórico"}
          </Button>
        </>
      )}
    </section>
  );
}
