// Keep sessions on the current origin. Never relay them to a parent frame.
export function brokeredPreviewStorage(): Storage | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const storage = window.localStorage;
    storage.getItem("__octa_storage_probe__");
    return storage;
  } catch {
    return undefined;
  }
}
