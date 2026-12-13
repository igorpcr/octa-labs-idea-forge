import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { OctaInfoPage } from "@/components/octa-info-page";

const questions = [
  { question: "Para que finalidade os produtos são apresentados?", answer: "Os reagentes apresentados pela OCTA Labs são destinados exclusivamente à pesquisa laboratorial. As informações do site não constituem orientação para uso humano ou veterinário." },
  { question: "Como consulto a documentação de um lote?", answer: "Entre em contato com a equipe e informe o produto e o lote desejado. A disponibilidade e os documentos aplicáveis são confirmados no atendimento." },
  { question: "Quais destinos de entrega são considerados?", answer: "A política publicada trata somente de entregas no Brasil. Disponibilidade, frete e estimativa devem ser consultados para cada CEP e pedido." },
  { question: "O site já gera cobranças Pix?", answer: "Não. O checkout público e os pagamentos estão desativados. As etapas de carrinho e revisão são demonstrativas e não geram cobranças reais." },
  { question: "Preciso de uma conta para usar o catálogo?", answer: "Não. O catálogo e as ferramentas laboratoriais são públicos. A conta é usada para acesso autenticado e não cria um perfil comercial adicional." },
  { question: "O assistente de suporte consulta meus pedidos?", answer: "Não há consulta automática a pedidos individuais. Para análise de um pedido ou pagamento, use o encaminhamento para atendimento humano." },
];

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [
    { title: "Perguntas frequentes — OCTA Labs" },
    { name: "description", content: "Respostas sobre pesquisa laboratorial, documentação, envios nacionais, conta e o estado atual dos pagamentos OCTA Labs." },
    { property: "og:title", content: "Perguntas frequentes — OCTA Labs" },
    { property: "og:description", content: "Informações essenciais sobre os recursos e o atendimento OCTA Labs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <OctaInfoPage eyebrow="Central de dúvidas" title="Perguntas frequentes" intro="Respostas objetivas sobre os recursos disponíveis e os limites atuais do site.">
      <div className="divide-y divide-border py-6">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-sm text-lg font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"><span>{question}</span><ChevronDown className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" /></summary>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
      <nav className="flex flex-wrap gap-4 border-t border-border pt-8 text-sm font-medium" aria-label="Páginas relacionadas">
        <Link to="/envio" className="text-highlight underline">Política de envios</Link>
        <Link to="/contato" className="text-highlight underline">Falar com a OCTA</Link>
        <Link to="/auth" className="text-highlight underline">Acessar minha conta</Link>
      </nav>
    </OctaInfoPage>
  );
}
