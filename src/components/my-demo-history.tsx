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
        units: z.number().int().nonnegative().safe(),
      })
      .strict(),
  )
  .max(20);

export function MyDemoHistory({ accountId, verified }: { accountId: string; verified: boolean }) {
  const history = useQuery({
    queryKey: ["my-demo-history", accountId],
    enabled: verified,
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase.rpc("octa_my_demo_history", {}).abortSignal(signal);
      if (error) throw new Error("history_unavailable");
      return historySchema.parse(data);
    },
  });
  return (
    <section className="rounded-xl border p-4 space-y-3">
      <h2 className="font-semibold">Meus pedidos de teste</h2>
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
          ) : !history.data.length ? (
            <p>Nenhum pedido de teste registrado.</p>
          ) : (
            history.data.map((row) => (
              <details key={row.id} className="border-t pt-3 text-sm">
                <summary className="cursor-pointer font-medium">
                  #{row.id.slice(0, 8)} · {labels[row.status]}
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
