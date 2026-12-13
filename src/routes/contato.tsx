import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { OctaInfoPage } from "@/components/octa-info-page";
import { Button } from "@/components/ui/button";
import { octaContact } from "@/lib/octa-contact";

export const Route = createFileRoute("/contato")({
  head: () => ({ meta: [
    { title: "Contato — OCTA Labs" },
    { name: "description", content: "Fale com a OCTA Labs por e-mail, telefone ou WhatsApp sobre reagentes, documentação e atendimento." },
    { property: "og:title", content: "Contato — OCTA Labs" },
    { property: "og:description", content: "Canais diretos de atendimento da OCTA Labs." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <OctaInfoPage eyebrow="Atendimento OCTA" title="Fale com a nossa equipe" intro="Consulte produtos, documentação de lotes e informações sobre o funcionamento atual do site pelos canais oficiais.">
      <section className="grid gap-5 py-10 md:grid-cols-3" aria-label="Canais de contato">
        <article className="card-surface p-6">
          <Mail className="h-6 w-6 text-highlight" aria-hidden="true" />
          <h2 className="mt-5 text-xl font-semibold">E-mail</h2>
          <p className="mt-3 break-all text-sm text-muted-foreground">{octaContact.email}</p>
          <Button asChild variant="outline" className="mt-6 w-full"><a href={`mailto:${octaContact.email}`}>Enviar e-mail</a></Button>
        </article>
        <article className="card-surface p-6">
          <MessageCircle className="h-6 w-6 text-highlight" aria-hidden="true" />
          <h2 className="mt-5 text-xl font-semibold">WhatsApp</h2>
          <p className="mt-3 text-sm text-muted-foreground">Conversa direta com a equipe OCTA Labs.</p>
          <Button asChild className="mt-6 w-full"><a href={octaContact.whatsapp} target="_blank" rel="noreferrer">Abrir WhatsApp</a></Button>
        </article>
        <article className="card-surface p-6">
          <Phone className="h-6 w-6 text-highlight" aria-hidden="true" />
          <h2 className="mt-5 text-xl font-semibold">Telefone</h2>
          <p className="mt-3 text-sm text-muted-foreground">{octaContact.phone}</p>
          <Button asChild variant="outline" className="mt-6 w-full"><a href={octaContact.phoneHref}>Ligar para a OCTA</a></Button>
        </article>
      </section>
      <section className="max-w-3xl border-t border-border pt-8">
        <h2 className="text-2xl font-semibold">Como agilizar o atendimento</h2>
        <p className="mt-4 leading-relaxed text-muted-foreground">Ao consultar um item ou lote, informe o nome apresentado no catálogo e o identificador do lote, quando disponível. Não envie senhas, chaves de acesso ou dados financeiros.</p>
      </section>
    </OctaInfoPage>
  );
}
