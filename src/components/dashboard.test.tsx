import {it,expect,vi,afterEach} from "vitest";
import {render,screen,cleanup,fireEvent} from "@testing-library/react";
import {Dashboard,metrics} from "./dashboard";
import {safeAuthDestination} from "@/lib/octa-auth";
const rpc=vi.hoisted(()=>vi.fn());
vi.mock("@/integrations/supabase/client",()=>({supabase:{rpc}}));
const data={asOf:"2026-12-26T14:00:00Z",days:0,accounts:1,catalog:73,checkout:0,demo:6,pendingShipping:6,pendingDocs:0,failed:0,simulated:0,withoutMail:6};
afterEach(()=>{cleanup();vi.unstubAllEnvs();rpc.mockReset()});
it("only accepts consistent totals and no personal data",()=>{
 expect(metrics.parse(data)).toEqual(data);
 for(const patch of [{accounts:-1},{email:"x"},{failed:4},{pendingDocs:7}])
   expect(metrics.safeParse({...data,...patch}).success).toBe(false);
 expect(safeAuthDestination("/admin/dashboard")).toBe("/admin/dashboard");
});
it("filters, removes old counts on errors and retries",async()=>{
 vi.stubEnv("VITE_SUPABASE_URL","https://uwxkqxogymsrmytoklaz.supabase.co");
 const empty={...data,days:7,demo:0,pendingShipping:0,withoutMail:0};
 for(const response of [{data},{error:{}},{data:empty}])rpc.mockReturnValueOnce({abortSignal:async()=>response});
 render(<Dashboard/>);
 await screen.findByText(/SKUs ativos/);
 fireEvent.click(screen.getByText("7 dias"));
 await screen.findByRole("alert");
 expect(screen.queryByText(/SKUs ativos/)).toBeNull();
 fireEvent.click(screen.getByText("Atualizar"));
 await screen.findByText(/Nenhum pedido/);
 expect(rpc).toHaveBeenLastCalledWith("octa_dashboard",{p_days:7});
});
it("never queries another project",async()=>{
 vi.stubEnv("VITE_SUPABASE_URL","https://example.invalid");
 render(<Dashboard/>);
 await screen.findByRole("alert");
 expect(rpc).not.toHaveBeenCalled();
});
