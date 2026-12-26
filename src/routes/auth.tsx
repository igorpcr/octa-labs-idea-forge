import { CustomerEditor } from "@/components/customer-editor";
import { octaContact } from "@/lib/octa-contact";
import { MyDemoHistory, useHistory } from "@/components/my-demo-history";
import { AccountPassword } from "@/components/account-password";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LoaderCircle, LogIn, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminAccessBoundary } from "@/components/admin-access-boundary";
import { AdminNavigation } from "@/components/admin-navigation";
import { AdminMfaPanel } from "@/components/admin-mfa-panel";
import { useAccount } from "@/components/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { authFailureMessage, confirmPersistedSession, safeAuthDestination, signupNeedsConfirmation, type AuthDestination } from "@/lib/octa-auth";
import { checkoutHead } from "@/lib/octa-cart";
import { ImportedHeader, ImportedFooter } from "./index";
import capturedCSS from "@/styles/site.css?raw";


export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: AuthDestination } => ({ redirect: safeAuthDestination(search['redirect']) }),
  head: () => checkoutHead("Entrar ou criar conta", "Acesse sua conta OCTA Labs ou cadastre-se com e-mail e senha."),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading, signOut, sessionIssue, recovery, assurance } = useAccount();
  const { redirect = "/" } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  function changeMode(next: typeof mode) { setMode(next); setVisible(false); setError(null); setNotice(null); setPassword(""); setConfirm(""); }
  async function socialSignIn(provider: "google") {
    setBusy(true); setError(null);
    try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: new URL(redirect, window.location.origin).href },
        });
        if (error) throw error;
    } catch { setError("Não foi possível entrar. Tente novamente."); }
    finally { setBusy(false); }
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(null); setNotice(null);
    if (mode === "signup" && password !== confirm) { setError("As senhas devem ser iguais."); return; }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setNotice("Se houver uma conta com esse e-mail, você receberá um link para redefinir sua senha.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        // Existing-address obfuscated responses are not new registrations.
        if (data.user && data.user.identities && data.user.identities.length > 0) {
          try {
            window.__octaEvents?.track?.("project.signup_completed", { confirmation_required: signupNeedsConfirmation(data.session) });
          } catch { /* Analytics must not interrupt a successful signup. */ }
        }
        setPassword(""); setConfirm("");
        if (signupNeedsConfirmation(data.session)) setNotice("Confira seu e-mail e clique no link de confirmação antes de entrar.");
        else await navigate({ to: redirect, replace: true });
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setPassword("");
        if (!data.user || !data.session || !(await confirmPersistedSession(() => supabase.auth.getSession(), data.user.id))) {
          setError("A autenticação foi aceita, mas não foi possível confirmar a sessão neste navegador. Tente novamente.");
          return;
        }
        // A redirect failure is not an invalid credential; keep the valid session.
        try {
          await navigate({ to: redirect, replace: true });
        } catch {
          setError("Você entrou, mas não foi possível abrir a área solicitada. Use Minha conta para continuar.");
        }
      }
    } catch (failure) {
      setError(authFailureMessage(failure, mode));
    } finally { setBusy(false); }
  }
  const inputClass = "h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <div className="min-h-screen bg-background text-foreground"><style>{capturedCSS}</style><ImportedHeader />
    <main className={"mx-auto w-full px-5 py-12 sm:py-16 "+(user?"max-w-5xl":"max-w-md")}>
      <div className="flex items-center gap-2 text-highlight"><ShieldCheck size={20} /><span className="text-sm font-semibold">OCTA LABS</span></div>
      <h1 className="mt-4 text-3xl font-semibold">{user ? "Minha conta" : mode === "signup" ? "Criar conta" : mode === "forgot" ? "Recuperar senha" : "Entrar"}</h1>
      {loading ? <p role="status" className="mt-8 text-muted-foreground">Verificando acesso…</p> : user ? <section className="mt-8 space-y-5">
        <p className="break-words text-muted-foreground">{user.email}</p>
        {sessionIssue || recovery ? <p role="alert">Conclua a recuperação ou entre novamente para acessar seus dados.</p> :
          <CustomerArea key={user.id} accountId={user.id} verified={assurance==="aal2"} />}
        <Button variant="outline" className="w-full" disabled={busy} onClick={() => { setBusy(true); void signOut().catch(() => setError("Não foi possível sair. Tente novamente.")).finally(() => setBusy(false)); }}>Sair da conta</Button>
      </section> : <>
        {mode !== "forgot" && <div className="mt-7 grid grid-cols-2 gap-1 border-b border-border pb-3" role="tablist" aria-label="Acesso à conta"><Button role="tab" aria-selected={mode === "login"} variant={mode === "login" ? "secondary" : "ghost"} disabled={busy} onClick={() => changeMode("login")}>Entrar</Button><Button role="tab" aria-selected={mode === "signup"} variant={mode === "signup" ? "secondary" : "ghost"} disabled={busy} onClick={() => changeMode("signup")}>Criar conta</Button></div>}
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div><label htmlFor="account-email" className="mb-2 block text-sm font-medium">E-mail</label><input id="account-email" type="email" autoComplete="email" required maxLength={254} value={email} disabled={busy} onChange={e => setEmail(e.target.value)} className={inputClass} /></div>
          {mode !== "forgot" && <div><label htmlFor="account-password" className="mb-2 block text-sm font-medium">Senha</label><div className="relative"><input id="account-password" type={visible ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : undefined} maxLength={128} value={password} disabled={busy} onChange={e => setPassword(e.target.value)} className={`${inputClass} pr-12`} /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1.5" aria-label={visible ? "Ocultar senha" : "Mostrar senha"} title={visible ? "Ocultar senha" : "Mostrar senha"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff /> : <Eye />}</Button></div>{mode === "signup" && <p className="mt-2 text-xs text-muted-foreground">Mínimo de 8 caracteres.</p>}</div>}
          {mode === "signup" && <div><label htmlFor="confirm-password" className="mb-2 block text-sm font-medium">Confirmar senha</label><input id="confirm-password" type={visible ? "text" : "password"} autoComplete="new-password" required value={confirm} disabled={busy} onChange={e => setConfirm(e.target.value)} className={inputClass} /></div>}
          <Button type="submit" className="h-12 w-full" disabled={busy}>{busy ? <LoaderCircle className="animate-spin motion-reduce:animate-none" /> : mode === "forgot" ? <Mail /> : <LogIn />}{busy ? "Aguarde…" : mode === "signup" ? "Criar conta" : mode === "forgot" ? "Enviar link de recuperação" : "Entrar"}</Button>
          <Button type="button" variant="link" className="w-full" disabled={busy} onClick={() => changeMode(mode === "forgot" ? "login" : "forgot")}>{mode === "forgot" ? "Voltar para entrar" : "Esqueci minha senha"}</Button>
        </form>
        {mode !== "forgot" && import.meta.env['VITE_GOOGLE_ENABLED'] === "true" && <div className="mt-5 space-y-3 border-t border-border pt-5"><Button variant="outline" className="h-11 w-full" disabled={busy} onClick={() => void socialSignIn("google")}>Entrar com Google</Button></div>}
      </>}
      {sessionIssue && !user && <p role="status" className="mt-5 text-sm text-muted-foreground">Não foi possível restaurar a sessão anterior. Tente entrar novamente.</p>}
      {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-5 text-sm leading-relaxed text-highlight">{notice}</p>}
    </main><ImportedFooter /></div>;
}
const sections=["Visão geral","Meus dados","Endereços","Pedidos","Notificações","Segurança","Atendimento"] as const;
type Section=typeof sections[number];
export function CustomerArea({accountId,verified}:{accountId:string;verified:boolean}){
  const [page,go]=useState<Section>("Visão geral");
  const stage=import.meta.env["VITE_SUPABASE_URL"]==="https://uwxkqxogymsrmytoklaz.supabase.co";
  const history=useHistory(accountId,verified&&stage&&page==="Visão geral");
  const secure=<AdminMfaPanel key={verified?"manage":"verify"} mode={verified?"manage":"verify"}/>;
  return <div className="grid gap-5 md:grid-cols-[13rem_minmax(0,1fr)]">
    <nav aria-label="Central do cliente" className="grid grid-cols-2 gap-1 self-start rounded-xl border p-2 md:grid-cols-1">
      {sections.map(name=><button type="button" key={name} aria-current={name===page?"page":undefined}
        className={"rounded-lg px-2 py-3 text-left text-sm font-medium "+(name===page?"bg-emerald-300 text-slate-950":"hover:bg-muted")}
        onClick={()=>go(name)}>{name}</button>)}
    </nav>
    <div key={page} className="min-w-0 space-y-5">
      {page==="Atendimento"?<section className="rounded-xl border p-5 space-y-4">
        <h2 className="text-xl font-semibold">Como podemos ajudar?</h2>
        <p>Para dúvidas sobre um pedido de teste, informe apenas o número da simulação. Nunca compartilhe senhas ou códigos.</p>
        <div className="flex flex-wrap gap-4 underline"><a href="/faq">Perguntas frequentes</a><a href="/contato">Contato</a>
        <a href={"mailto:"+octaContact.email}>E-mail</a><a href={octaContact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></div>
      </section>:page==="Segurança"?<>
        {secure}
        <details className="rounded-xl border p-4"><summary className="cursor-pointer">Alterar senha</summary><AccountPassword accountId={accountId} requireRecovery={false}/></details>
      </>:!verified?<><p>Confirme o segundo fator para abrir os dados da sua conta.</p>{secure}</>:!stage?<p>Central disponível apenas na homologação.</p>:
      page==="Visão geral"?<>
        <section className="rounded-xl bg-slate-950 text-white p-5 space-y-4">
          <p className="text-xs uppercase tracking-widest text-emerald-300">Homologação · Verificação em duas etapas ativa</p>
          <h2 className="text-xl font-semibold">Atividade recente</h2>
          {history.isError?<Button variant="outline" onClick={()=>void history.refetch()}>Tentar novamente</Button>:history.data?
          <div className="grid grid-cols-2 gap-3">{(["Pedidos","Notificações"] as const).map((name,i)=>
            <button key={name} className="rounded-lg border border-slate-700 p-3 text-left text-sm" onClick={()=>go(name)}>
            <span className="block text-3xl font-semibold">{i?history.data?.filter(r=>r.mail?.length).length:history.data?.length}</span>{name}</button>)}</div>:<p role="status">Carregando…</p>}
          <p className="text-sm">Resumo das últimas 20 simulações. Sem cobrança ou envio.</p>
        </section>
        <AdminAccessBoundary compact><AdminNavigation /></AdminAccessBoundary>
      </>:page==="Pedidos"||page==="Notificações"?<MyDemoHistory accountId={accountId} verified={verified} notifications={page==="Notificações"}/>:
      <CustomerEditor accountId={accountId} addresses={page==="Endereços"}/>}
    </div>
  </div>;
}
