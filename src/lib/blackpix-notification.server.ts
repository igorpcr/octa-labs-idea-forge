import { createHash } from "node:crypto";
import { validBlackPixSignature } from "./blackpix-webhook";

const json = (status: number, payload: Record<string, string>) =>
  Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });

type WebhookDependencies = {
  store: (digest: string, payload: Record<string, unknown>) => Promise<void>;
  reconcile: () => Promise<unknown>;
};

/** Persist verified notifications before acknowledging. An event is never proof of payment. */
export async function receiveBlackPixNotification(request: Request, secret: string | undefined, deps: WebhookDependencies): Promise<Response> {
  if (!secret) return json(503, { error: "webhook_not_configured" });
  let raw: string;
  try { raw = await request.text(); }
  catch { return json(400, { error: "invalid_body" }); }
  if (new TextEncoder().encode(raw).byteLength > 262144) return json(413, { error: "payload_too_large" });
  const signature = request.headers.get("X-BlackPix-Signature");
  try {
    if (!(await validBlackPixSignature(raw, signature, secret))) return json(401, { error: "invalid_signature" });
  } catch { return json(503, { error: "signature_verification_unavailable" }); }
  let payload: unknown;
  try { payload = JSON.parse(raw); }
  catch { return json(400, { error: "invalid_json" }); }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return json(400, { error: "invalid_payload" });
  // Normalize ordering and whitespace in verified signature fields to deduplicate exact retries.
  const fields = new Map((signature ?? "").split(",").map(part => part.trim().split("=") as [string, string]));
  const digest = createHash("sha256").update("t=" + fields.get("t") + ",v1=" + fields.get("v1")).digest("hex");
  try { await deps.store(digest, payload as Record<string, unknown>); }
  catch {
    console.error("[blackpix_webhook] storage_unavailable");
    return json(503, { error: "webhook_storage_unavailable" });
  }
  try { await deps.reconcile(); }
  catch { console.error("[blackpix_webhook] reconciliation_unavailable"); }
  return json(200, { status: "received" });
}
