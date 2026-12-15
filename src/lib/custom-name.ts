import { buildBreakdown, type PriceBreakdown } from "./fees";
import { DESIGN_CODE_PATTERN, findDesign } from "@/src/content/name-designs";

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
  /** Chain weight in grams at 45 cm; scaled by length. */
  chainGrams45: { cable: 1.7, box: 2.0, singapore: 2.1, figaro: 2.3, rope: 2.5 } as Record<string, number>,
  /** Design fee when we recreate a design from the customer's photo (replaces the ornate fee). */
  designFeeFromPhoto: 15,
  /** Silver pieces carry lower manufacturing, labour and finishing fees. */
  silverFeeFactor: 0.6,
  /** Manufacturing costs in JOD (the gold premium is added on top, see fees.ts). */
  manufacturingFee: 15,
  laborFeePerLetter: 2,
  finishingFee: 5,
  designFeeOrnate: 5,
  /** Design fee for a design picked from the workshop catalogue (one shared fee for now). */
  designFeeCatalogue: 5,
  /** The customer types the grams: at least minGrams, at most maxGramsFactor × our standard weight. */
  minGrams: 2,
  maxGramsFactor: 3,
  /** Old cart ids used named weights; map them onto grams. */
  legacyWeightFactors: { light: 0.75, classic: 1, heavy: 1.45 } as Record<string, number>
};

/** Metal choices: 21K or 18K gold, or 925 sterling silver. */
export const customNameKarats = ["21K", "18K", "925"] as const;
export const customNameFonts = ["ornate", "script", "classic", "modern"] as const;
export const customNameChains = ["cable", "box", "singapore", "figaro", "rope"] as const;
export const customNameLengths = [40, 45, 50] as const;

export type CustomKarat = (typeof customNameKarats)[number];
export type CustomFont = (typeof customNameFonts)[number];
export type CustomChain = (typeof customNameChains)[number];
export type CustomNameSpec = {
  name: string;
  karat: CustomKarat;
  font: CustomFont;
  length: number;
  chain: CustomChain;
  /** Total grams the customer asked for (pendant + chain). */
  grams: number;
  /** Reference code of a design photo the customer uploaded ("make it like this"). */
  ref?: string;
  /** Code of a design picked from the workshop catalogue (src/content/name-designs.ts). */
  design?: string;
};
/** Market metal price per gram in JOD for each choice (premium and fees come from fees.ts). */
export type CustomRates = { "21K": number; "18K": number; "925": number };

/** Latin and Arabic typeface for each style. */
export const customFontFamilies: Record<CustomFont, { latin: string; arabic: string }> = {
  ornate: { latin: "'Pinyon Script', 'Great Vibes', cursive", arabic: "'Aref Ruqaa', serif" },
  script: { latin: "'Great Vibes', cursive", arabic: "'Aref Ruqaa', serif" },
  classic: { latin: "'Cormorant Garamond', serif", arabic: "'Noto Naskh Arabic', serif" },
  modern: { latin: "'Jost', sans-serif", arabic: "'Reem Kufi', sans-serif" }
};

export const CUSTOM_PREFIX = "custom-name|";
export const REF_PATTERN = /^MJD-[A-Z0-9]{6}$/;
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

type WeightBasis = Pick<CustomNameSpec, "name" | "chain" | "length">;

/** Standard weight for this name, chain and length: our usual pendant thickness. */
export function standardGrams(spec: WeightBasis) {
  const c = customNameConfig;
  const chain = (c.chainGrams45[spec.chain] ?? c.chainGrams45.cable) * (spec.length / 45);
  const grams = c.pendantBaseGrams + c.gramsPerLetter * letterCount(spec.name) + chain;
  return Math.round(grams * 10) / 10;
}

/** Lightest and heaviest piece the workshop will make for this name. */
export function gramsRange(spec: WeightBasis) {
  const c = customNameConfig;
  const standard = standardGrams(spec);
  return {
    min: c.minGrams,
    max: Math.floor(standard * c.maxGramsFactor * 10) / 10,
    standard
  };
}

export function clampGrams(grams: number, spec: WeightBasis) {
  const { min, max } = gramsRange(spec);
  return Math.round(Math.min(Math.max(grams, min), max) * 10) / 10;
}

export function customNamePrice(spec: CustomNameSpec, rates: CustomRates): PriceBreakdown {
  const c = customNameConfig;
  const silver = spec.karat === "925";
  const factor = silver ? c.silverFeeFactor : 1;
  return buildBreakdown(clampGrams(spec.grams, spec), rates[spec.karat], silver, {
    manufacturing: c.manufacturingFee * factor,
    labor: c.laborFeePerLetter * letterCount(spec.name) * factor,
    design: spec.design
      ? findDesign(spec.design)?.designFee ?? c.designFeeCatalogue
      : spec.ref
        ? c.designFeeFromPhoto
        : spec.font === "ornate"
          ? c.designFeeOrnate
          : 0,
    finishing: c.finishingFee * factor
  });
}

export function encodeCustomId(spec: CustomNameSpec) {
  return `${CUSTOM_PREFIX}${spec.karat}|${spec.font}|${spec.length}|${spec.chain}|${spec.grams.toFixed(1)}|${spec.design || spec.ref || ""}|${encodeURIComponent(cleanName(spec.name))}`;
}

/** Parses and validates a cart/order id; returns null for anything not buildable. */
export function decodeCustomId(id: string): CustomNameSpec | null {
  if (!id.startsWith(CUSTOM_PREFIX)) return null;
  const parts = id.slice(CUSTOM_PREFIX.length).split("|");
  // Older ids (before the weight choice) have six parts and mean the standard weight.
  if (parts.length === 6) parts.splice(4, 0, "classic");
  const [karat, font, length, chain, weight, ref, encoded] = parts;
  let name = "";
  try {
    name = cleanName(decodeURIComponent(encoded || ""));
  } catch {
    return null;
  }
  const isDesign = Boolean(ref && DESIGN_CODE_PATTERN.test(ref));
  const spec = {
    name, karat, font, length: Number(length), chain, grams: 0,
    ...(ref ? (isDesign ? { design: ref } : { ref }) : {})
  } as CustomNameSpec;
  if (ref && !isDesign && !REF_PATTERN.test(ref)) return null;
  if (isDesign && !findDesign(ref)) return null;
  if (!(customNameChains as readonly string[]).includes(chain)) return null;
  if (!(customNameKarats as readonly string[]).includes(karat)) return null;
  const legacy = customNameConfig.legacyWeightFactors[weight];
  const grams = legacy ? standardGrams(spec) * legacy : Number(weight);
  if (!Number.isFinite(grams) || grams <= 0) return null;
  spec.grams = clampGrams(grams, spec);
  if (!(customNameFonts as readonly string[]).includes(font)) return null;
  if (!(customNameLengths as readonly number[]).includes(spec.length)) return null;
  if (validateName(name) !== "ok") return null;
  return spec;
}
