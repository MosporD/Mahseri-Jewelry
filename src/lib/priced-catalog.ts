import "server-only";
import { getCatalog } from "./catalog";
import { computeProductPrice, getMetalSpot } from "./pricing";
import type { Product } from "./types";

// Products with `price` replaced by the live metal price, so the cart and
// checkout charge exactly what the product page shows. A price of 0 means
// "price on request": the cart blocks checkout and the order API refuses it.
export async function getPricedCatalog(): Promise<{ products: Product[]; fromSeed: boolean }> {
  const [catalog, spot] = await Promise.all([getCatalog(), getMetalSpot().catch(() => null)]);
  return {
    products: catalog.products.map((product) => ({ ...product, price: computeProductPrice(product, spot) })),
    fromSeed: catalog.fromSeed
  };
}

export async function getPricedProducts(): Promise<Product[]> {
  return (await getPricedCatalog()).products;
}
