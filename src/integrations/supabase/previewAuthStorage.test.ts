import { afterEach, describe, expect, it, vi } from "vitest";
import { brokeredPreviewStorage } from "./previewAuthStorage";

const key = "octa-test-session";
afterEach(() => { vi.restoreAllMocks(); localStorage.removeItem(key); });
describe("persistent browser authentication storage", () => {
  it("preserves session state across a new storage adapter, and clears it on logout", async () => {
    const initial = brokeredPreviewStorage()!;
    await initial.setItem(key, "test-only-value");
    const afterReload = brokeredPreviewStorage()!;
    expect(await afterReload.getItem(key)).toBe("test-only-value");
    await afterReload.removeItem(key);
    expect(await brokeredPreviewStorage()!.getItem(key)).toBeNull();
  });
  it("does not pretend to persist a session when browser storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(() => brokeredPreviewStorage()!.setItem(key, "test-only-value")).toThrow(/could not persist/);
  });
  it("lets initialization proceed without a stored session when reading is blocked", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("blocked", "SecurityError"); });
    expect(await brokeredPreviewStorage()!.getItem(key)).toBeNull();
  });
});
