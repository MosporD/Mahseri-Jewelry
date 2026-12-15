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

/**
 * Title, description, canonical, hreflang (en / ar / x-default) and Open Graph locale
 * for a page that exists in both languages. Arabic pages get an Arabic title suffix.
 */
export function seoMetadata(
  lang: Lang,
  path: string,
  { title, description, images }: { title?: string; description?: string; images?: string[] } = {}
) {
  const t = getDict(lang);
  const fullTitle = title ? `${title} | ${t.meta.siteName}` : t.meta.siteName;
  const desc = description || t.meta.description;
  return {
    title: { absolute: fullTitle },
    description: desc,
    alternates: {
      canonical: localePath(lang, path),
      languages: { en: path, ar: localePath("ar", path), "x-default": path }
    },
    openGraph: {
      title: fullTitle,
      description: desc,
      siteName: t.meta.siteName,
      locale: lang === "ar" ? "ar_JO" : "en_JO",
      alternateLocale: lang === "ar" ? "en_JO" : "ar_JO",
      url: localePath(lang, path),
      type: "website" as const,
      ...(images?.length ? { images } : {})
    }
  };
}

export function pageMetadata(lang: Lang, path: string, title?: string) {
  return seoMetadata(lang, path, { title });
}

/** Product text in the visitor's language, falling back to English when no Arabic is entered. */
export function productName(product: { name: string; name_ar?: string | null }, lang: Lang) {
  return (lang === "ar" && product.name_ar?.trim()) || product.name;
}

export function productDescription(product: { description?: string | null; description_ar?: string | null }, lang: Lang) {
  return (lang === "ar" && product.description_ar?.trim()) || product.description || "";
}
