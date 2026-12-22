import { createFileRoute } from "@tanstack/react-router";
import { octaContact } from "@/lib/octa-contact";
import { ImportedHeader } from "./index";
import capturedCSS from "../styles/site.css?raw";

export const Route = createFileRoute("/produtos")({
  head: () => ({ meta: [
    { title: "Catálogo de Produtos — OCTA LABS" },
    { name: "description", content: "Explore o catálogo OCTA Labs de reagentes para pesquisa. Consulte disponibilidade e entre em contato com nossa equipe." },
    { property: "og:title", content: "Catálogo de Produtos — OCTA LABS" },
    { property: "og:description", content: "Explore o catálogo OCTA Labs de reagentes para pesquisa. Consulte disponibilidade e entre em contato com nossa equipe." },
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
        <section className={"\x62order-b \x62g-card"}>
          <div className="container-x py-14 md:py-20">
            <h1 className="text-4xl font-extrabold text-foreground md:text-5xl">Catálogo de Produtos</h1>
            <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Use a busca e os filtros para encontrar o produto ideal.</p>
          </div>
        </section>
        <ImportedSection />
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


function ImportedSection() {
  return (
    <section className="container-x py-10 md:py-14">
      <div className={"mb-8 flex flex-col gap-4 \x6dd:\x66lex-row \x6dd:\x69tems-center \x6dd:\x6austify-between"}>
        <label className="relative w-full md:max-w-xs">
          <span className={"\x73r-only"}>Buscar produtos</span>
          <svg className={"absolute left-4 top-1/2 h-4 w-4 \x2dtranslate-y-1/\x32 text-muted-foreground"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m21 21-4.34-4.34" />
            <circle cx="11" cy="11" r="8" />
          </svg>
          <input className={"w-full rounded-full \x62order \x62g-card py-3 pl-11 pr-4 text-sm \x6futline-none \x66ocus:\x62order-highlight"} placeholder="Buscar produto..." defaultValue="" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62g-primary text-primary-foreground"}>Todos</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Premium</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Emagrecimento &amp; Metabolismo</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Recuperação &amp; Articulações</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Hormônio do Crescimento</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Longevidade &amp; Energia</button>
          <button className={"rounded-full px-4 py-2 text-sm font-medium transition-colors \x62order \x62order-border \x62g-card text-muted-foreground \x68over:\x62order-highlight hover:text-highlight"}>Cognição &amp; Bem-estar</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/tirzepatida-30mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/48b3448146c379a4.jpg" alt="Tirzepatida 30mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Mais vendido</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Tirzepatida 30mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 617,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/tirzepatida-60mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/dffa087024e0e2ab.jpg" alt="Tirzepatida 60mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Premium</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Tirzepatida 60mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 902,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/retatrutida-30mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/1630ccd1a660092e.jpg" alt="Retatrutida 30mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Mais vendido</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Retatrutida 30mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 1.140,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/retatrutida-60mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/68aef4d4818591e5.jpg" alt="Retatrutida 60mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Premium</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Retatrutida 60mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 1.567,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/cagrilintida-mais-semaglutida-10mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/be0b0a11fa13e0e4.jpg" alt="Cagrilintida + Semaglutida 10mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Premium</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Cagrilintida + Semaglutida 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 570,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/cagrilintida-mais-semaglutida-20mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0271320bfe5e08e7.jpg" alt="Cagrilintida + Semaglutida 20mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Premium</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Premium</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Cagrilintida + Semaglutida 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 902,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/aod-9604-5mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/a6febb19d538b181.jpg" alt="AOD 9604 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">AOD 9604 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 216,60 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="/produto/aod-9604-10mg">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/a252cd0153f026c6.jpg" alt="AOD 9604 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">AOD 9604 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 345,80 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Adipotide%202mg." target="_blank" rel="noreferrer" aria-label="Pedir Adipotide 2mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/22d75cfa4f5849d2.jpg" alt="Adipotide 2mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Adipotide 2mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 114,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20AICAR%2050mg." target="_blank" rel="noreferrer" aria-label="Pedir AICAR 50mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/11095b27b40c984f.jpg" alt="AICAR 50mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">AICAR 50mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 95,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20SLU-PP-332%205mg." target="_blank" rel="noreferrer" aria-label="Pedir SLU-PP-332 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/e27bcfa8cea73f2c.jpg" alt="SLU-PP-332 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">SLU-PP-332 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 94,05 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20SLU-PP-332%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir SLU-PP-332 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/b2df7946bdafeef9.jpg" alt="SLU-PP-332 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">SLU-PP-332 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 193,80 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%205-Amino-1MQ%205mg." target="_blank" rel="noreferrer" aria-label="Pedir 5-Amino-1MQ 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/7668234eb8100f43.jpg" alt="5-Amino-1MQ 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">5-Amino-1MQ 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 161,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%205-Amino-1MQ%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir 5-Amino-1MQ 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/d4b9bda402a2f558.jpg" alt="5-Amino-1MQ 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">5-Amino-1MQ 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 85,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%201mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 1mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/456fc7fec1c5fd6c.jpg" alt="HGH Frag 176-191 1mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 1mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 105,45 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%202mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 2mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0f1c6bc449d2cbdc.jpg" alt="HGH Frag 176-191 2mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 2mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 139,65 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%205mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/41f74e6af43024c5.jpg" alt="HGH Frag 176-191 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 244,15 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/c8482ce054ec9a12.jpg" alt="HGH Frag 176-191 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 319,20 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%2012mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 12mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0007da0d43b5e0ef.jpg" alt="HGH Frag 176-191 12mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 12mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 380,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20Frag%20176-191%2015mg." target="_blank" rel="noreferrer" aria-label="Pedir HGH Frag 176-191 15mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/df7e584fb1568717.jpg" alt="HGH Frag 176-191 15mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Emagrecimento &amp; Metabolismo</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH Frag 176-191 15mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 440,80 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20BPC-157%205mg." target="_blank" rel="noreferrer" aria-label="Pedir BPC-157 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/9d47657d7013f12b.jpg" alt="BPC-157 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">BPC-157 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 108,30 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20BPC-157%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir BPC-157 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/8d168023382a6b9e.jpg" alt="BPC-157 10mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Mais vendido</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">BPC-157 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 168,15 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20BPC-157%2020mg." target="_blank" rel="noreferrer" aria-label="Pedir BPC-157 20mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/8a91833345236eb5.jpg" alt="BPC-157 20mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">BPC-157 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 267,90 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20TB-500%205mg." target="_blank" rel="noreferrer" aria-label="Pedir TB-500 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/5452600e947e9a3c.jpg" alt="TB-500 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">TB-500 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 185,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20TB-500%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir TB-500 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/7dd0d67ffffcd0fa.jpg" alt="TB-500 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">TB-500 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 280,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20TB-500%20%2B%20BPC-157%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir TB-500 + BPC-157 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0d00e3f51df5157d.jpg" alt="TB-500 + BPC-157 10mg" loading="lazy" width="1024" height="1024" />
            <span className="absolute left-3 top-3">
              <span className={"inline-flex items-center gap-1.5 rounded-full \x62g-highlight-soft px-3 py-1 text-xs font-semibold text-highlight"}>Mais vendido</span>
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">TB-500 + BPC-157 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 327,75 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20KPV%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir KPV 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/6088525f8c3f0b2d.jpg" alt="KPV 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">KPV 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 142,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20KLOW%2080mg." target="_blank" rel="noreferrer" aria-label="Pedir KLOW 80mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/56495ed255cae660.jpg" alt="KLOW 80mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">KLOW 80mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 332,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20PEG-MGF%202mg." target="_blank" rel="noreferrer" aria-label="Pedir PEG-MGF 2mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/803b61fb95aa5537.jpg" alt="PEG-MGF 2mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">PEG-MGF 2mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 171,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20ACE-031%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir ACE-031 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/83d375bba98a716d.jpg" alt="ACE-031 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">ACE-031 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 104,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20VIP%205mg." target="_blank" rel="noreferrer" aria-label="Pedir VIP 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/1e49db4e3418f9a0.jpg" alt="VIP 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Recuperação &amp; Articulações</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">VIP 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 128,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20CJC-1295%20sem%20DAC%205mg." target="_blank" rel="noreferrer" aria-label="Pedir CJC-1295 sem DAC 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/7fca8cb2fbd6e0db.jpg" alt="CJC-1295 sem DAC 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">CJC-1295 sem DAC 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 193,80 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20CJC-1295%20sem%20DAC%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir CJC-1295 sem DAC 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/6d378e0994a5d26a.jpg" alt="CJC-1295 sem DAC 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">CJC-1295 sem DAC 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 291,65 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20CJC-1295%20sem%20DAC%205mg%20%2B%20Ipamorelin%205mg." target="_blank" rel="noreferrer" aria-label="Pedir CJC-1295 sem DAC 5mg + Ipamorelin 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/e2dd5f107f4b8f5d.jpg" alt="CJC-1295 sem DAC 5mg + Ipamorelin 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">CJC-1295 sem DAC 5mg + Ipamorelin 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 285,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Ipamorelin%205mg." target="_blank" rel="noreferrer" aria-label="Pedir Ipamorelin 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/bee834c2cc442e4c.jpg" alt="Ipamorelin 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Ipamorelin 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 91,20 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Ipamorelin%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Ipamorelin 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/45e563f3630a07c7.jpg" alt="Ipamorelin 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Ipamorelin 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 151,05 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20GHRP-6%205mg." target="_blank" rel="noreferrer" aria-label="Pedir GHRP-6 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/61201b989e2be8c5.jpg" alt="GHRP-6 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">GHRP-6 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 108,30 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20GHRP-6%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir GHRP-6 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/567abcd4941df34a.jpg" alt="GHRP-6 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">GHRP-6 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 118,75 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Tesamorelin%205mg." target="_blank" rel="noreferrer" aria-label="Pedir Tesamorelin 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/226875243f688dc9.jpg" alt="Tesamorelin 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Tesamorelin 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 210,90 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Tesamorelin%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Tesamorelin 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/da2ac09d5b62546f.jpg" alt="Tesamorelin 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Tesamorelin 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 376,20 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Tesamorelin%2015mg." target="_blank" rel="noreferrer" aria-label="Pedir Tesamorelin 15mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/4b08d92931b89892.jpg" alt="Tesamorelin 15mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Tesamorelin 15mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 430,35 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Sermorelin%205mg." target="_blank" rel="noreferrer" aria-label="Pedir Sermorelin 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/31f2f286d8e96a27.jpg" alt="Sermorelin 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Sermorelin 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 128,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20IGF-1%20LR3%200%2C1mg." target="_blank" rel="noreferrer" aria-label="Pedir IGF-1 LR3 0,1mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/26848909357c6639.jpg" alt="IGF-1 LR3 0,1mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">IGF-1 LR3 0,1mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 99,75 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20IGF-1%20LR3%201mg." target="_blank" rel="noreferrer" aria-label="Pedir IGF-1 LR3 1mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/7c55805b3c7a4107.jpg" alt="IGF-1 LR3 1mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">IGF-1 LR3 1mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 391,40 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20191AA%2010UI." target="_blank" rel="noreferrer" aria-label="Pedir HGH 191AA 10UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/6cb6f6373d6cab38.jpg" alt="HGH 191AA 10UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH 191AA 10UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 104,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20191AA%2012UI." target="_blank" rel="noreferrer" aria-label="Pedir HGH 191AA 12UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/85f61ccd209836fd.jpg" alt="HGH 191AA 12UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH 191AA 12UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 123,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20191AA%2015UI." target="_blank" rel="noreferrer" aria-label="Pedir HGH 191AA 15UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/5e3b47527260ca56.jpg" alt="HGH 191AA 15UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH 191AA 15UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 142,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20191AA%2024UI." target="_blank" rel="noreferrer" aria-label="Pedir HGH 191AA 24UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/c6a7162d7b04558f.jpg" alt="HGH 191AA 24UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH 191AA 24UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 161,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HGH%20191AA%2036UI." target="_blank" rel="noreferrer" aria-label="Pedir HGH 191AA 36UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/f4956a9b2b31537b.jpg" alt="HGH 191AA 36UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HGH 191AA 36UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 199,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20HCG%205000UI." target="_blank" rel="noreferrer" aria-label="Pedir HCG 5000UI pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/052664be300c9a46.jpg" alt="HCG 5000UI" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">HCG 5000UI</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 161,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Kisspeptin%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Kisspeptin 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/358e46c935a93f4a.jpg" alt="Kisspeptin 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Hormônio do Crescimento</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Kisspeptin 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 142,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Epithalon%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Epithalon 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/b0b924cb97272be3.jpg" alt="Epithalon 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Epithalon 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 76,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Epithalon%2050mg." target="_blank" rel="noreferrer" aria-label="Pedir Epithalon 50mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/a16e79ddc03c8717.jpg" alt="Epithalon 50mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Epithalon 50mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 233,70 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Epithalon%20100mg." target="_blank" rel="noreferrer" aria-label="Pedir Epithalon 100mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/b1985aa503ea53f1.jpg" alt="Epithalon 100mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Epithalon 100mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 384,75 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20MOTS-C%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir MOTS-C 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/ab5e95c047591724.jpg" alt="MOTS-C 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">MOTS-C 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 142,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20MOTS-C%2020mg." target="_blank" rel="noreferrer" aria-label="Pedir MOTS-C 20mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/5c292f6e791fd0b2.jpg" alt="MOTS-C 20mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">MOTS-C 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 259,35 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20MOTS-C%2040mg." target="_blank" rel="noreferrer" aria-label="Pedir MOTS-C 40mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/8ffa76a1e6d85c52.jpg" alt="MOTS-C 40mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">MOTS-C 40mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 334,40 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20SS-31%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir SS-31 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/ba0e7f3ea03a59c4.jpg" alt="SS-31 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">SS-31 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 222,30 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20SS-31%2050mg." target="_blank" rel="noreferrer" aria-label="Pedir SS-31 50mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/29867e81dd539a77.jpg" alt="SS-31 50mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">SS-31 50mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 465,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20NAD%2B%20100mg." target="_blank" rel="noreferrer" aria-label="Pedir NAD+ 100mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0901e7c3f5df2766.jpg" alt="NAD+ 100mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">NAD+ 100mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 71,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20NAD%2B%20500mg." target="_blank" rel="noreferrer" aria-label="Pedir NAD+ 500mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/fb309de4d0c21392.jpg" alt="NAD+ 500mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">NAD+ 500mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 91,20 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20NAD%2B%201000mg." target="_blank" rel="noreferrer" aria-label="Pedir NAD+ 1000mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/7d5040c10452abcf.jpg" alt="NAD+ 1000mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">NAD+ 1000mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 116,85 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Cardiogen%2020mg." target="_blank" rel="noreferrer" aria-label="Pedir Cardiogen 20mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/39e49dd11b406fd7.jpg" alt="Cardiogen 20mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Cardiogen 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 147,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Cortagen%2020mg." target="_blank" rel="noreferrer" aria-label="Pedir Cortagen 20mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/cb69aed0d93a1a83.jpg" alt="Cortagen 20mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Cortagen 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 147,25 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Matrixyl%2030mg." target="_blank" rel="noreferrer" aria-label="Pedir Matrixyl 30mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/f13b2a1320725887.jpg" alt="Matrixyl 30mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Longevidade &amp; Energia</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Matrixyl 30mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 66,50 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Selank%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Selank 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/a72a5748d733d54d.jpg" alt="Selank 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Selank 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 114,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Semax%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir Semax 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/9d48f7959af31cc9.jpg" alt="Semax 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Semax 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 114,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Semax%20%2B%20Selank%2020mg." target="_blank" rel="noreferrer" aria-label="Pedir Semax + Selank 20mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/0808aa9a63c8f318.jpg" alt="Semax + Selank 20mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Semax + Selank 20mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 152,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Adamax%205mg." target="_blank" rel="noreferrer" aria-label="Pedir Adamax 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/6cad19084f4dc120.jpg" alt="Adamax 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Adamax 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 114,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20Cerebrolysin%2060mg." target="_blank" rel="noreferrer" aria-label="Pedir Cerebrolysin 60mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/b6856b5ec91d5c81.jpg" alt="Cerebrolysin 60mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">Cerebrolysin 60mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 190,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20DSIP%202mg." target="_blank" rel="noreferrer" aria-label="Pedir DSIP 2mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/697ee0f7d3698b46.jpg" alt="DSIP 2mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">DSIP 2mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 76,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20PE-22-28%205mg." target="_blank" rel="noreferrer" aria-label="Pedir PE-22-28 5mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/86a6b5eeb56b3ade.jpg" alt="PE-22-28 5mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">PE-22-28 5mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 95,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
        <a className="group card-surface card-hover flex flex-col overflow-hidden" href="https://wa.me/5511943181553?text=Ol%C3%A1%21%20Quero%20fazer%20um%20pedido%20de%20PT-141%2010mg." target="_blank" rel="noreferrer" aria-label="Pedir PT-141 10mg pelo WhatsApp">
          <div className="relative aspect-square product-bg">
            <img className={"h-full w-full object-cover transition-transform duration-500 \x67roup-hover:\x73cale-[\x31.\x303]"} src="/site-assets/698feb59250ba120.jpg" alt="PT-141 10mg" loading="lazy" width="1024" height="1024" />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-medium text-muted-foreground">Cognição &amp; Bem-estar</p>
            <h3 className="mt-1 text-base font-semibold text-foreground">PT-141 10mg</h3>
            <p className="mt-2 font-display text-lg font-bold text-primary">R$ 114,00 <span className="text-xs font-medium text-muted-foreground">no PIX</span></p>
            <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-highlight">Comprar <svg className={"h-4 w-4 transition-transform \x67roup-hover:\x74ranslate-x-1"} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></span>
          </div>
        </a>
      </div>
    </section>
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
              <a className="transition-colors hover:text-primary-foreground" aria-current="page" href="#">Catálogo</a>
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
