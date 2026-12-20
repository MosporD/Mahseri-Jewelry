import "server-only";
import type { MetalSpot, Product } from "./types";
import { buildBreakdown, productFees, type PriceBreakdown } from "./fees";

export const pricingConfig = {
  usdToJod: 0.71,
  gramsPerTroyOunce: 31.1034768,
  premiumGold: 1.085,
  premiumSilver: 7,
  goldSpotAddUsd: 30,
  bounds: {
    xau: { min: 800, max: 15000 },
    xag: { min: 5, max: 500 }
  }
};

/** Share of pure gold by karat, applied to the 24K per-gram price. */
export const karatFactor = { "24K": 1, "21K": 0.885, "18K": 0.76 } as const;

function perGramJod(usdPerOunce: number) {
  return (usdPerOunce / pricingConfig.gramsPerTroyOunce) * pricingConfig.usdToJod;
}

function validUsdOz(metal: "xau" | "xag", value: unknown) {
  const n = Number(value);
  if (!(n > 0)) return 0;
  const bounds = pricingConfig.bounds[metal];
  if (n < bounds.min || n > bounds.max) return 0;
  return n;
}

async function fetchJson(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 20 * 60 }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchQuotes() {
  const sources = [
    async () => {
      const [gold, silver] = await Promise.all([
        fetchJson("https://api.gold-api.com/price/XAU"),
        fetchJson("https://api.gold-api.com/price/XAG")
      ]);
      return {
        name: "gold-api.com",
        xau: validUsdOz("xau", gold?.price),
        xag: validUsdOz("xag", silver?.price)
      };
    },
    async () => {
      const [gold, silver] = await Promise.all([
        fetchJson("https://api.coinbase.com/v2/prices/XAU-USD/spot"),
        fetchJson("https://api.coinbase.com/v2/prices/XAG-USD/spot")
      ]);
      return {
        name: "Coinbase",
        xau: validUsdOz("xau", gold?.data?.amount),
        xag: validUsdOz("xag", silver?.data?.amount)
      };
    },
    async () => {
      const data = await fetchJson("https://mintedmetal.com/api/prices.json");
      return {
        name: "Minted Metal (LBMA)",
        xau: validUsdOz("xau", data?.metals?.gold?.price),
        xag: validUsdOz("xag", data?.metals?.silver?.price)
      };
    }
  ];

  const settled = await Promise.allSettled(sources.map((source) => source()));
  return settled
    .filter((result): result is PromiseFulfilledResult<{ name: string; xau: number; xag: number }> => {
      return result.status === "fulfilled";
    })
    .map((result) => result.value)
    .filter((quote) => quote.xau > 0 || quote.xag > 0);
}

// Cloudflare Workers has no Next data cache configured, so keep the last good quote in
// memory per isolate. This stops every page view from calling three price APIs.
const SPOT_TTL_MS = 10 * 60 * 1000;
let spotMemo: { value: MetalSpot; at: number } | null = null;
let spotInflight: Promise<MetalSpot> | null = null;

export async function getMetalSpot(): Promise<MetalSpot> {
  if (spotMemo && Date.now() - spotMemo.at < SPOT_TTL_MS) return spotMemo.value;
  if (!spotInflight) {
    spotInflight = fetchMetalSpot()
      .then((value) => {
        spotMemo = { value, at: Date.now() };
        return value;
      })
      .catch((error) => {
        // A stale quote (under 6 hours) beats no price at all.
        if (spotMemo && Date.now() - spotMemo.at < 6 * 60 * 60 * 1000) return spotMemo.value;
        throw error;
      })
      .finally(() => {
        spotInflight = null;
      });
  }
  return spotInflight;
}

async function fetchMetalSpot(): Promise<MetalSpot> {
  const quotes = await fetchQuotes();
  const picked = quotes.reduce(
    (acc, quote) => {
      if (quote.xau > acc.xau) {
        acc.xau = quote.xau;
        acc.xauSource = quote.name;
      }
      if (quote.xag > acc.xag) {
        acc.xag = quote.xag;
        acc.xagSource = quote.name;
      }
      return acc;
    },
    { xau: 0, xag: 0, xauSource: "", xagSource: "" }
  );

  if (!(picked.xau > 0) || !(picked.xag > 0)) {
    throw new Error("No valid metal spot quotes responded.");
  }

  const xauUsd = picked.xau + pricingConfig.goldSpotAddUsd;
  return {
    gold24: perGramJod(xauUsd),
    silver: perGramJod(picked.xag),
    xauUsd,
    xauUsdRaw: picked.xau,
    xagUsd: picked.xag,
    xauSource: picked.xauSource,
    xagSource: picked.xagSource,
    ts: Date.now()
  };
}

/** Market metal price per gram for a product's material, or 0 when it is not priced by weight. */
function marketRate(material: string, spot: MetalSpot) {
  if (material === "21K Gold") return spot.gold24 * karatFactor["21K"];
  if (material === "18K Gold") return spot.gold24 * karatFactor["18K"];
  if (material === "925 Silver") return spot.silver * 0.925;
  return 0;
}

/** Live price split into metal and itemised manufacturing costs (null when not weight-priced). */
export function priceBreakdown(product: Product, spot: MetalSpot | null): PriceBreakdown | null {
  if (!spot) return null;
  const weight = Number.parseFloat(product.weight || "");
  if (!(weight > 0)) return null;
  const rate = marketRate(product.material, spot);
  if (!(rate > 0)) return null;
  return buildBreakdown(weight, rate, product.material === "925 Silver", productFees(product));
}

/** Gold and silver pieces with a weight are priced only from the live rate, never from a stored price. */
export function isWeightPriced(product: Product) {
  const weight = Number.parseFloat(product.weight || "");
  return weight > 0 && ["21K Gold", "18K Gold", "925 Silver"].includes(product.material);
}

/**
 * Live price in JOD, or 0 for "price on request": a weight-priced piece while no live rate is
 * available, or a fixed-price piece with no real price set (the admin form and bulk upload store
 * 1 JOD when the price is left blank). The order API refuses any item priced 0.
 */
export function computeProductPrice(product: Product, spot: MetalSpot | null) {
  const breakdown = priceBreakdown(product, spot);
  if (breakdown) return breakdown.total;
  if (isWeightPriced(product)) return 0;
  const stored = Number(product.price);
  return stored > 1 ? stored : 0;
}

export function formatPrice(value: number) {
  return `${Math.round(value).toLocaleString("en-JO")} JOD`;
}

/** Market gold rate per gram in JOD by karat, the way prices are quoted in Jordan. */
export function goldRatesJod(spot: MetalSpot | null) {
  if (!spot || !(spot.gold24 > 0)) return null;
  return {
    k24: spot.gold24,
    k21: spot.gold24 * karatFactor["21K"],
    k18: spot.gold24 * karatFactor["18K"]
  };
}

/** Market price per gram for the name builder's metals (premium and fees are added in fees.ts). */
export function customGoldRates(spot: MetalSpot | null) {
  if (!spot || !(spot.gold24 > 0) || !(spot.silver > 0)) return null;
  return {
    "21K": spot.gold24 * karatFactor["21K"],
    "18K": spot.gold24 * karatFactor["18K"],
    "925": spot.silver * 0.925
  };
}
