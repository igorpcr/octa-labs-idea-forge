import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const fields = {label:"Identificação", cep:"CEP", street:"Rua ou avenida", number:"Número", extra:"Complemento (opcional)", district:"Bairro", city:"Cidade", uf:"UF"};
const blank = {label:"",cep:"",street:"",number:"",extra:"",district:"",city:"",uf:""};
const text = z.string().trim().min(1).max(100);
const address = z.object({label:text,cep:z.string().regex(/^\d{8}$/),street:text,number:text,extra:z.string().trim().max(100),district:text,city:text,uf:z.string().regex(/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/)}).strict();
export const settings = z.object({
  version:z.number().int().nonnegative(),
  profile:z.object({name:z.string().trim().max(100),phone:z.string().regex(/^(\d{10,11})?$/),addresses:z.array(address).max(5)}).strict()
}).strict();
type RecordData = z.infer<typeof settings>;
export function CustomerEditor({accountId,addresses}:{accountId:string;addresses:boolean}) {
  const [data,setData]=useState<RecordData|null>(null);
  const [editing,edit]=useState<number|null>(null);
  const [remove,confirmRemove]=useState<number|null>(null);
  const [draft,setDraft]=useState(blank);
  const [error,fail]=useState("");
  const [notice,notify]=useState("");
  const [busy,setBusy]=useState(false);
  const [revision,reload]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    setData(null); fail(""); edit(null); confirmRemove(null); notify("");
    async function read(){
      try {
        const result=await supabase.rpc("octa_settings",{p_account:accountId,p_version:0,p_profile:null}).abortSignal(controller.signal);
        if(result.error) throw result.error;
        if(!controller.signal.aborted) setData(settings.parse(result.data));
      } catch { if(!controller.signal.aborted) fail("Não foi possível carregar os dados."); }
    }
    void read();
    return ()=>controller.abort();
  },[revision,accountId]);
  async function save(list:typeof blank[]){
    if(!data||busy)return;
    fail("");notify("");
    const parsed=settings.safeParse({...data,profile:{...data.profile,addresses:list}});
    if(!parsed.success){fail(addresses?"Confira os campos, o CEP e a sigla do estado.":"Informe o telefone com DDD ou deixe em branco.");return;}
    setBusy(true);
    try{
      const result=await supabase.rpc("octa_settings",{p_account:accountId,p_version:data.version,p_profile:parsed.data.profile});
      if(result.error){
        fail(result.error.code==="40001"?"Os dados mudaram em outra aba. Recarregue antes de editar.":"Não foi possível salvar. Confira a sessão.");
        return;
      }
      setData(settings.parse(result.data)); edit(null); confirmRemove(null); notify("Dados salvos.");
    }catch{fail("Não foi possível confirmar a alteração. Recarregue os dados.");}
    finally{setBusy(false);}
  }
  const list=data?.profile.addresses??[];
  function submit(e:FormEvent){
    e.preventDefault();
    const next=[...list];
    if(editing!==null)next[editing]=draft;
    void save(next);
  }
  return <section className="space-y-4">
    <h2 className="text-xl font-semibold">{addresses?"Meus endereços":"Meus dados"}</h2>
    <p className="text-sm text-muted-foreground">Ambiente de teste. Use dados fictícios.</p>
    {error&&<div role="alert">{error} <Button disabled={busy} variant="outline" onClick={()=>reload(x=>x+1)}>Recarregar dados</Button></div>}
    {notice&&<p role="status">{notice}</p>}
    {!data&&!error&&<p role="status">Carregando dados…</p>}
    {data&&<fieldset disabled={busy} className="min-w-0 space-y-4">
      {!addresses?<form onSubmit={submit} className="space-y-4">
        <label className="block">Nome<Input maxLength={100} value={data.profile.name} onChange={e=>setData({...data,profile:{...data.profile,name:e.target.value}})}/></label>
        <label className="block">Telefone com DDD<Input type="tel" value={data.profile.phone} onChange={e=>setData({...data,profile:{...data.profile,phone:e.target.value.replace(/\D/g,"")}})}/></label>
        <Button>Salvar dados</Button>
      </form>:editing!==null?<form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}
          <Input required={k!=="extra"} maxLength={k==="uf"?2:100} inputMode={k==="cep"?"numeric":"text"} value={draft[k]} onChange={e=>setDraft({...draft,[k]:k==="uf"?e.target.value.toUpperCase():k==="cep"?e.target.value.replace(/\D/g,""):e.target.value})}/>
        </label>)}
        <Button>Salvar endereço</Button><Button type="button" variant="outline" onClick={()=>{edit(null);fail("");}}>Cancelar</Button>
      </form>:<>
        {!list.length&&<p>Nenhum endereço cadastrado.</p>}
        {list.map((a,i)=><article key={i} className="space-y-2 rounded-xl border p-4 break-words">
          <h3 className="font-semibold">{a.label}{!i&&" · Principal"}</h3>
          <p>{a.street}, {a.number} {a.extra} · {a.district}<br/>{a.city} / {a.uf} · {a.cep}</p>
          <div className="flex flex-wrap gap-2">{remove===i?<>
            <p className="w-full">Excluir este endereço?</p>
            <Button variant="destructive" onClick={()=>void save(list.filter((_,j)=>i!==j))}>Confirmar exclusão</Button>
            <Button variant="outline" onClick={()=>confirmRemove(null)}>Cancelar</Button>
          </>:<>
            <Button variant="outline" onClick={()=>{setDraft(a);edit(i);notify("");}}>Editar</Button>
            {i>0&&<Button variant="outline" onClick={()=>void save([a,...list.filter((_,j)=>j!==i)])}>Tornar principal</Button>}
            <Button variant="ghost" onClick={()=>{confirmRemove(i);notify("");}}>Excluir</Button>
          </>}</div>
        </article>)}
        {list.length<5&&<Button onClick={()=>{edit(list.length);setDraft(blank);notify("");}}>Adicionar endereço</Button>}
      </>}
    </fieldset>}
  </section>;
}
