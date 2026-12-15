import "server-only";
import { getProducts } from "./catalog";
import { computeProductPrice, getMetalSpot } from "./pricing";
import type { Product } from "./types";

// Products with `price` replaced by the live metal price, so the cart and
// checkout charge exactly what the product page shows.
export async function getPricedProducts(): Promise<Product[]> {
  const [products, spot] = await Promise.all([getProducts(), getMetalSpot().catch(() => null)]);
  return products.map((product) => ({ ...product, price: computeProductPrice(product, spot) }));
}
