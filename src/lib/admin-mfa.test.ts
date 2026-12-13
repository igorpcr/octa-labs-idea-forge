import { describe, expect, it } from "vitest";
import { hasVerifiedMfa, clientAssurance, validTotpCode, totpQrImage } from "./admin-mfa";
import { checkedAdminAuthorization } from "./blackpix-access";
import { withAdminAccess } from "./blackpix-diagnostics";

describe("Admin MFA authorization", () => {
  it("allows only verified AAL2 and server-managed admin role", async () => {
    const admin = { data: { role: "admin" }, error: null };
    const regular = { data: { role: "user" }, error: null };
    expect(checkedAdminAuthorization(admin, { aal: "aal2" })).toBe(true);
    expect(checkedAdminAuthorization(admin, { aal: "aal1" })).toBe(false);
    expect(checkedAdminAuthorization(admin, {})).toBe(false);
    expect(checkedAdminAuthorization(regular, { aal: "aal2" })).toBe(false);
    expect(checkedAdminAuthorization({ data: null, error: null }, { aal: "aal2" })).toBe(false);
    expect(() => checkedAdminAuthorization({ ...admin, error: new Error("db") }, { aal: "aal2" })).toThrow("admin_role_check_unavailable");
    let performed = false;
    await expect(withAdminAccess(checkedAdminAuthorization(admin, { aal: "aal1" }), async () => { performed = true; })).rejects.toThrow();
    expect(performed).toBe(false);
  });
  it("does not accept metadata or missing assurance claims", () => {
    expect(hasVerifiedMfa({ user_metadata: { aal: "aal2" }, app_metadata: { aal: "aal2" } })).toBe(false);
    expect(hasVerifiedMfa(null)).toBe(false);
    expect(hasVerifiedMfa({ aal: 2 })).toBe(false);
  });
  it("parses client assurance only for UI invalidation and handles invalid data", () => {
    const token = (aal: string) => "header." + btoa(JSON.stringify({ aal })).replace(/=/g, "") + ".signature";
    expect(clientAssurance(token("aal2"))).toBe("aal2");
    expect(clientAssurance(token("aal1"))).toBe("aal1");
    expect(clientAssurance(null)).toBeNull();
    expect(clientAssurance("invalid")).toBeNull();
  });
  it("validates six-digit codes and keeps QR rendering in image context", () => {
    expect(validTotpCode("012345")).toBe(true);
    expect(validTotpCode("12345")).toBe(false);
    expect(validTotpCode("12345x")).toBe(false);
    expect(totpQrImage("<svg xmlns='http://www.w3.org/2000/svg'></svg>")).toMatch(/^data:image\/svg\+xml,/);
    expect(totpQrImage("javascript:alert(1)")).toBeUndefined();
    expect(totpQrImage("https://example.test/qr")).toBeUndefined();
  });
});
