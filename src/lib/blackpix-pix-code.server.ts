/** BR Code structural and CRC validation. Does not dereference a Pix URL or prove settlement. */
const encoder = new TextEncoder();
function tlv(input: string): Map<string, string> | null {
  const bytes = encoder.encode(input);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const fields = new Map<string, string>();
  let offset = 0;
  try {
    while (offset < bytes.length) {
      const header = decoder.decode(bytes.subarray(offset, offset + 4));
      if (!/^\d{4}$/.test(header)) return null;
      const tag = header.slice(0, 2), size = Number(header.slice(2));
      offset += 4;
      if (size === 0 || offset + size > bytes.length || fields.has(tag)) return null;
      fields.set(tag, decoder.decode(bytes.subarray(offset, offset + size)));
      offset += size;
    }
  } catch { return null; }
  return fields;
}

export function pixCrc16(value: string): string {
  let crc = 0xffff;
  for (const byte of encoder.encode(value)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export type PixCodeValidation = "valid_amount_embedded" | "valid_dynamic_amount_external" | "invalid" | "amount_mismatch";

/** A fixed price payment requires either an exact embedded amount or a dynamic URL.
 * The latter is only a structural check; authenticated provider data binds the amount.
 */
export function validatePixCopyPasteCode(code: unknown, expectedCents: number): PixCodeValidation {
  if (typeof code !== "string" || code.length > 1024 || !Number.isSafeInteger(expectedCents) || expectedCents <= 0 ||
      !/^000201/.test(code) || !/6304[0-9A-Fa-f]{4}$/.test(code) ||
      pixCrc16(code.slice(0, -4)) !== code.slice(-4).toUpperCase()) return "invalid";
  const fields = tlv(code);
  if (!fields || Array.from(fields.keys()).at(-1) !== "63" ||
      fields.get("00") !== "01" || fields.get("53") !== "986" || fields.get("58") !== "BR" ||
      !/^\d{4}$/.test(fields.get("52") ?? "") || !fields.get("59") || !fields.get("60") ||
      !tlv(fields.get("62") ?? "")?.get("05")) return "invalid";
  let pixAccount: Map<string, string> | null = null;
  for (const [tag, value] of fields) {
    if (Number(tag) < 26 || Number(tag) > 51) continue;
    const account = tlv(value);
    if (account?.get("00")?.toLowerCase() !== "br.gov.bcb.pix") continue;
    if (pixAccount) return "invalid";
    pixAccount = account;
  }
  if (!pixAccount) return "invalid";
  const dynamic = pixAccount.has("25");
  if (dynamic === pixAccount.has("01")) return "invalid";
  if (dynamic) {
    // The BR Code URL has no scheme; do not request it or trust its contents here.
    const location = pixAccount.get("25")!;
    if (!/^[A-Za-z0-9.-]+(?::[0-9]+)?\/[^\s]+$/.test(location)) return "invalid";
  }
  const amount = fields.get("54");
  if (amount === undefined) return dynamic ? "valid_dynamic_amount_external" : "invalid";
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(amount)) return "invalid";
  const [whole, fraction = ""] = amount.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return cents === expectedCents ? "valid_amount_embedded" : "amount_mismatch";
}
