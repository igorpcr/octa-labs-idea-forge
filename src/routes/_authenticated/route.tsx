import { createFileRoute, Link, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { useAccount } from "@/components/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { protectedSessionState, safeAuthDestination, verifyProtectedUser } from "@/lib/octa-auth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const result = await verifyProtectedUser(() => supabase.auth.getUser());
    if (result.state === "signed_out") {
      throw redirect({ to: "/auth", search: { redirect: safeAuthDestination(location.pathname) } });
    }
    if (result.state === "unavailable") throw new Error("auth_verification_unavailable");
    return { verifiedUserId: result.userId };
  },
  component: AuthenticatedLayout,
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return <main className="mx-auto max-w-md space-y-5 p-6 py-16">
      <h1 className="text-2xl font-semibold">Não foi possível verificar o acesso</h1>
      <p role="alert">A área protegida permanece bloqueada. Tente novamente para verificar sua sessão.</p>
      <Button onClick={() => { void router.invalidate().finally(reset); }}>Tentar novamente</Button>
      <Button asChild variant="outline"><Link to="/auth">Minha conta</Link></Button>
    </main>;
  },
});

function AuthenticatedLayout() {
  const { user, loading, sessionIssue, recovery } = useAccount();
  const { verifiedUserId } = Route.useRouteContext();
  const state = protectedSessionState({ userId: user?.id ?? null, verifiedUserId, loading, sessionIssue, recovery });
  // Unmount private page state on logout/account change, even before router invalidation.
  // A new account must be independently verified before its child routes are mounted.
  if (state === "verified") return <Outlet key={verifiedUserId} />;
  return <main className="mx-auto max-w-md space-y-5 p-6 py-16">
    {state === "loading" ? <p role="status">Verificando acesso…</p> :
      state === "recovery" ? <><p role="alert">Conclua a recuperação de senha antes de abrir esta área.</p><Button asChild><Link to="/reset-password">Redefinir senha</Link></Button></> :
      <><p role="alert">{state === "unavailable" ? "Não foi possível confirmar a sessão." : "Entre na sua conta para continuar."}</p><Button asChild><Link to="/auth">Minha conta</Link></Button></>}
  </main>;
}
