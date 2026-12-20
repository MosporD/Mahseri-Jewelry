import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/cart", "/ar/cart", "/wishlist", "/ar/wishlist"]
    },
    sitemap: `${siteUrl}/sitemap.xml`
  };
}
