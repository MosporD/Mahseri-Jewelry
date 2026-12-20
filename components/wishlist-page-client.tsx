"use client";

import Image from "next/image";
import Link from "next/link";
import { formatMoney, label, localePath, productName } from "@/src/i18n";
import { storeSettings } from "@/src/lib/seed-data";
import type { Product } from "@/src/lib/types";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";
import { WhatsappIcon } from "./whatsapp-icon";
import { useWishlist } from "./wishlist-provider";

export function WishlistPageClient({ products, siteUrl }: { products: Product[]; siteUrl: string }) {
  const { lang, t } = useLang();
  const w = t.wishlist;
  const { ids, remove } = useWishlist();
  const { addItem } = useCart();
  const byId = new Map(products.map((product) => [product.id, product]));
  const saved = ids.map((id) => byId.get(id)).filter(Boolean) as Product[];

  if (!saved.length) {
    return (
      <div className="wish-empty">
        <p className="empty-note">{w.empty}</p>
        <p style={{ textAlign: "center" }}>
          <Link className="btn btn-solid" href={localePath(lang, "/shop")}>{w.browse}</Link>
        </p>
      </div>
    );
  }

  const lines = saved.map((product) => `• ${productName(product, lang)} — ${siteUrl}${localePath(lang, `/product/${product.id}`)}`);
  const shareText = `${w.shareIntro}\n${lines.join("\n")}`;
  const shareHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const askHref = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(`${w.askIntro}\n${lines.join("\n")}`)}`;

  return (
    <>
      <div className="wish-share">
        <div>
          <h2>{w.shareTitle}</h2>
          <p>{w.shareText}</p>
        </div>
        <div className="wish-share-actions">
          <a className="btn btn-whatsapp" href={shareHref} target="_blank" rel="noopener noreferrer">
            <WhatsappIcon /> {w.shareButton}
          </a>
          <a className="btn btn-outline" href={askHref} target="_blank" rel="noopener noreferrer">{w.askButton}</a>
        </div>
      </div>
      <div className="wish-list">
        {saved.map((product) => {
          const href = localePath(lang, `/product/${product.id}`);
          const inStock = product.in_stock ?? product.inStock ?? true;
          return (
            <article className="wish-line" key={product.id}>
              <Link href={href} className="wish-thumb">
                <Image src={product.image || "/assets/art/precious-stone.svg"} alt="" width={120} height={120} />
              </Link>
              <div>
                <h3><Link href={href}>{productName(product, lang)}</Link></h3>
                <p className="cl-meta">{label(t.materials, product.material)} · <bdi>{product.weight}</bdi></p>
                <p className="wish-price">{product.price > 0 ? formatMoney(lang, product.price) : t.card.priceOnRequest}</p>
              </div>
              <div className="wish-line-actions">
                <button className="btn btn-solid" type="button" disabled={!inStock} onClick={() => addItem(product.id, 1)}>
                  {inStock ? t.card.add : t.card.outOfStock}
                </button>
                <button className="text-link" type="button" onClick={() => remove(product.id)}>{w.remove}</button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
