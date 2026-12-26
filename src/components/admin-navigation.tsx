import { Link } from "@tanstack/react-router";

type AdminArea = "dashboard" | "blackpix" | "demo";

/** Render only within an authorized administration boundary. */
export function AdminNavigation({ current }: { current?: AdminArea }) {
  const links = [
    { area: "dashboard", to: "/admin/dashboard", name: "Visão geral" },
    { area: "blackpix", to: "/admin/blackpix", name: "Diagnóstico BlackPix" },
    { area: "demo", to: "/admin/checkout-homologacao", name: "Homologação demonstrativa" },
  ] as const;
  return <nav aria-label="Administração OCTA" className="flex flex-wrap gap-2">
    {links.map(link => <Link key={link.area} to={link.to} aria-current={current === link.area ? "page" : undefined}
      className={`inline-flex min-h-11 items-center rounded-md border px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${current === link.area ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
      {link.name}
    </Link>)}
  </nav>;
}
