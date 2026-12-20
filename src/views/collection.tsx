import Link from "next/link";
import { notFound } from "next/navigation";
import { MetalSpotTile } from "@/components/metal-spot-tile";
import { ComingSoon } from "@/components/coming-soon";
import { ProductCard } from "@/components/product-card";
import { getProductsByCollection } from "@/src/lib/catalog";
import { categories, gemTypes } from "@/src/lib/seed-data";
import { computeProductPrice, getMetalSpot, goldRatesJod } from "@/src/lib/pricing";
import { PriceAlertForm } from "@/components/price-alert-form";
import type { ProductCollection } from "@/src/lib/types";
import { getDict, label, localePath, seoMetadata, type Dict, type Lang } from "@/src/i18n";

export function collectionMetadata(lang: Lang, collection: string) {
  if (!isCollection(collection)) return {};
  const copy = getDict(lang).collection[collection];
  return seoMetadata(lang, `/shop/${collection}`, { title: copy.title, description: copy.desc });
}

export type CollectionQuery = { category?: string; material?: string; gender?: string; sort?: string };

export async function CollectionView({
  lang,
  collection,
  query
}: {
  lang: Lang;
  collection: string;
  query: CollectionQuery;
}) {
  if (!isCollection(collection)) notFound();
  const t = getDict(lang);
  const c = t.collection;
  const basePath = localePath(lang, `/shop/${collection}`);

  const [allProducts, spot] = await Promise.all([
    getProductsByCollection(collection),
    getMetalSpot().catch(() => null)
  ]);

  const category = query.category || "All";
  const material = query.material || "All";
  const gender = query.gender || "All";
  const sort = query.sort || "featured";
  // Only offer categories that actually have pieces; empty filters read as an empty shop.
  const stockedCategories = new Set(allProducts.map((product) => product.category));
  const categoryList = (collection === "gems" ? gemTypes : categories).filter(
    (name) => stockedCategories.has(name) || name === query.category
  );
  // "Price on request" (0) sorts after every priced piece in both directions.
  const livePrice = (product: (typeof allProducts)[number]) => computeProductPrice(product, spot);
  const byPrice = (a: (typeof allProducts)[number], b: (typeof allProducts)[number], direction: 1 | -1) => {
    const pa = livePrice(a);
    const pb = livePrice(b);
    if (!pa || !pb) return (pa ? 0 : 1) - (pb ? 0 : 1);
    return (pa - pb) * direction;
  };
  const materialList = Array.from(new Set(allProducts.map((product) => product.material)));

  // Nothing in this category (or the whole collection) yet: invite an enquiry instead of a dead end.
  const showComingSoon =
    allProducts.length === 0 || (category !== "All" && !stockedCategories.has(category));

  const activeFilters = [category, material, gender].filter((value) => value !== "All").length + (sort === "featured" ? 0 : 1);

  const filtered = allProducts
    .filter((product) => category === "All" || product.category === category)
    .filter((product) => material === "All" || product.material === material)
    .filter((product) => gender === "All" || product.gender === gender || product.gender === "Both")
    .sort((a, b) => {
      if (sort === "price-asc") return byPrice(a, b, 1);
      if (sort === "price-desc") return byPrice(a, b, -1);
      if (sort === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; <Link href={localePath(lang, "/shop")}>{t.nav.shop}</Link> &nbsp;/&nbsp;{" "}
            {c[collection].title}
          </p>
          <h1>{c[collection].title}</h1>
          <p>{c[collection].desc}</p>
        </div>
      </section>

      <section className="section shop-metal-switch-section">
        <div className="container">
          <nav className="shop-metal-switch" aria-label={c.switchLabel}>
            <Link className={`shop-metal-pill${collection === "gold" ? " active" : ""}`} href={localePath(lang, "/shop/gold")}>{t.shopHub.gold}</Link>
            <Link className={`shop-metal-pill${collection === "silver" ? " active" : ""}`} href={localePath(lang, "/shop/silver")}>{t.shopHub.silver}</Link>
            <Link className={`shop-metal-pill${collection === "gems" ? " active" : ""}`} href={localePath(lang, "/shop/gems")}>{t.shopHub.gems}</Link>
          </nav>
          <MetalSpotTile collection={collection} spot={spot} lang={lang} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="shop-layout">
            {/* Mobile: filters stay folded behind this toggle so products show first (CSS-only, no JS). */}
            <input className="filter-check" type="checkbox" id="shop-filter-toggle" />
            <div className="shop-bar-mobile">
              <span className="shop-count">
                {c.pieces(filtered.length)}
              </span>
              <label className="filter-toggle" htmlFor="shop-filter-toggle">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" aria-hidden="true">
                  <path d="M4 6h16M7 12h10M10 18h4" />
                </svg>
                {c.filterButton}{activeFilters ? ` (${activeFilters})` : ""}
              </label>
            </div>
            <aside className="shop-filters" aria-label={c.filters}>
              <FilterGroup title={collection === "gems" ? c.gemType : c.category} values={["All", ...categoryList]} active={category} param="category" basePath={basePath} t={t} current={{ category, material, gender, sort }} />
              <FilterGroup title={c.material} values={["All", ...materialList]} active={material} param="material" basePath={basePath} t={t} current={{ category, material, gender, sort }} />
              <FilterGroup title={c.shopFor} values={["All", "Her", "Him", "Both"]} active={gender} param="gender" basePath={basePath} t={t} current={{ category, material, gender, sort }} />
              <FilterGroup title={c.sort} values={["featured", "price-asc", "price-desc", "name"]} active={sort} param="sort" basePath={basePath} t={t} current={{ category, material, gender, sort }} />
            </aside>
            <div className="shop-main">
              <div className="shop-toolbar-desktop">
                <span className="shop-count">
                  {c.pieces(filtered.length)}
                </span>
              </div>
              <div className="product-grid" id="shop-grid">
                {filtered.length
                  ? filtered.map((product) => <ProductCard key={product.id} product={product} spot={spot} lang={lang} />)
                  : null}
              </div>
              {filtered.length ? null : showComingSoon ? (
                <ComingSoon
                  lang={lang}
                  what={category !== "All" ? label(t.categories, category) : c[collection].title}
                />
              ) : (
                <p className="empty-note">{c.empty}</p>
              )}
            </div>
          </div>
        </div>
      </section>
      {collection === "gold" ? (
        <section className="section section-tinted price-alert-section">
          <div className="container">
            <PriceAlertForm rates={goldRatesJod(spot)} />
          </div>
        </section>
      ) : null}
      <section className="section cta-band">
        <div className="container">
          <p className="eyebrow">{c.moreEyebrow}</p>
          <h2>{collection === "gold" ? c.moreSilver : c.moreGold}</h2>
          <p>{c.moreText}</p>
          <Link className="btn btn-gold" href={localePath(lang, collection === "gold" ? "/shop/silver" : "/shop/gold")}>
            {collection === "gold" ? c.shopSilver : c.shopGold}
          </Link>
        </div>
      </section>
    </>
  );
}

function FilterGroup({
  title,
  values,
  active,
  param,
  basePath,
  t,
  current
}: {
  title: string;
  values: string[];
  active: string;
  param: string;
  basePath: string;
  t: Dict;
  current: { category: string; material: string; gender: string; sort: string };
}) {
  return (
    <div className="filter-section">
      <p className="filter-label">{title}</p>
      <div className="filter-group">
        {values.map((value) => (
          <Link
            key={value}
            className={`chip${active === value ? " active" : ""}`}
            href={{ pathname: basePath, query: buildQuery(current, param, value) }}
          >
            {formatFilterLabel(t, param, value)}
          </Link>
        ))}
      </div>
    </div>
  );
}

function buildQuery(
  current: { category: string; material: string; gender: string; sort: string },
  param: string,
  value: string
) {
  const next = { ...current, [param]: value };
  return Object.fromEntries(
    Object.entries(next).filter(([, entry]) => entry !== "All" && entry !== "featured")
  );
}

function formatFilterLabel(t: Dict, param: string, value: string) {
  if (value === "All") return t.collection.all;
  if (param === "sort") return label(t.collection.sorts, value);
  if (param === "material") return label(t.materials, value);
  if (param === "gender") return label(t.genders, value);
  return label(t.categories, value);
}

function isCollection(value: string): value is ProductCollection {
  return value === "gold" || value === "silver" || value === "gems";
}
