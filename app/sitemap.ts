import type { MetadataRoute } from "next";
import { getProducts } from "@/src/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  const products = await getProducts();
  const staticRoutes = ["", "/shop", "/shop/gold", "/shop/silver", "/shop/gems", "/about", "/contact", "/cart"];

  const both = (path: string, lastModified: Date) =>
    (["", "/ar"] as const).map((prefix) => ({
      url: `${siteUrl}${prefix}${path === "" && prefix ? "" : path}`,
      lastModified,
      alternates: { languages: { en: `${siteUrl}${path}`, ar: `${siteUrl}/ar${path}` } }
    }));

  return [
    ...staticRoutes.flatMap((route) => both(route, new Date())),
    ...products.flatMap((product) =>
      both(`/product/${product.id}`, product.updated_at ? new Date(product.updated_at) : new Date())
    )
  ];
}
