import type { MetadataRoute } from "next";
import { getProducts } from "@/src/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  const products = await getProducts();
  const staticRoutes = ["", "/shop", "/shop/gold", "/shop/silver", "/shop/gems", "/about", "/contact"];

  return [
    // No lastModified on static routes: stamping "now" on every request tells crawlers nothing.
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/product/${product.id}`,
      ...(product.updated_at ? { lastModified: new Date(product.updated_at) } : {})
    }))
  ];
}
