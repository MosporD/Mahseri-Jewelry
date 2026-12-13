import { ar } from "./ar";
import { en, type Dict } from "./en";
import { localePath, type Lang } from "./config";

export * from "./config";
export type { Dict };

const dictionaries: Record<Lang, Dict> = { en, ar };

export function getDict(lang: Lang): Dict {
  return dictionaries[lang];
}

/** Translate a catalogue value (category, material, city) with an English fallback. */
export function label(map: Record<string, string>, value: string) {
  return map[value] || value;
}

/** Title plus canonical and hreflang links for a page that exists in both languages. */
export function pageMetadata(lang: Lang, path: string, title?: string) {
  const t = getDict(lang);
  return {
    ...(title ? { title } : { title: { absolute: t.meta.siteName } }),
    description: t.meta.description,
    alternates: {
      canonical: localePath(lang, path),
      languages: { en: path, ar: localePath("ar", path) }
    }
  };
}

/** Product text in the visitor's language, falling back to English when no Arabic is entered. */
export function productName(product: { name: string; name_ar?: string | null }, lang: Lang) {
  return (lang === "ar" && product.name_ar?.trim()) || product.name;
}

export function productDescription(product: { description?: string | null; description_ar?: string | null }, lang: Lang) {
  return (lang === "ar" && product.description_ar?.trim()) || product.description || "";
}
