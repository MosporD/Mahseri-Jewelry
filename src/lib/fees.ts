/**
 * How a price is built, shared by product pages, the name builder, the cart and the order API.
 * price = metal at market rate + manufacturing costs, where manufacturing costs =
 * gold premium + manufacturing fee + labour fee + design fee + finishing & hallmark fee.
 */
export const FEE_KEYS = ["premium", "manufacturing", "labor", "design", "finishing"] as const;
export type FeeKey = (typeof FEE_KEYS)[number];
export type FeeLines = Record<FeeKey, number>;

export type PriceBreakdown = {
  weight: number;
  /** Market price per gram for this metal (no premium). */
  rate: number;
  metal: number;
  fees: FeeLines;
  manufacturingTotal: number;
  total: number;
};

/** Shop premium over the market metal price. */
export const metalPremium = {
  goldFactor: 0.085, // +8.5% on the gold value
  silverPerGram: 7 // JOD per gram of 925 silver
};

/** Rounds each line, then makes the total exactly the sum the customer sees. */
export function buildBreakdown(weight: number, rate: number, isSilver: boolean, fees: Omit<FeeLines, "premium">): PriceBreakdown {
  const metal = Math.round(rate * weight);
  const premium = Math.round(isSilver ? metalPremium.silverPerGram * weight : rate * weight * metalPremium.goldFactor);
  const lines: FeeLines = {
    premium,
    manufacturing: Math.round(fees.manufacturing),
    labor: Math.round(fees.labor),
    design: Math.round(fees.design),
    finishing: Math.round(fees.finishing)
  };
  const manufacturingTotal = FEE_KEYS.reduce((sum, key) => sum + lines[key], 0);
  return { weight, rate, metal, fees: lines, manufacturingTotal, total: Math.max(1, metal + manufacturingTotal) };
}

/** Per-product fee fields; falls back to the single legacy making_fee as the manufacturing fee. */
export function productFees(product: {
  making_fee?: number | null;
  makingFee?: number | null;
  manufacturing_fee?: number | null;
  labor_fee?: number | null;
  design_fee?: number | null;
  finishing_fee?: number | null;
}): Omit<FeeLines, "premium"> {
  const split = {
    manufacturing: Number(product.manufacturing_fee) || 0,
    labor: Number(product.labor_fee) || 0,
    design: Number(product.design_fee) || 0,
    finishing: Number(product.finishing_fee) || 0
  };
  if (split.manufacturing + split.labor + split.design + split.finishing > 0) return split;
  return { manufacturing: Number(product.making_fee ?? product.makingFee ?? 0) || 0, labor: 0, design: 0, finishing: 0 };
}
