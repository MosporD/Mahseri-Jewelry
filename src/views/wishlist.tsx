import Link from "next/link";
import { WishlistPageClient } from "@/components/wishlist-page-client";
import { getDict, localePath, type Lang } from "@/src/i18n";
import { getPricedProducts } from "@/src/lib/priced-catalog";

export async function WishlistView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const products = await getPricedProducts();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {t.wishlist.title}
          </p>
          <h1>{t.wishlist.title}</h1>
          <p>{t.wishlist.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <WishlistPageClient products={products} siteUrl={siteUrl} />
        </div>
      </section>
    </>
  );
}
