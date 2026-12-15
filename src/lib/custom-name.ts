/**
 * Custom name necklace: shared by the builder (browser), the cart and the order API (server),
 * so the customer sees exactly the price the server charges.
 * Weights and fees are estimates for a typical cut-out name pendant; tune them here.
 */
export const customNameConfig = {
  minLetters: 2,
  maxLetters: 12,
  pendantBaseGrams: 1.0,
  gramsPerLetter: 0.32,
  chainGrams: { 40: 1.5, 45: 1.7, 50: 1.9 } as Record<number, number>,
  makingFeeBase: 25,
  makingFeePerLetter: 2
};

export const customNameKarats = ["21K", "18K"] as const;
export const customNameFonts = ["script", "classic", "modern"] as const;
export const customNameLengths = [40, 45, 50] as const;

export type CustomKarat = (typeof customNameKarats)[number];
export type CustomFont = (typeof customNameFonts)[number];
export type CustomNameSpec = { name: string; karat: CustomKarat; font: CustomFont; length: number };
/** Gold price per gram in JOD for each karat, including the shop premium (as charged on products). */
export type CustomRates = { "21K": number; "18K": number };

/** Latin and Arabic typeface for each style. */
export const customFontFamilies: Record<CustomFont, { latin: string; arabic: string }> = {
  script: { latin: "'Great Vibes', cursive", arabic: "'Aref Ruqaa', serif" },
  classic: { latin: "'Cormorant Garamond', serif", arabic: "'Noto Naskh Arabic', serif" },
  modern: { latin: "'Jost', sans-serif", arabic: "'Reem Kufi', sans-serif" }
};

export const CUSTOM_PREFIX = "custom-name|";
const NAME_PATTERN = /^[\p{Script=Latin}\p{Script=Arabic} ]+$/u;

export function isArabicText(value: string) {
  return /\p{Script=Arabic}/u.test(value);
}

export function cleanName(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function letterCount(name: string) {
  return cleanName(name).replace(/ /g, "").length;
}

export function validateName(name: string): "ok" | "short" | "long" | "chars" {
  const clean = cleanName(name);
  if (clean && !NAME_PATTERN.test(clean)) return "chars";
  const letters = letterCount(clean);
  if (letters < customNameConfig.minLetters) return "short";
  if (letters > customNameConfig.maxLetters) return "long";
  // Mixing scripts in one pendant cannot be cut cleanly.
  if (isArabicText(clean) && /\p{Script=Latin}/u.test(clean)) return "chars";
  return "ok";
}

export function estimateWeight(spec: CustomNameSpec) {
  const c = customNameConfig;
  const grams = c.pendantBaseGrams + c.gramsPerLetter * letterCount(spec.name) + (c.chainGrams[spec.length] ?? c.chainGrams[45]);
  return Math.round(grams * 10) / 10;
}

export function customNamePrice(spec: CustomNameSpec, rates: CustomRates) {
  const weight = estimateWeight(spec);
  const gold = rates[spec.karat] * weight;
  const making = customNameConfig.makingFeeBase + customNameConfig.makingFeePerLetter * letterCount(spec.name);
  return { weight, gold: Math.round(gold), making, total: Math.max(1, Math.round(gold + making)) };
}

export function encodeCustomId(spec: CustomNameSpec) {
  return `${CUSTOM_PREFIX}${spec.karat}|${spec.font}|${spec.length}|${encodeURIComponent(cleanName(spec.name))}`;
}

/** Parses and validates a cart/order id; returns null for anything not buildable. */
export function decodeCustomId(id: string): CustomNameSpec | null {
  if (!id.startsWith(CUSTOM_PREFIX)) return null;
  const [karat, font, length, encoded] = id.slice(CUSTOM_PREFIX.length).split("|");
  let name = "";
  try {
    name = cleanName(decodeURIComponent(encoded || ""));
  } catch {
    return null;
  }
  const spec = { name, karat, font, length: Number(length) } as CustomNameSpec;
  if (!(customNameKarats as readonly string[]).includes(karat)) return null;
  if (!(customNameFonts as readonly string[]).includes(font)) return null;
  if (!(customNameLengths as readonly number[]).includes(spec.length)) return null;
  if (validateName(name) !== "ok") return null;
  return spec;
}
