export const locales = ["en", "ar"] as const;
export type Lang = (typeof locales)[number];

/** Prefix an English path for the given language: ("ar", "/shop") -> "/ar/shop". */
export function localePath(lang: Lang, path: string) {
  if (lang === "en") return path;
  return path === "/" ? "/ar" : `/ar${path}`;
}

/** Lang of a pathname, and the same page in the other language. */
export function langFromPath(pathname: string): Lang {
  return pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "en";
}

export function switchLangPath(pathname: string) {
  if (langFromPath(pathname) === "ar") return pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
  return localePath("ar", pathname);
}

export function formatMoney(lang: Lang, value: number) {
  const amount = Math.round(value).toLocaleString("en-JO");
  return lang === "ar" ? `${amount} دينار` : `${amount} JOD`;
}
