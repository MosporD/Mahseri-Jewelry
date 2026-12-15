import type { MetadataRoute } from "next";
import { getProducts } from "@/src/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  const products = await getProducts();
  // The cart is private (noindex), so it stays out of the sitemap.
  const staticRoutes = ["", "/shop", "/shop/gold", "/shop/silver", "/shop/gems", "/about", "/contact", "/guide", "/custom-name"];

  const both = (path: string, lastModified?: Date) =>
    (["", "/ar"] as const).map((prefix) => ({
      url: `${siteUrl}${prefix}${path}`,
      // No lastModified on static routes: stamping "now" on every request tells crawlers nothing.
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: { en: `${siteUrl}${path}`, ar: `${siteUrl}/ar${path}`, "x-default": `${siteUrl}${path}` } }
    }));

  return [
    ...staticRoutes.flatMap((route) => both(route)),
    ...products.flatMap((product) =>
      both(`/product/${product.id}`, product.updated_at ? new Date(product.updated_at) : undefined)
    )
  ];
}
