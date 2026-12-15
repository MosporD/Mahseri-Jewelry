import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { CartProvider } from "@/components/cart-provider";
import { LangShell } from "@/components/lang-provider";
import { getMetalSpot, goldRatesJod } from "@/src/lib/pricing";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com"),
  title: {
    default: "Mahseri Jewellery",
    template: "%s | Mahseri Jewellery"
  },
  description: "Family atelier crafting fine gold and silver jewellery in Amman since 1989.",
  openGraph: {
    siteName: "Mahseri Jewellery",
    type: "website"
  }
};

const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "JewelryStore",
  name: "Mahseri Jewellery",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com",
  telephone: "+962797157007",
  email: "mahserijewellery@gmail.com",
  foundingDate: "1989",
  priceRange: "$$$",
  currenciesAccepted: "JOD",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Madaba Street, Al Wehdat",
    addressLocality: "Amman",
    addressCountry: "JO"
  },
  geo: { "@type": "GeoCoordinates", latitude: 31.9316289, longitude: 35.9368612 },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "10:00",
      closes: "20:00"
    },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "14:00", closes: "20:00" }
  ],
  sameAs: ["https://www.instagram.com/almahserijewellery/"]
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rates = goldRatesJod(await getMetalSpot().catch(() => null));
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd).replace(/</g, "\\u003c") }} />
        <CartProvider>
          <LangShell>
            <SiteHeader rates={rates} />
            <main className="next-page">{children}</main>
            <SiteFooter />
          </LangShell>
        </CartProvider>
      </body>
    </html>
  );
}
