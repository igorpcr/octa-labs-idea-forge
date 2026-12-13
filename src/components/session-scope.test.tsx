import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SessionScope } from "./session-scope";

afterEach(cleanup);
function PrivateDraft() {
  const [draft, setDraft] = useState("");
  return <input aria-label="Rascunho" value={draft} onChange={event => setDraft(event.target.value)} />;
}

describe("In-memory account isolation", () => {
  it("preserves a draft only for the same account and resets on switch and logout", () => {
    const view = render(<SessionScope accountId="first"><PrivateDraft /></SessionScope>);
    fireEvent.change(screen.getByLabelText("Rascunho"), { target: { value: "private" } });
    view.rerender(<SessionScope accountId="first"><PrivateDraft /></SessionScope>);
    expect(screen.getByLabelText("Rascunho")).toHaveValue("private");
    view.rerender(<SessionScope accountId="second"><PrivateDraft /></SessionScope>);
    expect(screen.getByLabelText("Rascunho")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Rascunho"), { target: { value: "second draft" } });
    view.rerender(<SessionScope accountId={null}><PrivateDraft /></SessionScope>);
    expect(screen.getByLabelText("Rascunho")).toHaveValue("");
    view.rerender(<SessionScope accountId="first"><PrivateDraft /></SessionScope>);
    expect(screen.getByLabelText("Rascunho")).toHaveValue("");
  });
});
