import { AccountPassword } from "@/components/account-password";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useAccount } from "@/components/auth-context";
import { checkoutHead } from "@/lib/octa-cart";
import { ImportedHeader, ImportedFooter } from "./index";
import capturedCSS from "@/styles/site.css?raw";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    checkoutHead(
      "Redefinir senha",
      "Defina uma nova senha para sua conta OCTA Labs com um link de recuperação válido.",
    ),
  component: ResetPassword,
});
function ResetPassword() {
  const { user, loading } = useAccount();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <style>{capturedCSS}</style>
      <ImportedHeader />
      <main className="mx-auto max-w-md px-5 py-12 sm:py-16">
        <h1 className="text-3xl font-semibold">Redefinir senha</h1>
        {loading ? (
          <p role="status">Verificando link…</p>
        ) : user ? (
          <AccountPassword key={user.id} accountId={user.id} requireRecovery />
        ) : (
          <p role="alert">
            Link inválido ou expirado. <Link to="/auth">Voltar para entrar</Link>
          </p>
        )}
      </main>
      <ImportedFooter />
    </div>
  );
}
