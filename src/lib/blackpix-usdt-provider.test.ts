import { afterEach, describe, expect, it, vi } from "vitest";
import { getCryptoDeposit } from "./blackpix-deposits.server";
afterEach(() => vi.unstubAllEnvs());
describe("USDT official read-only endpoint", () => {
  it("uses only the documented HTTPS GET and existing server credential", async () => {
    vi.stubEnv("BLACKPIX_API_KEY","bpx_live_synthetic");
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({success:true,deposit:{id:"USDT-test"}}));
    await getCryptoDeposit("USDT-test",fetcher);
    expect(fetcher).toHaveBeenCalledExactlyOnceWith("https://blackpix.site/api/integrations/v1/crypto-deposits/USDT-test", expect.objectContaining({method:"GET",redirect:"error",cache:"no-store",headers:{Authorization:"Bearer bpx_live_synthetic"}}));
  });
  it("rejects invalid IDs without provider requests", async () => {
    const fetcher = vi.fn<typeof fetch>();
    await expect(getCryptoDeposit("../account",fetcher)).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
