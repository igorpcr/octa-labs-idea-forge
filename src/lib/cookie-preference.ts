export type CookiePreference = "all" | "essential";
const key = "cookie-consent";
type PreferenceStorage = Pick<Storage, "getItem" | "setItem">;

/** Storage may be disabled or full. An unavailable preference must not crash the page. */
export function readCookiePreference(storage: () => PreferenceStorage): CookiePreference | null {
  try {
    const value = storage().getItem(key);
    return value === "all" || value === "essential" ? value : null;
  } catch {
    return null;
  }
}

export function saveCookiePreference(storage: () => PreferenceStorage, value: CookiePreference): boolean {
  try {
    storage().setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
