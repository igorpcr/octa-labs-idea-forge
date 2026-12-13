import { describe, expect, it, vi } from "vitest";
import { readCookiePreference, saveCookiePreference } from "./cookie-preference";

describe("Cookie preference storage", () => {
  it("accepts only existing recognized choices", () => {
    const storage = { getItem: vi.fn(() => "essential"), setItem: vi.fn() };
    expect(readCookiePreference(() => storage)).toBe("essential");
    storage.getItem.mockReturnValue("unknown");
    expect(readCookiePreference(() => storage)).toBeNull();
    expect(saveCookiePreference(() => storage, "all")).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith("cookie-consent", "all");
  });
  it("handles denied access and quota failures without throwing", () => {
    const inaccessible = () => { throw new DOMException("Blocked", "SecurityError"); };
    expect(readCookiePreference(inaccessible)).toBeNull();
    expect(saveCookiePreference(inaccessible, "essential")).toBe(false);
    const full = { getItem: () => null, setItem: () => { throw new DOMException("Full", "QuotaExceededError"); } };
    expect(saveCookiePreference(() => full, "all")).toBe(false);
  });
});
