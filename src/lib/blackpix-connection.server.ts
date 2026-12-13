import { BlackPixApiError, getBlackPixAccount, getPixDeposit } from "./blackpix-deposits.server";

export type BlackPixConnectionStatus = "missing_key" | "invalid_key" | "verified" | "rejected" | "not_found" | "provider_error" | "unavailable";

export async function checkBlackPixConnection(
  depositId?: string,
  lookup: typeof getPixDeposit = getPixDeposit,
  key: string | undefined = process.env["BLACKPIX_API_KEY"],
  lookupAccount: typeof getBlackPixAccount = getBlackPixAccount,
): Promise<{ status: BlackPixConnectionStatus; httpStatus: number | null }> {
  if (!key) return { status: "missing_key", httpStatus: null };
  if (!key.startsWith("bpx_live_") || key.length <= "bpx_live_".length) return { status: "invalid_key", httpStatus: null };
  try {
    if (!depositId) {
      const raw = await lookupAccount();
      // The documented account endpoint does not specify a response schema.
      // Accept authenticated HTTP 200 JSON containing account data, not an error or empty envelope.
      const envelope = raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : null;
      const rawAccount = envelope && "account" in envelope ? envelope["account"] : envelope;
      const account = rawAccount && typeof rawAccount === "object" && !Array.isArray(rawAccount) ? rawAccount as Record<string, unknown> : null;
      if (!account || envelope?.["success"] === false || envelope?.["error"] || !Object.keys(account).some(field => !["success", "error", "message", "status", "code"].includes(field))) {
        return { status: "provider_error", httpStatus: 200 };
      }
      return { status: "verified", httpStatus: 200 };
    }
    const raw = await lookup(depositId);
    const envelope = raw && typeof raw === "object" ? raw as Record<string, unknown> : null;
    const deposit = envelope?.["deposit"] && typeof envelope["deposit"] === "object" ? envelope["deposit"] as Record<string, unknown> : envelope;
    if (deposit?.["id"] !== depositId || deposit["currency"] !== "BRL" || typeof deposit["status"] !== "string") {
      return { status: "provider_error", httpStatus: 200 };
    }
    return { status: "verified", httpStatus: 200 };
  } catch (error) {
    if (error instanceof BlackPixApiError) {
      const httpStatus = error.status;
      return { status: httpStatus === 401 || httpStatus === 403 ? "rejected" : httpStatus === 404 ? "not_found" : "provider_error", httpStatus };
    }
    return { status: "unavailable", httpStatus: null };
  }
}
