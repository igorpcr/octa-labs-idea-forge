import type { ReactNode } from "react";
import { ImportedFooter, ImportedHeader } from "@/routes/index";
import capturedCSS from "@/styles/site.css?raw";

type OctaInfoPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export function OctaInfoPage({ eyebrow, title, intro, children }: OctaInfoPageProps) {
  return (
    <>
      <style>{capturedCSS}</style>
      <ImportedHeader />
      <main className="container-x py-14 md:py-20">
        <header className="max-w-3xl border-b border-border pb-10">
          <p className="text-sm font-semibold uppercase text-highlight">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-foreground md:text-5xl">{title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{intro}</p>
        </header>
        {children}
      </main>
      <ImportedFooter />
    </>
  );
}
