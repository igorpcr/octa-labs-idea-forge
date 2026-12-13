/** Authorization consumes only claims already verified by the Supabase server middleware. */
export function hasVerifiedMfa(claims: unknown): boolean {
  return typeof claims === "object" && claims !== null && "aal" in claims && claims.aal === "aal2";
}

/** The unsigned browser payload is only used to invalidate UI on session changes.
 * It must never authorize a server operation. */
export function clientAssurance(token: unknown): "aal1" | "aal2" | null {
  if (typeof token !== "string") return null;
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const payload = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    return hasVerifiedMfa(payload) ? "aal2" : "aal1";
  } catch { return null; }
}

export const validTotpCode = (value: string) => /^[0-9]{6}$/.test(value);

/** Display the SDK-generated QR only as an image, never as injected HTML. */
export function totpQrImage(value: string): string | undefined {
  if (value.startsWith("data:image/svg+xml;") || value.startsWith("data:image/svg+xml,")) return value;
  if (value.trimStart().startsWith("<svg")) return "data:image/svg+xml," + encodeURIComponent(value);
  return undefined;
}
