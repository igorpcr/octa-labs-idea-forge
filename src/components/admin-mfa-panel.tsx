import { useEffect, useRef, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { useAccount } from "@/components/auth-context";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { totpQrImage, validTotpCode } from "@/lib/admin-mfa";

type Factor = { id: string; friendly_name?: string | null };
type Enrollment = { id: string; qr: string | undefined; secret: string };

/** Supabase owns the factor, challenge, code validation and session upgrade.
 * Secrets and codes live only in this component's memory during setup. */
export function AdminMfaPanel({ mode, onVerified }: { mode: "verify" | "manage"; onVerified?: () => void }) {
  const { user } = useAccount();
  const [factors, setFactors] = useState<Factor[]>([]);
  const [pending, setPending] = useState<Factor[]>([]);
  const [otherVerified, setOtherVerified] = useState(false);
  const [selected, setSelected] = useState("");
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const inflight = useRef(false);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadFailed(false);
    void (async () => {
      try {
        const { data, error: failure } = await supabase.auth.mfa.listFactors();
        if (failure || !data) throw new Error("factor_lookup_unavailable");
        if (!active) return;
        const verified = data.totp.filter(f => f.status === "verified");
        setFactors(verified);
        setPending(data.all.filter(f => f.factor_type === "totp" && f.status === "unverified"));
        setOtherVerified(data.all.some(f => f.factor_type !== "totp" && f.status === "verified"));
        setSelected(previous => verified.some(f => f.id === previous) ? previous : verified[0]?.id ?? "");
      } catch {
        if (active) setLoadFailed(true);
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [revision, user?.id]);

  async function perform(action: () => Promise<void>, failureMessage: string) {
    if (inflight.current || !user) return;
    inflight.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      // Client-side account consistency only; authorization remains server-side.
      const current = await supabase.auth.getSession();
      if (!mounted.current || current.error || current.data.session?.user.id !== user.id) throw new Error("session_changed");
      await action();
    } catch { if (mounted.current) setError(failureMessage); }
    finally {
      inflight.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function startEnrollment() {
    if (loading || loadFailed || enrollment || (mode === "verify" && (factors.length > 0 || otherVerified))) return;
    void perform(async () => {
      const { data, error: failure } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        issuer: "OCTA Labs",
        friendlyName: "OCTA Labs " + new Date().toISOString(),
      });
      if (failure || !data || data.type !== "totp") throw new Error("enrollment_failed");
      if (mounted.current) {
        setEnrollment({ id: data.id, qr: totpQrImage(data.totp.qr_code), secret: data.totp.secret });
        setCode("");
      }
    }, "Não foi possível configurar o autenticador. Verifique a sessão e tente novamente.");
  }

  function discardUnverified(id: string) {
    if (id !== enrollment?.id && !pending.some(f => f.id === id)) return;
    void perform(async () => {
      const { error: failure } = await supabase.auth.mfa.unenroll({ factorId: id });
      if (failure) throw failure;
      if (mounted.current) {
        setEnrollment(null);
        setCode("");
        setRevision(value => value + 1);
      }
    }, "Não foi possível cancelar a configuração incompleta. Tente novamente.");
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const factorId = enrollment?.id ?? selected;
    if (!factorId || !validTotpCode(code) || (!enrollment && !factors.some(f => f.id === factorId))) return;
    const submittedCode = code;
    setCode("");
    void perform(async () => {
      const challenge = await supabase.auth.mfa.challenge({ factorId });
      if (challenge.error || !challenge.data?.id || !mounted.current) throw new Error("challenge_failed");
      const result = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.data.id, code: submittedCode });
      if (result.error || !result.data) throw new Error("verification_failed");
      if (!mounted.current) return;
      setEnrollment(null);
      setNotice("Código confirmado. O Supabase atualizou sua sessão.");
      // The parent makes a fresh authorization request using the upgraded token.
      if (mode === "verify") onVerified?.();
      else setRevision(value => value + 1);
    }, "Não foi possível confirmar o código. Confira o relógio do aparelho e tente o próximo código.");
  }

  const displayCode = Boolean(enrollment) || (mode === "verify" && factors.length > 0);
  const canEnroll = !enrollment && (mode === "manage" || (!otherVerified && factors.length === 0));
  return <section aria-label="Autenticação em duas etapas" className="space-y-4 rounded-lg border border-border p-4 sm:p-5">
    <div className="flex items-center gap-2"><ShieldCheck aria-hidden="true" className="size-5 text-primary"/><h2 className="text-lg font-semibold">Autenticação em duas etapas</h2></div>
    <p className="text-sm text-muted-foreground">{mode === "verify" ? "Use um aplicativo autenticador para acessar o histórico e outras áreas protegidas." : "Gerencie a configuração do seu autenticador e mantenha um dispositivo de reserva."}</p>
    {loading ? <p role="status">Consultando autenticadores…</p> : loadFailed ? <>
      <p role="alert">Não foi possível consultar os autenticadores. O acesso aos dados privados permanece protegido.</p>
      <Button type="button" variant="outline" onClick={() => setRevision(value => value + 1)}>Tentar novamente</Button>
    </> : <>
      {mode === "manage" && factors.length > 0 && <ul className="space-y-2 text-sm">{factors.map((factor, index) => <li key={factor.id} className="break-words">Autenticador {index + 1} · Ativo</li>)}</ul>}
      {mode === "verify" && !enrollment && factors.length === 0 && otherVerified && <p role="alert">Há um método de verificação diferente registrado nesta conta. Solicite orientação ao administrador para recuperar o acesso; nenhum fator será removido automaticamente.</p>}
      {canEnroll && <>
        <p className="text-sm">Abra o Google Authenticator ou outro aplicativo TOTP. No primeiro acesso, configure a conta; o aplicativo gera os códigos no próprio dispositivo.</p>
        <Button type="button" disabled={busy} onClick={startEnrollment}>{mode === "manage" ? "Adicionar autenticador de reserva" : "Configurar autenticador"}</Button>
      </>}
      {!enrollment && pending.length > 0 && <div className="space-y-2 rounded-md border p-3"><p className="text-sm">Há configurações incompletas. Você pode descartá-las antes de criar um novo autenticador.</p>{pending.map((factor, index) => <Button key={factor.id} type="button" variant="outline" disabled={busy} onClick={() => discardUnverified(factor.id)}>Descartar configuração {index + 1}</Button>)}</div>}
      {enrollment && <div className="space-y-3">
        <p className="text-sm">Escaneie o QR Code no aplicativo. Se estiver usando o mesmo celular, escolha inserir a chave de configuração manualmente.</p>
        {enrollment.qr && <img src={enrollment.qr} width={200} height={200} className="mx-auto max-w-full rounded bg-white p-2" alt="QR Code para cadastrar o autenticador" referrerPolicy="no-referrer" />}
        <p className="text-sm">Chave de configuração (mantenha privada):</p>
        <code className="block select-all break-all rounded-md bg-muted p-3 text-sm">{enrollment.secret}</code>
        <p className="text-xs text-muted-foreground">Não compartilhe esta chave nem o QR Code. Confirme o código gerado para concluir.</p>
        <Button type="button" variant="outline" disabled={busy} onClick={() => discardUnverified(enrollment.id)}>Cancelar configuração</Button>
      </div>}
      {displayCode && <form onSubmit={verify} className="space-y-3">
        {!enrollment && factors.length > 1 && <label className="block space-y-1 text-sm">Autenticador<select aria-label="Autenticador cadastrado" className="block w-full rounded-md border bg-background p-2" value={selected} disabled={busy} onChange={event => setSelected(event.target.value)}>{factors.map((factor, index) => <option key={factor.id} value={factor.id}>Autenticador {index + 1}</option>)}</select></label>}
        <label htmlFor={mode === "verify" ? "admin-totp-code" : "admin-backup-code"} className="block text-sm font-medium">Código de seis dígitos</label>
        <input id={mode === "verify" ? "admin-totp-code" : "admin-backup-code"} type="text" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} required value={code} disabled={busy} onChange={event => setCode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))} className="h-12 w-full rounded-md border border-input bg-background px-3 text-lg tracking-widest" />
        <Button type="submit" disabled={busy || !validTotpCode(code)}>{busy ? "Verificando…" : "Confirmar código"}</Button>
      </form>}
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="text-sm">{notice}</p>}
  </section>;
}
