import { describe, expect, it, vi } from "vitest";
import { checkBlackPixConnection } from "./blackpix-connection.server";
import { BlackPixApiError } from "./blackpix-deposits.server";

describe("BlackPix read-only connection check", () => {
  const key = "bpx_live_test-only";
  const id = "existing-deposit";
  it("does not call either provider endpoint without a valid key", async () => {
    const lookup = vi.fn();
    const lookupAccount = vi.fn();
    expect((await checkBlackPixConnection(id, lookup, "", lookupAccount)).status).toBe("missing_key");
    expect((await checkBlackPixConnection(undefined, lookup, "invalid", lookupAccount)).status).toBe("invalid_key");
    expect(lookup).not.toHaveBeenCalled();
    expect(lookupAccount).not.toHaveBeenCalled();
  });
  it("checks the account when there is no deposit and returns no account data", async () => {
    const lookup = vi.fn();
    const lookupAccount = vi.fn().mockResolvedValue({ success: true, account: { id: "account-test", private: "secret" } });
    expect(await checkBlackPixConnection(undefined, lookup, key, lookupAccount)).toEqual({ status: "verified", httpStatus: 200 });
    expect(lookupAccount).toHaveBeenCalledOnce();
    expect(lookup).not.toHaveBeenCalled();
  });
  it("rejects empty and error account responses and reports rejected credentials", async () => {
    const lookup = vi.fn();
    for (const response of [null, [], {}, { success: false, account: { id: "test" } }, { success: true }, { account: null }, { account: [] }, { account: {} }, { error: "unauthorized" }]) {
      expect(await checkBlackPixConnection(undefined, lookup, key, vi.fn().mockResolvedValue(response))).toEqual({ status: "provider_error", httpStatus: 200 });
    }
    expect(await checkBlackPixConnection(undefined, lookup, key, vi.fn().mockRejectedValue(new BlackPixApiError(401)))).toEqual({ status: "rejected", httpStatus: 401 });
  });
  it("verifies only a matching GET response and never returns provider data", async () => {
    const lookup = vi.fn().mockResolvedValue({deposit:{id,currency:"BRL",status:"pending",private:"secret"}});
    expect(await checkBlackPixConnection(id, lookup, key)).toEqual({status:"verified",httpStatus:200});
    expect(lookup).toHaveBeenCalledExactlyOnceWith(id);
  });
  it("rejects a malformed or mismatching success response", async () => {
    expect(await checkBlackPixConnection(id, vi.fn().mockResolvedValue({id:"other",currency:"BRL",status:"paid"}), key)).toEqual({status:"provider_error",httpStatus:200});
  });
  it("distinguishes auth rejection, not-found, and transport errors", async () => {
    for (const code of [401,403,404,503]) {
      const lookup = vi.fn().mockRejectedValue(new BlackPixApiError(code));
      expect(await checkBlackPixConnection(id, lookup, key)).toEqual({status:code===404?"not_found":code===503?"provider_error":"rejected",httpStatus:code});
    }
    expect((await checkBlackPixConnection(id, vi.fn().mockRejectedValue(new Error("secret")), key)).status).toBe("unavailable");
  });
});
