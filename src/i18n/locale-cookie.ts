export function applyDocumentLocale(locale: "id" | "en"): void {
  document.documentElement.lang = locale;
  document.cookie = `flowt-locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new Event("flowt:locale-change"));
}
