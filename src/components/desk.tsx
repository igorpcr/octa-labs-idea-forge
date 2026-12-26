import {useState,useEffect,useRef,type FormEvent} from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Dashboard } from "./dashboard";
import { AdminNavigation } from "./admin-navigation";

const menu=z.array(z.object({key:z.string(),title:z.string()}).strict());
const row=z.object({id:z.string(),name:z.string(),info:z.record(z.string(),z.union([z.string(),z.number()])),state:z.string().optional(),body:z.string().optional(),version:z.number().int().optional(),locked:z.boolean().optional()}).strict();
export const page=z.object({title:z.string(),hint:z.string(),options:z.array(z.string()),label:z.string(),newLabel:z.string().nullable(),rows:z.array(row),required:z.boolean().optional(),pageSize:z.number().int().positive().optional(),pattern:z.string().optional()}).strict();
type Data=z.infer<typeof page>;
type Entry=z.infer<typeof row>;
const base="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-3 text-base";
const btn="rounded-lg border border-slate-600 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-50";
export function matches(entry:Entry,q:string){
 return [entry.id,entry.name,entry.state,...Object.values(entry.info)].join(" ").toLocaleLowerCase("pt-BR").includes(q.trim().toLocaleLowerCase("pt-BR"));
}
export function Desk(){
 const [links,setLinks]=useState<z.infer<typeof menu>>([]);
 const [area,select]=useState("");
 const [failed,fail]=useState(false);
 useEffect(()=>{
  const c=new AbortController();
  void (async()=>{
   try{
    if(import.meta.env["VITE_SUPABASE_URL"]!=="https://uwxkqxogymsrmytoklaz.supabase.co")throw Error();
    const response=await supabase.rpc("octa_desk",{a:"menu"}).abortSignal(c.signal);
    if(response.error)throw response.error;
    if(!c.signal.aborted)setLinks(menu.parse(response.data));
   }catch{if(!c.signal.aborted)fail(true);}
  })();
  return ()=>c.abort();
 },[]);
 return <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
  <aside className="space-y-4">
    <nav aria-label="Módulos" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
    {[{key:"",title:"Indicadores"},...links].map(m=><button key={m.key} className={btn+" text-left aria-pressed:bg-emerald-300 aria-pressed:text-slate-950"} aria-pressed={m.key===area} onClick={()=>select(m.key)}>{m.title}</button>)}
    </nav>
    {failed&&<p role="alert">Menu indisponível. Recarregue a página.</p>}
    <AdminNavigation current="dashboard"/>
  </aside>
  {area?<Module key={area} area={area}/>:<Dashboard/>}
 </div>;
}
function Module({area}:{area:string}){
 const [data,set]=useState<Data|null>(null);
 const [q,search]=useState("");
 const [status,filter]=useState("");
 const [offset,move]=useState(0);
 const [notice,notify]=useState("");
 const [error,fail]=useState("");
 const [busy,lock]=useState(false);
 const [revision,refresh]=useState(0);
 const pending=useRef(false);
 const generation=useRef(0);
 useEffect(()=>{
   const c=new AbortController();
   const rev=++generation.current;
   set(null);fail("");notify("");move(0);
   void (async()=>{
     try{
       const response=await supabase.rpc("octa_desk",{a:area}).abortSignal(c.signal);
       if(response.error)throw response.error;
       if(!c.signal.aborted)set(page.parse(response.data));
     }catch{if(!c.signal.aborted)fail("Acesso ou consulta indisponível. Confira a sessão.");}
   })();
   const hide=()=>{if(document.hidden){generation.current++;c.abort();set(null);search("");filter("");}else refresh(x=>x+1)};
   document.addEventListener("visibilitychange",hide);
   return ()=>{generation.current++;c.abort();document.removeEventListener("visibilitychange",hide)};
 },[area,revision]);
 async function save(e:FormEvent<HTMLFormElement>,item?:Entry){
   e.preventDefault();
   if(pending.current)return;
   const form=new FormData(e.currentTarget);
   const rev=generation.current;
   pending.current=true;lock(true);notify("");fail("");
   try{
    const response=await supabase.rpc("octa_desk",{a:area,r:item?.id??String(form.get("ref")).trim(),s:String(form.get("state")),b:String(form.get("body")).trim(),v:item?.version??0});
    if(rev!==generation.current)return;
    if(response.error){
     if(response.error.code==="42501")set(null);
     fail(response.error.code==="40001"?"Registro alterado. Atualize antes de salvar.":"Alteração recusada. Confira os valores e a sessão.");return;
    }
    set(page.parse(response.data));notify("Alteração registrada na homologação.");search("");filter("");move(0);
   }catch{if(rev===generation.current)fail("Resultado incerto. Atualize antes de tentar novamente.");}
   finally{pending.current=false;lock(false);}
 }
 async function sync(e:FormEvent<HTMLFormElement>,item:Entry){
  e.preventDefault();
  if(pending.current)return;
  pending.current=true;lock(true);fail("");
  const external=String(new FormData(e.currentTarget).get("external")).trim();
  try{
   const {data,error}=await supabase.functions.invoke("octa-stage-shipment",{body:{order:item.id.slice(9),external}});
   if(error||data?.ok!==true)throw Error();
   refresh(x=>x+1);
  }catch{fail("Não foi possível sincronizar. Confira a etiqueta de teste, o CEP e a permissão.");}
  finally{pending.current=false;lock(false);}
 }
 function editor(item?:Entry){
  if(!data||!data.options.length||item?.locked)return null;
  return <form onSubmit={e=>void save(e,item)} className="mt-4 grid gap-3">
    {!item&&<label>{data.newLabel}<input name="ref" className={base} required maxLength={120}/></label>}
    <label>Situação<select name="state" className={base} defaultValue={item?.state}>{data.options.map(o=><option key={o}>{o}</option>)}</select></label>
    <label>{data.label}<input name="body" className={base} defaultValue={item?.body??""} maxLength={500} required={data.required} pattern={data.pattern}/></label>
    <button className={btn+" bg-emerald-300 text-slate-950 hover:text-white"} disabled={busy}>{busy?"Salvando…":"Salvar"}</button>
  </form>;
 }
 const size=data?.pageSize??15;
 const rows=data?.rows.filter(i=>matches(i,q)&&(!status||i.state===status))??[];
 return <section className="min-w-0 space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-semibold">{data?.title??"Homologação"}</h1>
  <button className={btn} disabled={busy} onClick={()=>refresh(x=>x+1)}>Atualizar</button></div>
  {notice&&<p role="status" className="text-emerald-300">{notice}</p>}
  {error&&<p role="alert" className="text-amber-300">{error}</p>}
  {!data&&!error&&<p role="status">Consultando…</p>}
  {data&&<>
   <p className="text-sm text-slate-300">{data.hint}</p>
   {data.newLabel&&<details key={data.rows.length}><summary className="cursor-pointer text-emerald-300">Adicionar registro</summary>{editor()}</details>}
   <div className="flex flex-wrap gap-2">
    <input className={base+" min-w-0 flex-1"} type="search" aria-label="Buscar" placeholder="Buscar" value={q} onChange={e=>{search(e.target.value);move(0)}}/>
    {data.options.length>0&&<select className={base+" sm:w-auto"} aria-label="Filtrar situação" value={status} onChange={e=>{filter(e.target.value);move(0)}}><option value="">Todas as situações</option>{data.options.map(o=><option key={o}>{o}</option>)}</select>}
   </div>
   <p className="text-sm">{rows.length} registro(s)</p>
   {rows.slice(offset,offset+size).map(i=><details key={i.id+":"+i.version} className="rounded-xl border border-slate-700 bg-slate-900 p-4 break-words">
    <summary className="cursor-pointer font-medium">{i.name} <span className="text-emerald-300">{i.state}</span></summary>
    <dl className="mt-3 space-y-2 text-sm">{Object.entries(i.info).map(([k,v])=><div key={k}><dt className="text-slate-400">{k}</dt><dd>{v}</dd></div>)}</dl>
    {area==="entregas"&&i.id.startsWith("Checkout-")&&data.options.length>0&&
    <form className="mt-4 space-y-2" onSubmit={e=>void sync(e,i)}>
     <label>ID da etiqueta SuperFrete de teste<input className={base} required minLength={6} maxLength={80} name="external" defaultValue={i.info["SuperFrete"]??""} readOnly={!!i.info["SuperFrete"]}/></label>
     <button disabled={busy} className={btn}>Sincronizar rastreio</button>
    </form>}
    {!i.info["SuperFrete"]&&editor(i)}
   </details>)}
   {rows.length>size&&<div className="flex gap-3"><button className={btn} disabled={!offset} onClick={()=>move(offset-size)}>Anterior</button><button className={btn} disabled={offset+size>=rows.length} onClick={()=>move(offset+size)}>Próxima</button></div>}
  </>}
 </section>;
}
