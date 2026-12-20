import Image from "next/image";
import Link from "next/link";
import { computeProductPrice } from "@/src/lib/pricing";
import { formatMoney, getDict, label, localePath, productName, type Lang } from "@/src/i18n";
import type { MetalSpot, Product } from "@/src/lib/types";
import { AddToCartButton } from "./add-to-cart-button";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({ product, spot, lang = "en" }: { product: Product; spot: MetalSpot | null; lang?: Lang }) {
  const t = getDict(lang);
  const href = localePath(lang, `/product/${product.id}`);
  const name = productName(product, lang);
  const price = computeProductPrice(product, spot);
  const image = product.image || "/assets/art/precious-stone.svg";
  const inStock = product.in_stock ?? product.inStock ?? true;

  return (
    <article className={`product-card${inStock ? "" : " pc-out-of-stock"}`}>
      <div className="pc-media">
        {product.badge ? <span className="pc-badge">{product.badge}</span> : null}
        <WishlistButton productId={product.id} />
        <Link href={href} aria-label={name}>
          <Image
            className="pc-img"
            src={image}
            alt={name}
            width={640}
            height={640}
            sizes="(max-width: 768px) 92vw, 33vw"
          />
        </Link>
      </div>
      <div className="pc-body">
        <p className="pc-cat">{label(t.categories, product.category)}</p>
        <h3>
          <Link href={href}>{name}</Link>
        </h3>
        <p className="pc-material">
          {label(t.materials, product.material)} · <bdi>{product.weight}</bdi>
        </p>
        <p className="pc-price">{price > 0 ? formatMoney(lang, price) : t.card.priceOnRequest}</p>
        <p className={`pc-availability${inStock ? " in-stock" : " out-of-stock"}`}>
          {inStock ? t.card.inStock : t.card.outOfStock}
        </p>
        <AddToCartButton productId={product.id} disabled={!inStock || !(price > 0)} />
      </div>
    </article>
  );
}
