import "server-only";
import type { MetalSpot, Product } from "./types";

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

export function computeProductPrice(product: Product, spot: MetalSpot | null) {
  if (!spot) return product.price;
  const weight = Number.parseFloat(product.weight || "");
  if (!(weight > 0)) return product.price;
  const makingFee = Number(product.making_fee ?? product.makingFee ?? 0) || 0;
  const material = product.material;
  let metal = 0;

  if (material === "21K Gold") {
    metal = spot.gold24 * karatFactor["21K"] * pricingConfig.premiumGold * weight;
  } else if (material === "18K Gold") {
    metal = spot.gold24 * karatFactor["18K"] * pricingConfig.premiumGold * weight;
  } else if (material === "925 Silver") {
    metal = (spot.silver * 0.925 + pricingConfig.premiumSilver) * weight;
  }

  return metal > 0 ? Math.max(1, Math.round(metal + makingFee)) : product.price;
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

/** Per-gram gold price including the shop premium, as charged on products (used by the name builder). */
export function customGoldRates(spot: MetalSpot | null) {
  if (!spot || !(spot.gold24 > 0)) return null;
  return {
    "21K": spot.gold24 * karatFactor["21K"] * pricingConfig.premiumGold,
    "18K": spot.gold24 * karatFactor["18K"] * pricingConfig.premiumGold
  };
}

/**
 * Honest split of a live product price: metal at today's market rate, and everything else
 * (craftsmanship, finishing, the shop premium) as one line, so the two always add up to the price.
 */
export function priceBreakdown(product: Product, spot: MetalSpot | null) {
  if (!spot) return null;
  const weight = Number.parseFloat(product.weight || "");
  if (!(weight > 0)) return null;
  const purity: Record<string, number> = {
    "21K Gold": spot.gold24 * karatFactor["21K"],
    "18K Gold": spot.gold24 * karatFactor["18K"],
    "925 Silver": spot.silver * 0.925
  };
  const rate = purity[product.material];
  if (!(rate > 0)) return null;
  const total = computeProductPrice(product, spot);
  const metal = Math.round(rate * weight);
  return { weight, rate, metal, craft: Math.max(0, total - metal), total };
}
