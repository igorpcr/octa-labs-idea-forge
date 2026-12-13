import { createFileRoute, Link } from "@tanstack/react-router";
import { OctaInfoPage } from "@/components/octa-info-page";

const sections = [
  { title: "Finalidade do conteúdo", text: "O site apresenta reagentes e ferramentas destinados ao contexto de pesquisa laboratorial. O conteúdo é informativo e não substitui procedimentos da instituição responsável, documentação técnica aplicável ou orientação profissional." },
  { title: "Uso exclusivo em pesquisa", text: "Os produtos e cálculos apresentados não são destinados ao uso humano ou veterinário. O site não fornece prescrição, dosagem humana, titulação ou orientação de administração." },
  { title: "Conta e segurança", text: "Ao criar uma conta, utilize credenciais próprias e mantenha sua senha em sigilo. Permissões administrativas são independentes do cadastro e dependem de autorização verificada no servidor." },
  { title: "Carrinho e pagamentos", text: "O carrinho, a revisão e a tela de pagamento funcionam como demonstração no estado atual. O checkout público e os pagamentos estão desativados; essas telas não geram cobranças reais nem comprovam pedidos pagos." },
  { title: "Informações e disponibilidade", text: "Consulte a equipe para confirmar documentação, disponibilidade e condições aplicáveis antes de qualquer contratação. Estas condições não limitam direitos previstos na legislação aplicável." },
];

export const Route = createFileRoute("/termos")({
  head: () => ({ meta: [
    { title: "Termos de uso — OCTA Labs" },
    { name: "description", content: "Condições de uso do site, das contas, das ferramentas laboratoriais e das telas demonstrativas da OCTA Labs." },
    { property: "og:title", content: "Termos de uso — OCTA Labs" },
    { property: "og:description", content: "Regras e limites de uso dos recursos atualmente disponíveis no site OCTA Labs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <OctaInfoPage eyebrow="Condições de uso" title="Termos de uso" intro="Estas condições descrevem o funcionamento atual do site OCTA Labs e os cuidados necessários ao usar seus recursos.">
      <div className="max-w-3xl divide-y divide-border">
        {sections.map(({ title, text }, index) => (
          <section key={title} className="py-7">
            <p className="font-mono text-xs text-highlight">0{index + 1}</p>
            <h2 className="mt-2 text-2xl font-semibold">{title}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 max-w-3xl border-t border-border pt-8 text-sm leading-relaxed text-muted-foreground">Dúvidas sobre estas condições podem ser enviadas pela <Link to="/contato" className="text-highlight underline">página de contato</Link>.</p>
    </OctaInfoPage>
  );
}
