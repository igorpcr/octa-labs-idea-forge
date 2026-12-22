import { createFileRoute } from "@tanstack/react-router";
import { octaContact } from "@/lib/octa-contact";
import { ImportedHeader } from "./index";
import capturedCSS from "../styles/site.css?raw";

export const Route = createFileRoute("/produto_/produto-de-exemplo-04")({
  head: () => ({ meta: [
    { title: "Produto indisponível — OCTA Labs" },
    { name: "description", content: "Consulte Produto indisponível, informações de pesquisa e atendimento comercial da OCTA Labs. Uso exclusivo em pesquisa laboratorial." },
    { property: "og:title", content: "Produto indisponível — OCTA Labs" },
    { property: "og:description", content: "Consulte Produto indisponível, informações de pesquisa e atendimento comercial da OCTA Labs. Uso exclusivo em pesquisa laboratorial." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  staticData: { importedDocument: { html: { "lang": "pt-BR" }, body: { "data-site-import-popup-incomplete": "limit" } } },
  component: Index,
});

function Index() {
  return (
    <>
      <style>{capturedCSS}</style>
      <ImportedHeader />
      <main>
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
          <div className="max-w-md text-center">
            <h1 className="text-7xl font-bold text-foreground">404</h1>
            <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
            <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>
            <div className="mt-6">
              <a className={"inline-flex items-center justify-center rounded-md \x62g-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors \x68over:\x62g-primary/\x390"} href="/">Go home</a>
            </div>
          </div>
        </div>
      </main>
      <ImportedFooter />
      <div className={"card-surface fixed bottom-4 left-4 right-4 z-40 p-5 \x73hadow-lg sm:left-auto sm:max-w-sm"} role="dialog" aria-label="Preferências de cookies">
        <p className="text-sm font-semibold text-foreground">Usamos cookies</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Utilizamos cookies para melhorar sua experiência. Veja nossa <a className="text-highlight underline" href="/privacidade">Política de Privacidade</a>.</p>
        <div className="mt-4 flex gap-2">
          <button className={"rounded-full \x62g-primary px-4 py-2 text-xs font-semibold text-primary-foreground \x68over:\x62g-primary-deep"}>Aceitar</button>
          <button className={"rounded-full \x62order \x62order-silver px-4 py-2 text-xs font-semibold text-primary \x68over:\x62order-highlight"}>Essenciais</button>
          <button className="px-2 py-2 text-xs font-semibold text-highlight">Opções</button>
        </div>
      </div>
    </>
  );
}


function ImportedFooter() {
  return (
    <footer className={"\x62g-primary-deep text-silver"}>
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <a className="flex items-center gap-2.5" aria-label="OCTA LABS — início" href="/">
            <span className={"grid h-10 w-10 place-items-center rounded-xl \x62g-silver/\x390"}>
              <img className="h-9 w-9 object-contain" src="/site-assets/652a01c8780ff967.png" alt="" width="40" height="40" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[19px] font-extrabold tracking-[0.06em] text-primary-foreground">OCTA</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.42em] text-silver">Labs</span>
            </span>
          </a>
          <p className="mt-5 max-w-xs text-sm leading-relaxed">Texto institucional de exemplo sobre a marca. Descreva aqui a missão, o compromisso com qualidade e o público atendido.</p>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-primary-foreground">Empresa</h3>
          <ul className={"\x73pace-y-2.\x35 text-sm"}>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/sobre">Sobre nós</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/produtos">Catálogo</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/contato">Contato</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-primary-foreground">Suporte</h3>
          <ul className={"\x73pace-y-2.\x35 text-sm"}>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/faq">FAQ</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/envio">Política de Envio</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/contato">Suporte Técnico</a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-sm font-semibold text-primary-foreground">Legal</h3>
          <ul className={"\x73pace-y-2.\x35 text-sm"}>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/termos">Termos de Uso</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/privacidade">Privacidade</a>
            </li>
            <li>
              <a className="transition-colors hover:text-primary-foreground" href="/envio">Trocas e Envio</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="container-x">
        <div className={"grid gap-2 \x62order-t \x62order-primary-foreground/\x310 py-6 text-xs sm:grid-cols-3"}>
          <p className={"\x73m:\x74ext-right"}>{octaContact.email}</p>
        </div>
        <p className={"\x62order-t \x62order-primary-foreground/\x310 py-6 text-xs"}>© 2026 OCTA LABS. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
