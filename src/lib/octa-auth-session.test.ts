import type { AuthChangeEvent, Session, SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { observeAuthSession } from "./octa-auth-session";

const session = (id: string) => ({ user: { id } } as Session);
function source() {
  let callback: ((event: AuthChangeEvent, value: Session | null) => void) | undefined;
  let finish!: (value: { data: { session: Session | null }; error: null }) => void;
  const unsubscribe = vi.fn();
  const read = new Promise<{ data: { session: Session | null }; error: null }>(resolve => { finish = resolve; });
  const auth = {
    onAuthStateChange: vi.fn((cb: typeof callback) => {
      callback = cb;
      return { data: { subscription: { unsubscribe } } };
    }),
    getSession: vi.fn(() => read),
  } as unknown as Pick<SupabaseClient["auth"], "onAuthStateChange" | "getSession">;
  return { auth, emit: (event: AuthChangeEvent, value: Session | null) => callback?.(event, value),
    finish, unsubscribe };
}
const observer = () => ({ onState: vi.fn(), onEffects: vi.fn(), onUnavailable: vi.fn() });
afterEach(() => vi.useRealTimers());
describe("OCTA session lifecycle", () => {
  it("restores INITIAL_SESSION and observes refresh and sign-out", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o);
    s.emit("INITIAL_SESSION", session("admin"));
    s.emit("TOKEN_REFRESHED", session("admin"));
    s.emit("SIGNED_OUT", null);
    expect(o.onState.mock.calls.map(([event, value]) => [event, value?.user.id])).toEqual([
      ["INITIAL_SESSION", "admin"], ["TOKEN_REFRESHED", "admin"], ["SIGNED_OUT", undefined],
    ]);
    expect(o.onEffects).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    expect(o.onEffects).toHaveBeenCalledWith("SIGNED_OUT", null);
    stop();
    expect(s.unsubscribe).toHaveBeenCalledOnce();
  });
  it("does not cancel pending login effects when the token refreshes immediately", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o);
    s.emit("SIGNED_IN", session("admin"));
    s.emit("TOKEN_REFRESHED", session("admin"));
    await vi.runAllTimersAsync();
    expect(o.onEffects).toHaveBeenCalledExactlyOnceWith("SIGNED_IN", session("admin"));
    stop();
  });
  it("does not overwrite a newer login with a stale bootstrap read", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o);
    s.emit("SIGNED_IN", session("admin"));
    s.finish({ data: { session: null }, error: null });
    await vi.runAllTimersAsync();
    expect(o.onState).toHaveBeenCalledExactlyOnceWith("SIGNED_IN", session("admin"));
    stop();
  });
  it("recovers using a session read if the initial event is missing", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o);
    s.finish({ data: { session: session("restored") }, error: null });
    await vi.runAllTimersAsync();
    expect(o.onState).toHaveBeenCalledWith("INITIAL_SESSION", session("restored"));
    expect(o.onUnavailable).not.toHaveBeenCalled();
    stop();
  });
  it("accepts the official initial session after a fallback read, but not after a newer login", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o);
    s.finish({ data: { session: null }, error: null });
    await vi.runAllTimersAsync();
    s.emit("INITIAL_SESSION", session("restored"));
    s.emit("SIGNED_IN", session("current"));
    s.emit("INITIAL_SESSION", null);
    expect(o.onState.mock.calls.map(([event, value]) => [event, value?.user.id])).toEqual([
      ["INITIAL_SESSION", undefined], ["INITIAL_SESSION", "restored"], ["SIGNED_IN", "current"],
    ]);
    stop();
  });
  it("keeps recovery state and does not propagate analytics/navigation errors into auth", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    o.onEffects.mockRejectedValue(new Error("side effect failed"));
    const stop = observeAuthSession(s.auth, o);
    expect(() => s.emit("PASSWORD_RECOVERY", session("admin"))).not.toThrow();
    expect(o.onState).toHaveBeenCalledWith("PASSWORD_RECOVERY", session("admin"));
    await vi.runAllTimersAsync();
    expect(o.onEffects).toHaveBeenCalledOnce();
    expect(o.onUnavailable).not.toHaveBeenCalled();
    stop();
  });
  it("ends loading when storage/network is unavailable and accepts a later auth event", async () => {
    vi.useFakeTimers();
    const s = source(), o = observer();
    const stop = observeAuthSession(s.auth, o, 20);
    await vi.advanceTimersByTimeAsync(20);
    expect(o.onUnavailable).toHaveBeenCalledOnce();
    s.emit("SIGNED_IN", session("admin"));
    expect(o.onState).toHaveBeenCalledWith("SIGNED_IN", session("admin"));
    stop();
  });
});
