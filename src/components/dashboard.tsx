import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

const count=z.number().int().nonnegative().safe();
export const metrics=z.object({
  asOf:z.string().datetime({offset:true}), days:count, accounts:count, catalog:count,
  checkout:count, demo:count, pendingShipping:count, pendingDocs:count,
  simulated:count, failed:count, withoutMail:count,
}).strict().refine(v=>v.simulated+v.failed+v.withoutMail===v.checkout+v.demo &&
 v.pendingShipping+v.pendingDocs<=v.checkout+v.demo);
type Stats=z.infer<typeof metrics>;
export function Snapshot({data:d}:{data:Stats}){
 const total=d.checkout+d.demo;
 const mail=[["Simuladas",d.simulated],["Com falha",d.failed],["Sem registro",d.withoutMail]] as const;
 return <section className="space-y-5" aria-label="Indicadores da homologação">
   <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
   {([["Pedidos de teste",total],["Checkout",d.checkout],["Demonstrações",d.demo]] as const).map(([label,n],i)=>
     <div key={label} className={"rounded-xl p-4 "+(i?"bg-slate-900":"col-span-2 bg-emerald-300 text-slate-950 sm:col-span-1")}>
       <p className="text-sm">{label}</p><p className="mt-3 text-3xl font-bold tabular-nums">{n}</p>
     </div>)}
   </div>
   {total===0&&<p>Nenhum pedido no período selecionado.</p>}
   <div className="grid gap-4 sm:grid-cols-2">
     <section className="rounded-xl border border-slate-800 p-5"><h2 className="mb-4 font-semibold">Pendências</h2>
       <p className="flex justify-between py-2">Frete pendente <strong>{d.pendingShipping}</strong></p>
       <p className="flex justify-between py-2">Documentação <strong>{d.pendingDocs}</strong></p>
     </section>
     <section className="rounded-xl border border-slate-800 p-5"><h2 className="mb-4 font-semibold">Notificações dos pedidos</h2>
       {mail.map(([label,n])=><div key={label} className="mt-3 text-sm">
         <p className="flex justify-between">{label}<strong>{n}</strong></p>
         <div className="mt-1 h-1 overflow-hidden rounded bg-slate-800"><div className="h-full bg-emerald-300" style={{width:(total?100*n/total:0)+"%"}}/></div>
       </div>)}
     </section>
   </div>
   <p className="text-sm text-slate-300">Totais atuais, sem filtro de período · Contas {d.accounts} · SKUs ativos {d.catalog}</p>
   <p className="text-xs text-slate-400">Consulta em {new Date(d.asOf).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})} (Brasília)</p>
 </section>;
}
export function Dashboard(){
 const [days,select]=useState(0);
 const [revision,refresh]=useState(0);
 const [result,set]=useState<Stats|null|"error">(null);
 function load(n:number){set(null);select(n);refresh(x=>x+1);}
 useEffect(()=>{
   const controller=new AbortController();
   async function read(){
    try{
      if(import.meta.env["VITE_SUPABASE_URL"]!=="https://uwxkqxogymsrmytoklaz.supabase.co")throw Error();
      const {data,error}=await supabase.rpc("octa_dashboard",{p_days:days}).abortSignal(controller.signal);
      if(error)throw error;
      const parsed=metrics.parse(data);
      if(parsed.days!==days)throw Error();
      if(!controller.signal.aborted)set(parsed);
    }catch{if(!controller.signal.aborted)set("error");}
   }
   void read();
   const hide=()=>{if(document.hidden){controller.abort();set(null);}else refresh(x=>x+1)};
   document.addEventListener("visibilitychange",hide);
   return ()=>{controller.abort();document.removeEventListener("visibilitychange",hide)};
 },[days,revision]);
 return <div className="min-w-0 space-y-6">
   <div><p className="text-sm text-emerald-300">Homologação · Sem cobranças ou envios</p>
   <h1 className="mt-2 text-3xl font-semibold">Visão geral</h1></div>
   <div className="flex flex-wrap gap-2">
    {[7,30,0].map(n=><button type="button" key={n} aria-pressed={days===n} className="min-h-11 rounded-lg border border-slate-700 px-3 text-sm aria-pressed:bg-slate-700" onClick={()=>load(n)}>{n?n+" dias":"Todo o período"}</button>)}
    <button type="button" className="min-h-11 px-2 text-sm underline" onClick={()=>load(days)}>Atualizar</button>
   </div>
   {result==="error"?<p role="alert">Não foi possível consultar os indicadores. Verifique a sessão e tente atualizar.</p>:result?<Snapshot data={result}/>:<p role="status">Consultando indicadores…</p>}
 </div>;
}
