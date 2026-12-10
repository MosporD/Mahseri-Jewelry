import Link from "next/link";
import { CartPageClient } from "@/components/cart-page-client";
import { getPricedProducts } from "@/src/lib/priced-catalog";

export const metadata = {
  title: "Cart"
};

export default async function CartPage() {
  const products = await getPricedProducts();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href="/">Home</Link> &nbsp;/&nbsp; Cart
          </p>
          <h1>Your Bag</h1>
          <p>Review your pieces, then complete your order — pay on delivery or confirm instantly over WhatsApp.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <CartPageClient products={products} />
        </div>
      </section>
    </>
  );
}
