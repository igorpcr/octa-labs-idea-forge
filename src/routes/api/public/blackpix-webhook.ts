import { createFileRoute } from "@tanstack/react-router";

async function receive(request: Request): Promise<Response> {
  const { receiveBlackPixNotification } = await import("@/lib/blackpix-notification.server");
  return receiveBlackPixNotification(request, process.env["BLACKPIX_WEBHOOK_SECRET"], {
    store: async (digest, payload, processedAt) => {
      const { getBlackPixSupabaseAdmin } = await import("@/lib/blackpix-supabase.server");
      const { error } = await getBlackPixSupabaseAdmin().from("blackpix_webhook_inbox").upsert(
        { signature_digest: digest, event_payload: payload, processed_at: processedAt },
        { onConflict: "signature_digest", ignoreDuplicates: true },
      );
      if (error) throw new Error("Storage unavailable");
    },
    reconcile: async () => {
      const { reconcilePendingPixOrders } = await import("@/lib/blackpix-order-reconciliation.server");
      const result = await reconcilePendingPixOrders(5);
      if (result.failed) {
        console.error("[blackpix_webhook] reconciliation_incomplete", { failed: result.failed });
        throw new Error("Reconciliation incomplete");
      }
    },
  });
}

export const Route = createFileRoute("/api/public/blackpix-webhook")({
  server: { handlers: { POST: ({ request }) => receive(request) } },
});
