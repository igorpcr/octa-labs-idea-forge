import { useEffect, useState, type ReactNode, type MouseEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";

/** A modal navigation drawer: focus containment, Escape, scroll lock and focus return. */
export function MobileNavigation({ children }: { children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (desktop.matches) setOpen(false); };
    onResize();
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, [open]);
  function closeOnLink(event: MouseEvent<HTMLElement>) {
    if (!event.defaultPrevented && event.target instanceof Element && event.target.closest("a[href]")) close();
  }
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="shrink-0 rounded-lg p-2 text-primary lg:hidden" aria-label="Abrir menu">
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 lg:hidden" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-[60] flex h-dvh w-[85%] max-w-sm flex-col overflow-y-auto overscroll-contain bg-card shadow-xl lg:hidden">
          <Dialog.Title className="sr-only">Menu de navegação</Dialog.Title>
          <div className="flex h-[72px] shrink-0 items-center justify-between border-b px-6">
            <span className="flex items-center gap-2.5">
              <img className="h-9 w-9 object-contain" src="/site-assets/652a01c8780ff967.png" alt="" width="40" height="40" />
              <span className="leading-none">
                <span className="block font-display text-[19px] font-extrabold tracking-[0.06em] text-foreground">OCTA</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.42em] text-muted-foreground">Labs</span>
              </span>
            </span>
            <Dialog.Close asChild>
              <button type="button" className="rounded-lg p-2 text-primary" aria-label="Fechar menu"><X className="h-6 w-6" aria-hidden="true" /></button>
            </Dialog.Close>
          </div>
          <nav className="flex flex-col gap-1 px-6 py-6" aria-label="Menu móvel" onClick={closeOnLink}>
            {children(close)}
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
