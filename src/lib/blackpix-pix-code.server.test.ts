import { describe, expect, it } from "vitest";
import { pixCrc16, validatePixCopyPasteCode } from "./blackpix-pix-code.server";

const field = (tag: string, value: string) => tag + String(new TextEncoder().encode(value).length).padStart(2, "0") + value;
const fixture = (amount = "1.00", dynamic = true) => {
  const account = field("00", "br.gov.bcb.pix") + (dynamic ? field("25", "pix.example.invalid/test") : field("01", "fixture@example.invalid"));
  const body = "000201" + (dynamic ? "010212" : "") + field("26", account) + "520400005303986" +
    (amount ? field("54", amount) : "") + "5802BR" + field("59", "TESTE") + field("60", "TESTE") + field("62", "0503***") + "6304";
  return body + pixCrc16(body);
};
describe("Pix BR Code — synthetic non-payable fixtures", () => {
  it("matches the standard CRC16 reference", () => expect(pixCrc16("123456789")).toBe("29B1"));
  it("validates an exact amount and supports dynamic amounts assessed via the provider", () => {
    expect(validatePixCopyPasteCode(fixture(), 100)).toBe("valid_amount_embedded");
    expect(validatePixCopyPasteCode(fixture("", true), 100)).toBe("valid_dynamic_amount_external");
    expect(validatePixCopyPasteCode(fixture("1.00", false), 100)).toBe("valid_amount_embedded");
  });
  it("rejects corruption, incorrect amounts, open-value static codes and malformed data", () => {
    const good = fixture();
    expect(validatePixCopyPasteCode(good.replace("TESTE", "OTHER"), 100)).toBe("invalid");
    expect(validatePixCopyPasteCode(fixture("1.01"), 100)).toBe("amount_mismatch");
    expect(validatePixCopyPasteCode(fixture("", false), 100)).toBe("invalid");
    expect(validatePixCopyPasteCode("000201...", 100)).toBe("invalid");
    expect(validatePixCopyPasteCode(good, 0)).toBe("invalid");
  });
  it("rejects duplicated security fields even when the checksum is recalculated", () => {
    const body = fixture().slice(0, -8) + "5303986" + "6304";
    expect(validatePixCopyPasteCode(body + pixCrc16(body), 100)).toBe("invalid");
  });
});
