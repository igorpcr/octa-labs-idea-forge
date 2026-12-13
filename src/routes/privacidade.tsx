import { createFileRoute, Link } from "@tanstack/react-router";
import { OctaInfoPage } from "@/components/octa-info-page";

const sections = [
  { title: "Conta de acesso", text: "O cadastro por e-mail e senha é usado para autenticação. O site não solicita um perfil adicional. Permissões administrativas ficam separadas e são verificadas no servidor." },
  { title: "Sessão e preferências", text: "A sessão de acesso e a preferência de cookies podem ser mantidas no armazenamento do navegador. Se esse armazenamento estiver bloqueado, a autenticação pode funcionar somente em memória e exigir uma nova entrada depois." },
  { title: "Carrinho e endereço", text: "O rascunho do carrinho usa armazenamento da sessão do navegador, enquanto o endereço preenchido permanece em memória durante o uso. Consultas de CEP enviam o CEP informado ao serviço de consulta de endereços." },
  { title: "Conversa de suporte", text: "As mensagens enviadas ao assistente são encaminhadas ao serviço de atendimento para produzir uma resposta. O histórico exibido nesta página permanece em memória durante a sessão da conta; é descartado ao sair, trocar de conta ou recarregar a página. O encaminhamento ao WhatsApp depende da sua escolha. A cópia do histórico só ocorre quando você a solicita." },
  { title: "Dados que não devem ser enviados", text: "Não envie senhas, tokens, chaves de integração ou dados financeiros pelo chat. A área administrativa não exibe credenciais e usa mensagens de erro sanitizadas." },
];

export const Route = createFileRoute("/privacidade")({
  head: () => ({ meta: [
    { title: "Privacidade — OCTA Labs" },
    { name: "description", content: "Como o site OCTA Labs trata sessão de acesso, preferências, rascunho do carrinho, consultas de CEP e conversas de suporte." },
    { property: "og:title", content: "Privacidade — OCTA Labs" },
    { property: "og:description", content: "Informações sobre os dados utilizados pelos recursos atuais do site OCTA Labs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <OctaInfoPage eyebrow="Privacidade e dados" title="Como os recursos usam seus dados" intro="Entenda como os recursos atuais utilizam suas informações e como esclarecer dúvidas de privacidade.">
      <div className="max-w-3xl divide-y divide-border">
        {sections.map(({ title, text }) => (
          <section key={title} className="py-7">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 max-w-3xl border-t border-border pt-8 text-sm leading-relaxed text-muted-foreground">Para esclarecer uma dúvida sobre seus dados, use os canais da <Link to="/contato" className="text-highlight underline">página de contato</Link>. Não encaminhe credenciais nessa solicitação.</p>
    </OctaInfoPage>
  );
}
