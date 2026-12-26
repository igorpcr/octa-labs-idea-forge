import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { clearAndSignOut } from "@/lib/octa-auth";
import { observeAuthSession } from "@/lib/octa-auth-session";
import { Button } from "@/components/ui/button";
import { clientAssurance } from "@/lib/admin-mfa";

const AuthContext = createContext<{ user: User | null; loading: boolean; recovery: boolean; sessionIssue: boolean; assurance: "aal1" | "aal2" | null; clearRecovery: () => void; signOut: () => Promise<void> }>({ user: null, loading: true, recovery: false, sessionIssue: false, assurance: null, clearRecovery: () => {}, signOut: async () => {} });
export const useAccount = () => useContext(AuthContext);

// Read only the callback kind before the auth client removes the URL fragment.
// Never retain or emit callback tokens or URLs.
const emailConfirmationReturn = typeof window !== "undefined"
  && new URLSearchParams(window.location.hash.slice(1)).get("type") === "signup";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const [sessionIssue, setSessionIssue] = useState(false);
  const [assurance, setAssurance] = useState<"aal1" | "aal2" | null>(null);
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  useEffect(() => {
    let confirmationTracked = false;
    let lastSignIn: string | null = null;
    let previousLevel: "aal1" | "aal2" | null = null;
    let accountId: string | null = null;
    try {
      return observeAuthSession(supabase.auth, {
        onState(event, session) {
          const account = session?.user ?? null;
          const nextId = account?.id ?? null;
          // Remove any cached private data immediately when an account changes.
          // This is synchronous and never calls Supabase Auth.
          const level = clientAssurance(session?.access_token);
          if ((accountId && accountId !== nextId) || event === "SIGNED_OUT" ||
              (previousLevel === "aal2" && level !== "aal2") || event === "PASSWORD_RECOVERY") {
            queryClient.clear();
          }
          previousLevel = level;
          const accountChanged = accountId !== nextId;
          accountId = nextId;
          // Update de-duplication state even when rapid auth transitions supersede
          // deferred navigation/analytics effects.
          if (event === "INITIAL_SESSION") lastSignIn = account ? `${account.id}:${account.last_sign_in_at ?? ""}` : null;
          if (event === "SIGNED_OUT") lastSignIn = null;
          setUser(previous => event === "TOKEN_REFRESHED" && previous?.id === nextId ? previous : account);
          setAssurance(level);
          setSessionIssue(false);
          setLoading(false);
          if (event === "PASSWORD_RECOVERY" && account) setRecovery(true);
          else if (event === "SIGNED_OUT" || !account || accountChanged) setRecovery(false);
        },
        async onEffects(event, session) {
          const account = session?.user;
          const signIn = account ? `${account.id}:${account.last_sign_in_at ?? ""}` : null;
          // Focus restoration may emit SIGNED_IN again. Avoid remounting active routes.
          const repeated = event === "SIGNED_IN" && signIn !== null && signIn === lastSignIn;
          const confirmingEmail = emailConfirmationReturn && !confirmationTracked;
          // Analytics must not prevent session initialization, persistence or navigation.
          try {
            if (confirmingEmail && account?.email_confirmed_at && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
              confirmationTracked = true;
              window.__octaEvents?.track?.("project.email_confirmed");
            }
            if (event === "SIGNED_IN" && signIn && signIn !== lastSignIn) {
              lastSignIn = signIn;
              if (!confirmingEmail) window.__octaEvents?.track?.("project.login_completed");
            }
          } catch {
            // Non-essential tracking can fail in a preview or a restricted browser.
          }
          if (repeated || event === "INITIAL_SESSION" || event === "TOKEN_REFRESHED") return;
          await Promise.allSettled([
            router.invalidate(),
            ...(event === "SIGNED_OUT" ? [] : [queryClient.invalidateQueries()]),
          ]);
        },
        onUnavailable() {
          setSessionIssue(true);
          setLoading(false);
        },
      });
    } catch {
      setSessionIssue(true);
      setLoading(false);
      return undefined;
    }
  }, [queryClient, router]);
  // Supabase can return to the site root. Leave navigation outside the auth lock.
  useEffect(() => {
    if (recovery && user && window.location.pathname !== "/reset-password") {
      void navigate({ to: "/reset-password", replace: true });
    }
  }, [recovery, user, navigate]);
  const signOut = async () => {
    await clearAndSignOut(queryClient, () => supabase.auth.signOut(), () => navigate({ to: "/auth", replace: true }));
  };
  return <AuthContext.Provider value={{ user, loading, recovery, sessionIssue, assurance, clearRecovery: () => setRecovery(false), signOut }}>{children}</AuthContext.Provider>;
}

export function AccountActions({ mobile = false }: { mobile?: boolean }) {
  const { user, loading, signOut } = useAccount();
  const [error, setError] = useState(false);
  return <div className={mobile ? "flex flex-wrap items-center gap-2 py-2" : "flex shrink-0 items-center gap-1"}>
    <Button asChild variant="ghost" size={mobile ? "default" : "icon"} title={user ? "Minha conta" : "Entrar / Criar conta"}>
      <Link to="/auth" aria-label={user ? "Minha conta" : "Entrar / Criar conta"}>{user ? <UserRound /> : <LogIn />}{mobile && (user ? "Minha conta" : "Entrar / Criar conta")}</Link>
    </Button>
    {user && !loading && <Button variant="ghost" size={mobile ? "default" : "icon"} title="Sair" aria-label="Sair" onClick={() => { void signOut().catch(() => setError(true)); }}><LogOut />{mobile && "Sair"}</Button>}
    {error && <span role="alert" className="text-xs text-destructive">Falha ao sair.</span>}
  </div>;
}