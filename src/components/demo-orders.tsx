import { useQuery } from "@tanstack/react-query";

export type DemoRecord = { id: string; at: number; cents: number; passed: number; checks: number };
export const demoKey = (accountId: string) => ["stage-demo-orders", accountId] as const;
export function addDemo(rows: DemoRecord[] = [], entry: DemoRecord) {
  return [entry, ...rows.filter((row) => row.id !== entry.id)].slice(0, 20);
}
export function DemoOrders({ accountId, admin = false }: { accountId: string; admin?: boolean }) {
  const { data = [] } = useQuery<DemoRecord[]>({
    queryKey: demoKey(accountId),
    enabled: false,
    gcTime: Infinity,
    queryFn: async () => [],
  });
  const money = (value: number) =>
    (value / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return (
    <section className="space-y-3 rounded-xl border bg-background p-4">
      <h2 className="font-semibold">
        {admin ? "Resumo dos meus testes" : "Meus pedidos de teste"}
      </h2>
      <p className="text-sm text-muted-foreground">
        Até 20 simulações desta conta na aba atual. A lista é limpa ao sair ou recarregar a página.
      </p>
      {!data.length ? (
        <p>Nenhum pedido de teste nesta sessão.</p>
      ) : (
        <>
          {admin && (
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-muted p-3">
                Pedidos únicos<strong className="block text-xl">{data.length}</strong>
              </div>
              <div className="rounded-lg bg-muted p-3">
                Com falha na simulação
                <strong className="block text-xl">
                  {data.filter((row) => row.passed !== row.checks).length}
                </strong>
              </div>
            </div>
          )}
          {data.map((row) => (
            <details key={row.id} className="border-t pt-3 text-sm">
              <summary className="cursor-pointer font-medium">
                Pedido #{row.id.slice(0, 8)} · {money(row.cents)}
                <span className="mt-1 block text-muted-foreground">
                  Frete pendente · Sem cobrança
                </span>
              </summary>
              <div className="mt-3 space-y-2">
                <p>Consultado em {new Date(row.at).toLocaleString("pt-BR")}</p>
                <p className="break-all">{row.id}</p>
                <p>1 × Kit de Pesquisa Bioquímica fictício</p>
                <p>Subtotal de {money(row.cents)} sem frete</p>
                <p>Sem envio ou código de rastreamento.</p>
                {admin && (
                  <p>
                    Conciliação simulada · {row.passed} de {row.checks} verificações aprovadas
                  </p>
                )}
              </div>
            </details>
          ))}
        </>
      )}
    </section>
  );
}
