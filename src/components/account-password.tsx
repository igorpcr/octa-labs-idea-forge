import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useAccount } from "./auth-context";
import { supabase } from "@/integrations/supabase/client";
import { authFailureMessage } from "@/lib/octa-auth";
import { Link } from "@tanstack/react-router";
export function AccountPassword({
  accountId,
  requireRecovery,
}: {
  accountId: string;
  requireRecovery: boolean;
}) {
  const { user, loading, sessionIssue, recovery, clearRecovery } = useAccount();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (
      busy ||
      !user ||
      user.id !== accountId ||
      sessionIssue ||
      loading ||
      (requireRecovery && !recovery)
    )
      return;
    if (password !== confirm) {
      setError("As senhas devem ser iguais.");
      return;
    }
    setBusy(true);
    try {
      const current = await supabase.auth.getUser();
      if (current.error || current.data.user?.id !== accountId) {
        setError("A sessão mudou. Entre novamente antes de alterar a senha.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
      clearRecovery();
      setPassword("");
      setConfirm("");
    } catch (failure) {
      setError(authFailureMessage(failure, "recovery"));
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div className="mt-6 space-y-4">
        <p role="status">Senha atualizada.</p>
        {requireRecovery && (
          <Button asChild>
            <Link to="/auth">Ir para minha conta</Link>
          </Button>
        )}
      </div>
    );
  if (!user || user.id !== accountId || sessionIssue || loading || (requireRecovery && !recovery))
    return (
      <p role="alert">
        Link inválido ou expirado. <Link to="/auth">Voltar para entrar</Link>
      </p>
    );
  return (
    <>
      <p className="mt-4 break-words">Conta: {user.email}</p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        {[
          { id: "new-password", label: "Nova senha", value: password, set: setPassword },
          { id: "new-confirm", label: "Confirmar nova senha", value: confirm, set: setConfirm },
        ].map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="mb-2 block text-sm font-medium">
              {field.label}
            </label>
            <input
              id={field.id}
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              disabled={busy}
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              className="h-12 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        ))}
        <Button type="submit" className="h-12 w-full" disabled={busy}>
          {busy ? "Salvando…" : "Salvar nova senha"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-5 text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
