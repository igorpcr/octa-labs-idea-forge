import { afterEach, describe, expect, it, vi } from "vitest";
import { getCryptoDeposit } from "./blackpix-deposits.server";
afterEach(() => vi.unstubAllEnvs());
describe("USDT official read-only endpoint", () => {
  it("uses the documented HTTPS GET, no cache, manual redirects compatible with older Workers", async () => {
    vi.stubEnv("BLACKPIX_API_KEY","bpx_live_synthetic");
    const fetcher = vi.fn<typeof fetch>(async (_, init) => {
      if (init?.redirect === "error") throw new TypeError("Unsupported redirect mode");
      return Response.json({success:true,deposit:{id:"USDT-test"}});
    });
    await expect(getCryptoDeposit("USDT-test",fetcher)).resolves.toMatchObject({success:true});
    expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://blackpix.site/api/integrations/v1/crypto-deposits/USDT-test", expect.objectContaining({method:"GET",redirect:"manual",cache:"no-store",headers:{Authorization:"Bearer bpx_live_synthetic",Accept:"application/json"}}));
  });
  it("rejects invalid IDs and absent credentials without provider requests", async () => {
    const fetcher = vi.fn<typeof fetch>();
    await expect(getCryptoDeposit("../account",fetcher)).rejects.toMatchObject({reason:"invalid_id"});
    vi.stubEnv("BLACKPIX_API_KEY","");
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({reason:"configuration"});
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([301,302,303,307,308])("rejects redirect %i without following or exposing its location", async status => {
    vi.stubEnv("BLACKPIX_API_KEY","bpx_live_synthetic");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null,{status,headers:{Location:"https://example.invalid/private"}}));
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({reason:"redirect",status,message:"BlackPix crypto deposit consultation failed"});
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each([401,403,404,429,503])("preserves HTTP %i without returning provider error body", async status => {
    vi.stubEnv("BLACKPIX_API_KEY","bpx_live_synthetic");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("private provider information",{status}));
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({status,message:"BlackPix API request failed"});
  });
  it("distinguishes invalid JSON, transport and timeout without exposing error details", async () => {
    vi.stubEnv("BLACKPIX_API_KEY","bpx_live_synthetic");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response("<html>private</html>",{status:200})).mockRejectedValueOnce(new TypeError("private URL or key")).mockRejectedValueOnce(new DOMException("private details","TimeoutError"));
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({reason:"invalid_response", status:200});
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({reason:"transport",status:null,message:"BlackPix crypto deposit consultation failed"});
    await expect(getCryptoDeposit("USDT-test",fetcher)).rejects.toMatchObject({reason:"timeout",status:null});
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});
