import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductPurchaseControls } from "@/components/product-purchase-controls";
import { ProductCard } from "@/components/product-card";
import { WhatsappIcon } from "@/components/whatsapp-icon";
import { WishlistButton } from "@/components/wishlist-button";
import { ProductReviews, Stars } from "@/components/product-reviews";
import { getApprovedReviews, reviewSummary } from "@/src/lib/reviews";
import { getProduct, getProducts, productMatchesCollection } from "@/src/lib/catalog";
import { computeProductPrice, getMetalSpot, priceBreakdown } from "@/src/lib/pricing";
import { storeSettings } from "@/src/lib/seed-data";
import { formatMoney, getDict, label, localePath, productDescription, productName, seoMetadata, type Lang } from "@/src/i18n";

export async function productMetadata(lang: Lang, id: string) {
  const product = await getProduct(id);
  if (!product) return {};
  const t = getDict(lang);
  const name = productName(product, lang);
  return seoMetadata(lang, `/product/${id}`, {
    title: name,
    description:
      productDescription(product, lang) ||
      `${label(t.materials, product.material)} · ${label(t.categories, product.category)} · ${t.meta.siteName}`,
    images: product.image ? [product.image] : []
  });
}

export async function ProductView({ lang, id }: { lang: Lang; id: string }) {
  const t = getDict(lang);
  const p = t.product;
  const [product, products, spot, reviews] = await Promise.all([
    getProduct(id),
    getProducts(),
    getMetalSpot().catch(() => null),
    getApprovedReviews(id)
  ]);
  const summary = reviewSummary(reviews);

  if (!product) notFound();

  const price = computeProductPrice(product, spot);
  const breakdown = priceBreakdown(product, spot);
  const inStock = product.in_stock ?? product.inStock ?? true;
  const related = products
    .filter((item) => item.id !== product.id && productMatchesCollection(item, product.collection))
    .slice(0, 4);
  const name = productName(product, lang);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mahserijewellery.com";
  const whatsappHref = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(
    p.whatsappMessage(name, `${siteUrl}${localePath(lang, `/product/${product.id}`)}`)
  )}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    sku: product.sku,
    category: product.category,
    material: product.material,
    description: productDescription(product, lang) || undefined,
    image: product.image ? new URL(encodeURI(product.image), siteUrl).toString() : undefined,
    brand: { "@type": "Brand", name: "Mahseri Jewellery" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}${localePath(lang, `/product/${product.id}`)}`,
      priceCurrency: "JOD",
      price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition"
    },
    ...(summary
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: summary.average, reviewCount: summary.count },
          review: reviews.slice(0, 5).map((review) => ({
            "@type": "Review",
            author: { "@type": "Person", name: review.customer_name },
            datePublished: review.created_at.slice(0, 10),
            reviewBody: review.body,
            reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 }
          }))
        }
      : {})
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.nav.home, item: `${siteUrl}${localePath(lang, "/")}` },
      { "@type": "ListItem", position: 2, name: t.collection[product.collection].title, item: `${siteUrl}${localePath(lang, `/shop/${product.collection}`)}` },
      { "@type": "ListItem", position: 3, name }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([productJsonLd, breadcrumbJsonLd]).replace(/</g, "\\u003c") }}
      />
      <section className="section">
        <div className="container">
          <p className="breadcrumb" style={{ color: "var(--muted)", marginBottom: "2.4rem" }}>
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp;{" "}
            <Link href={localePath(lang, `/shop/${product.collection}`)}>{t.nav.shop}</Link> &nbsp;/&nbsp; {name}
          </p>

          <div className="product-layout">
          <div className="pd-media">
            <span className="pd-zoom-hint">{p.zoom}</span>
            <Image
              className="pd-img"
              src={product.image || "/assets/art/precious-stone.svg"}
              alt={name}
              width={900}
              height={900}
              priority
            />
          </div>

          <div className="pd-info">
            <p className="pc-cat">{label(t.categories, product.category)}</p>
            <h1>{name}</h1>
            <p className="pd-price">{formatMoney(lang, price)}</p>
            {summary ? (
              <a className="pd-rating" href="#reviews">
                <Stars value={summary.average} label={t.reviews.average(summary.average.toFixed(1))} /> {t.reviews.count(summary.count)}
              </a>
            ) : null}
            <p className="pd-desc">{productDescription(product, lang) || p.defaultDesc}</p>
            <ul className="pd-specs">
              <li><span>{p.metal}</span><b>{label(t.materials, product.material)}</b></li>
              <li><span>{p.weight}</span><b><bdi>{product.weight}</bdi></b></li>
              <li><span>{p.hallmark}</span><b>{p.hallmarkValue}</b></li>
              <li><span>{p.availability}</span><b>{inStock ? p.inStockShips : p.outOfStock}</b></li>
            </ul>
            {breakdown ? (
              <div className="price-breakdown">
                <p className="pb-title">{p.breakdownTitle}</p>
                <dl>
                  <div><dt>{p.breakdownWeight}</dt><dd><bdi>{breakdown.weight} g</bdi></dd></div>
                  <div>
                    <dt>{p.breakdownMetal(breakdown.rate.toFixed(2), label(t.materials, product.material))}</dt>
                    <dd>{formatMoney(lang, breakdown.metal)}</dd>
                  </div>
                  <div><dt>{p.breakdownCraft}</dt><dd>{formatMoney(lang, breakdown.craft)}</dd></div>
                  <div className="pb-total"><dt>{p.breakdownTotal}</dt><dd>{formatMoney(lang, breakdown.total)}</dd></div>
                </dl>
                <p className="pb-note">{p.breakdownNote}</p>
              </div>
            ) : null}
            <ProductPurchaseControls productId={product.id} disabled={!inStock} />
            <WishlistButton productId={product.id} variant="text" />
            <a className="btn btn-whatsapp btn-wide" href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <WhatsappIcon />
              {p.whatsapp}
            </a>
            <ul className="pd-trust">
              {p.trust.map((item) => (
                <li key={item}>◇ {item}</li>
              ))}
            </ul>
            <details className="size-guide">
              <summary>{p.sizeGuide}</summary>
              <div className="sg-body">
                <p>{p.sizeIntro}</p>
                <table>
                  <tbody>
                    <tr>{p.sizeHead.map((head) => <th key={head}>{head}</th>)}</tr>
                    {p.sizeRows.map((row) => (
                      <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
                <p style={{ marginTop: "0.9rem" }}>
                  <Link className="text-link" href={localePath(lang, "/guide")}>
                    {p.fullGuide} <span className="dir-arrow">→</span>
                  </Link>
                </p>
              </div>
            </details>
          </div>
          </div>
        </div>
      </section>

      <ProductReviews lang={lang} productId={product.id} reviews={reviews} summary={summary} />

      <section className="section section-tinted">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{p.relatedEyebrow}</p>
            <h2>{p.relatedTitle}</h2>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} spot={spot} lang={lang} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
