import { Fragment, type ReactNode } from "react";

/** Unmount private in-memory content every time the active account changes. */
export function SessionScope({ accountId, children }: { accountId: string | null; children: ReactNode }) {
  return <Fragment key={accountId === null ? "anonymous" : "account:" + accountId}>{children}</Fragment>;
}
