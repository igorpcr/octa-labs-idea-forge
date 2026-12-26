import { vi, it, expect, afterEach } from "vitest";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import { CustomerEditor, settings } from "./customer-editor";
const rpc=vi.hoisted(()=>vi.fn());
vi.mock("@/integrations/supabase/client",()=>({supabase:{rpc}}));
const a={label:"Casa",cep:"00000000",street:"Rua",number:"2",extra:"",district:"Centro",city:"Cidade",uf:"MG"};
const data={version:1,profile:{name:"Teste",phone:"",addresses:[a]}};
afterEach(()=>{cleanup();rpc.mockReset()});
it("rejects unknown fields, invalid states, phone and excess addresses",()=>{
  expect(settings.parse(data)).toEqual(data);
  for(const patch of [{role:"admin"},{phone:"123"},{addresses:[{...a,uf:"ZZ"}]},{addresses:Array(6).fill(a)}])
    expect(settings.safeParse({...data,profile:{...data.profile,...patch}}).success).toBe(false);
});
function open(addresses:boolean){
  rpc.mockReturnValueOnce({abortSignal:async()=>({data})});
  render(<CustomerEditor accountId="owner" addresses={addresses}/>);
}
it("requires confirmation before deleting and submits the saved version",async()=>{
  open(true);
  fireEvent.click(await screen.findByText("Excluir"));
  expect(rpc).toHaveBeenCalledTimes(1);
  rpc.mockResolvedValueOnce({data:{version:2,profile:{...data.profile,addresses:[]}}});
  fireEvent.click(screen.getByText("Confirmar exclusão"));
  await screen.findByText("Nenhum endereço cadastrado.");
  expect(rpc).toHaveBeenLastCalledWith("octa_settings",{p_account:"owner",p_version:1,p_profile:{...data.profile,addresses:[]}});
});
it("reports conflicts without silently discarding a draft",async()=>{
  open(false);
  const field=await screen.findByDisplayValue("Teste");
  fireEvent.change(field,{target:{value:"Novo"}});
  rpc.mockResolvedValueOnce({error:{code:"40001"}});
  fireEvent.click(screen.getByText("Salvar dados"));
  expect(await screen.findByRole("alert")).toHaveTextContent("outra aba");
  expect(field).toHaveValue("Novo");
});
