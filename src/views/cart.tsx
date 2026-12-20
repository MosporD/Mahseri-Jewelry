import Link from "next/link";
import { CartPageClient } from "@/components/cart-page-client";
import { getPricedProducts } from "@/src/lib/priced-catalog";
import { customGoldRates, getMetalSpot } from "@/src/lib/pricing";
import { getDict, localePath, type Lang } from "@/src/i18n";

export async function CartView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const [products, spot] = await Promise.all([getPricedProducts(), getMetalSpot().catch(() => null)]);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {t.cart.metaTitle}
          </p>
          <h1>{t.cart.title}</h1>
          <p>{t.cart.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <CartPageClient products={products} customRates={customGoldRates(spot)} />
        </div>
      </section>
    </>
  );
}
