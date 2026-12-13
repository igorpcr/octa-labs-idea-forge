import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useAccount } from "@/components/auth-context";
import { Button } from "@/components/ui/button";
import { accessFailureState, type BlackPixAccess } from "@/lib/blackpix-access";
import { diagnosticAccess } from "@/lib/blackpix-diagnostics.functions";
import { AdminMfaPanel } from "@/components/admin-mfa-panel";

/** UI gate only. Every privileged server function retains its own JWT and role checks. */
export function AdminAccessBoundary({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const { user, loading, recovery, sessionIssue, assurance } = useAccount();
  if (loading) return <p role="status">Verificando sessão…</p>;
  if (sessionIssue) return <p role="alert">Não foi possível confirmar sua sessão. Entre novamente.</p>;
  if (recovery) return <p role="alert">Conclua a recuperação de senha antes de acessar a administração.</p>;
  if (!user) return compact ? null : <p role="alert">Entre na sua conta para continuar.</p>;
  // A new identity gets a new role lookup and cannot inherit private page state.
  return <AdminRoleCheck key={user.id + ":" + assurance} userId={user.id} compact={compact}>{children}</AdminRoleCheck>;
}

function AdminRoleCheck({ userId, children, compact }: { userId: string; children: ReactNode; compact: boolean }) {
  const checkAccess = useServerFn(diagnosticAccess);
  const [access, setAccess] = useState<BlackPixAccess>("loading");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setAccess("loading");
    async function verify() {
      try {
        const permission = await checkAccess();
        if (active) setAccess(permission.userId !== userId ? "signed_out" : permission.isAdmin === true ? (permission.mfaVerified === true ? "admin" : "mfa") : "denied");
      } catch (failure) {
        if (active) setAccess(accessFailureState(failure));
      }
    }
    void verify();
    return () => { active = false; };
  }, [checkAccess, userId, revision]);

  if (access === "admin") return <>{children}</>;
  if (access === "mfa") return <div className={compact ? "space-y-4" : "mx-auto max-w-md space-y-4 px-5 py-12"}><AdminMfaPanel mode="verify" onVerified={() => { setAccess("loading"); setRevision(value => value + 1); }} />{!compact && <Button asChild variant="ghost"><Link to="/auth">Minha conta</Link></Button>}</div>;
  if (access === "denied" && compact) return null;
  const feedback = access === "loading" ? "Verificando permissão administrativa…" :
    access === "denied" ? "Sua conta não possui permissão de administrador." :
    access === "signed_out" ? "Não foi possível validar sua sessão administrativa. Entre novamente." :
    "Não foi possível verificar sua permissão por uma falha técnica. Seu acesso não foi negado.";
  return <div className={compact ? "space-y-3" : "mx-auto max-w-md space-y-4 px-5 py-12"}>
    <p className="text-sm text-muted-foreground" role={access === "loading" ? "status" : "alert"}>{feedback}</p>
    {(access === "error" || access === "signed_out") && <Button type="button" variant="outline" onClick={() => { setAccess("loading"); setRevision(value => value + 1); }}>Tentar novamente</Button>}
    {!compact && access !== "loading" && <Button asChild variant="ghost"><Link to="/auth">Minha conta</Link></Button>}
  </div>;
}
