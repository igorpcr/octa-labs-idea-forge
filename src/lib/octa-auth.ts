export function safeAuthDestination(value: unknown): "/" | "/admin/blackpix" {
  return value === "/admin/blackpix" ? "/admin/blackpix" : "/";
}

export function signupNeedsConfirmation(session: unknown) {
  return session == null;
}

export async function clearAndSignOut(cache: { cancelQueries: () => Promise<unknown>; clear: () => void }, signOut: () => Promise<{ error: unknown }>, navigate: () => Promise<unknown>) {
  await cache.cancelQueries();
  cache.clear();
  const { error } = await signOut();
  if (error) throw new Error("Não foi possível sair. Tente novamente.");
  await navigate();
}
/** Read the SDK session after password authentication before navigating. */
export async function confirmPersistedSession(
  read: () => Promise<{ data: { session: { user: { id: string } } | null }; error: unknown }>,
  expectedUserId: string,
): Promise<boolean> {
  try {
    const { data, error } = await read();
    return !error && data.session?.user.id === expectedUserId;
  } catch {
    return false;
  }
}

export function authFailureMessage(failure: unknown, mode: "login" | "signup" | "forgot" | "recovery"): string {
  const details = failure && typeof failure === "object" ? failure as { code?: unknown; name?: unknown } : {};
  if (details.code === "invalid_credentials") return "E-mail ou senha incorretos. Confira os dados ou solicite a recuperação de senha.";
  if (details.code === "email_not_confirmed") return "Confirme seu e-mail antes de entrar.";
  if (details.code === "over_email_send_rate_limit" || details.code === "over_request_rate_limit") return "Limite temporário de tentativas. Aguarde antes de tentar novamente.";
  if (details.code === "weak_password") return "Escolha uma senha que atenda aos requisitos de segurança.";
  if (details.code === "same_password") return "Escolha uma senha diferente da atual.";
  if (details.name === "SecurityError" || details.name === "QuotaExceededError" || details.name === "AuthStorageUnavailable") return "Não foi possível salvar a sessão neste navegador. Verifique se o armazenamento do site está permitido.";
  if (mode === "recovery" && (details.code === "otp_expired" || details.code === "session_not_found" || details.name === "AuthSessionMissingError")) return "A sessão de recuperação expirou ou é inválida. Solicite um novo link.";
  if (mode === "recovery") return "Não foi possível atualizar a senha. Verifique a conexão ou solicite um novo link de recuperação.";
  if (mode === "login") return "Não foi possível concluir o login devido a uma falha técnica. Tente novamente.";
  return "Não foi possível concluir. Confira os dados e tente novamente mais tarde.";
}
