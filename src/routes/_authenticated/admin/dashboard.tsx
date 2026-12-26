import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminAccessBoundary } from "@/components/admin-access-boundary";
import { AdminNavigation } from "@/components/admin-navigation";
import { Dashboard } from "@/components/dashboard";
import { checkoutHead } from "@/lib/octa-cart";

export const Route = createFileRoute("/_authenticated/admin/dashboard")({
  head: () => checkoutHead("Painel administrativo","Indicadores da homologação OCTA Labs"),
  component: AdminHome,
});

function AdminHome(){
  return <main className="min-h-screen bg-slate-950 text-slate-100">
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between border-b border-slate-800 pb-5">
        <strong className="tracking-widest">OCTA LABS</strong>
        <Link to="/auth" className="text-sm underline">Minha conta</Link>
      </header>
      <AdminAccessBoundary>
        <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <aside><AdminNavigation current="dashboard"/></aside>
          <Dashboard/>
        </div>
      </AdminAccessBoundary>
    </div>
  </main>;
}
