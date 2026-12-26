// Supabase staging only.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
const allowedOrigins = new Set([
  "https://octa-labs-homologacao.onrender.com",
  "https://octa-labs-idea-forge.lovable.app",
]);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (origin !== null && !allowedOrigins.has(origin)) {
    return new Response(null, { status: 403, headers: { Vary: "Origin", "Cache-Control": "no-store" } });
  }
  const cors: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (origin) cors["Access-Control-Allow-Origin"] = origin;
  const respond=(status:number,body:unknown)=>Response.json(body,{status,headers:{...cors,"Cache-Control":"no-store"}});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return respond(405,{error:"method_not_allowed"});
 if(req.headers.get("content-type")?.split(";")[0]?.trim()!=="application/json")return respond(415,{error:"content_type"});
 const auth=req.headers.get("Authorization")||"";
 if(!/^Bearer\s+\S+$/.test(auth))return respond(401,{error:"authentication_required"});
 const url=Deno.env.get("SUPABASE_URL"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!secret)return respond(503,{error:"not_configured"});
 let payload:unknown;
 try{const raw=await req.text();if(raw.length>5000)return respond(413,{error:"too_large"});payload=JSON.parse(raw)}
 catch{return respond(400,{error:"invalid_json"})}
 if(!payload||typeof payload!=="object"||Array.isArray(payload))return respond(422,{error:"invalid_body"});
 const {order,external}=payload as Record<string,unknown>;
 if(typeof order!=="string"||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(order)||
   typeof external!=="string"||!/^[a-zA-Z0-9_-]{6,80}$/.test(external))return respond(422,{ok:false});
 const headers={apikey:secret,Authorization:auth,"Content-Type":"application/json"};
 try{
  const me=await fetch(url+"/auth/v1/user",{headers,signal:AbortSignal.timeout(7000)});
  if(!me.ok)return respond(401,{ok:false});
  const user=await me.json();
  const access=await fetch(url+"/rest/v1/rpc/octa_desk",{method:"POST",headers,body:JSON.stringify({a:"entregas"}),signal:AbortSignal.timeout(7000)});
  if(!access.ok)return respond(403,{ok:false});
  const desk=await access.json();
  if(!desk.options?.length||!desk.rows?.some((row:{id:string})=>row.id==="Checkout-"+order))return respond(403,{ok:false});
  const token=Deno.env.get("STAGE_SUPERFRETE_API_TOKEN")?.trim().replace(/^Bearer\s+/i,"");
  if(!token)return respond(503,{ok:false});
  const provider=await fetch("https://sandbox.superfrete.com/api/v0/order/info/"+external,{
    headers:{Authorization:"Bearer "+token,Accept:"application/json","User-Agent":"OctaLabs/1.0 (suporte@octalabs.com.br)"},
    signal:AbortSignal.timeout(10000),redirect:"error"});
  if(!provider.ok)return respond(502,{ok:false});
  const row=await provider.json();
  if(row?.id!==external||typeof row.to?.postal_code!=="string"||typeof row.status!=="string")return respond(502,{ok:false});
  const write=await fetch(url+"/rest/v1/rpc/stage_sync_shipment",{method:"POST",
    headers:{...headers,Authorization:"Bearer "+secret},signal:AbortSignal.timeout(7000),
    body:JSON.stringify({p_admin:user.id,p_order:order,p_external:external,p_cep:row.to.postal_code.replace("-",""),p_phase:row.status,p_tracking:row.tracking??""})});
  return write.ok&&(await write.json())===true?respond(200,{ok:true}):respond(409,{ok:false});
 }catch{return respond(503,{ok:false})}
});