import type { AuthChangeEvent, Session, SupabaseClient } from "@supabase/supabase-js";

type AuthSource = Pick<SupabaseClient["auth"], "onAuthStateChange" | "getSession">;
type SessionObserver = {
  onState: (event: AuthChangeEvent, session: Session | null) => void;
  onEffects: (event: AuthChangeEvent, session: Session | null) => void | Promise<void>;
  onUnavailable: () => void;
};

/**
 * Session data is used only for client UI and attaching the current token.
 * Protected routes and server functions still validate the user independently.
 * Never perform network work, navigation or analytics inside the SDK callback:
 * Supabase Auth may hold its session lock while notifying subscribers.
 */
export function observeAuthSession(auth: AuthSource, observer: SessionObserver, timeoutMs = 15000) {
  let active = true;
  let revision = 0;
  let effectRevision = 0;
  let initialEventSeen = false;
  let subsequentEventSeen = false;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const pending = new Set<ReturnType<typeof setTimeout>>();
  function defer(callback: () => void) {
    const timer = setTimeout(() => {
      pending.delete(timer);
      if (active) callback();
    }, 0);
    pending.add(timer);
  }
  function accept(event: AuthChangeEvent, session: Session | null, fallback = false) {
    if (!active) return;
    if (event === "INITIAL_SESSION") {
      if (subsequentEventSeen || (!fallback && initialEventSeen)) return;
      if (!fallback) initialEventSeen = true;
    } else subsequentEventSeen = true;
    ++revision;
    clearTimeout(timeout);
    try {
      observer.onState(event, session);
    } catch {
      defer(observer.onUnavailable);
    }
    // Refresh updates the session but must not cancel a pending login/navigation.
    if (event === "TOKEN_REFRESHED") return;
    const eventRevision = ++effectRevision;
    // Do not let any non-essential side effect reject the auth SDK operation.
    defer(() => {
      if (eventRevision !== effectRevision) return;
      void Promise.resolve().then(() => observer.onEffects(event, session)).catch(() => {});
    });
  }
  const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
    accept(event, session);
  });
  if (revision === 0) {
    timeout = setTimeout(() => {
      if (active && revision === 0) observer.onUnavailable();
    }, timeoutMs);
    // Fallback if INITIAL_SESSION is delayed or emitted before the subscriber.
    // The revision guard prevents an older read from overwriting a newer login/logout.
    void Promise.resolve().then(() => auth.getSession()).then(({ data, error }) => {
      if (!active || revision !== 0) return;
      if (error) {
        clearTimeout(timeout);
        observer.onUnavailable();
      } else accept("INITIAL_SESSION", data.session, true);
    }).catch(() => {
      if (active && revision === 0) { clearTimeout(timeout); observer.onUnavailable(); }
    });
  }
  return () => {
    active = false;
    clearTimeout(timeout);
    for (const timer of pending) clearTimeout(timer);
    pending.clear();
    subscription.unsubscribe();
  };
}
