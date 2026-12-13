import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MobileNavigation } from "./mobile-navigation";

afterEach(cleanup);
describe("Mobile navigation", () => {
  it("opens an accessible dialog and closes with its close button", async () => {
    render(<MobileNavigation>{() => <a href="/sobre">Sobre</a>}</MobileNavigation>);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const dialog = screen.getByRole("dialog", { name: "Menu de navegação" });
    expect(within(dialog).getByRole("link", { name: "Sobre" })).toBeVisible();
    fireEvent.click(within(dialog).getByRole("button", { name: "Fechar menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
  it("dismisses by Escape and restores focus to the trigger", async () => {
    render(<MobileNavigation>{() => <button>Conteúdo</button>}</MobileNavigation>);
    const trigger = screen.getByRole("button", { name: "Abrir menu" });
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
