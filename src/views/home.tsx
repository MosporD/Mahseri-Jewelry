import Link from "next/link";
import Image from "next/image";
import { CinematicHero } from "@/components/cinematic-hero";
import { Craftsmanship } from "@/components/craftsmanship";
import { InstagramFeed } from "@/components/instagram-feed";
import { MaterialGuide } from "@/components/material-guide";
import { OrnamentDivider } from "@/components/ornament-divider";
import { ProductCard } from "@/components/product-card";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Testimonials } from "@/components/testimonials";
import { getProducts } from "@/src/lib/catalog";
import { getMetalSpot } from "@/src/lib/pricing";
import { categories } from "@/src/lib/seed-data";
import { getDict, localePath, type Lang } from "@/src/i18n";

const categoryArtAssets: Record<string, string> = {
  Brooches: "/assets/art/brooch.svg",
  "Nose Jewellery": "/assets/art/nose.svg",
  Anklets: "/assets/art/anklet.svg",
  "Leg Chains": "/assets/art/leg-chains.svg",
  "Navel Rings": "/assets/art/navel-ring.svg",
  "Full Set": "/assets/art/full-set.svg",
  "Half Set": "/assets/art/half-set.svg",
  "3 Piece Set": "/assets/art/three-piece-set.svg"
};

function CategoryArt({ category }: { category: string }) {
  const stroke = "#c6a35c";
  const soft = "rgba(198,163,92,0.45)";

  if (category === "Necklaces") {
    return (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M30 32 C45 105 75 130 100 134 C125 130 155 105 170 32" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
        <path d="M40 32 C53 98 78 122 100 126 C122 122 147 98 160 32" stroke={soft} strokeWidth="1.6" />
        <circle cx="100" cy="148" r="13" stroke={stroke} strokeWidth="4" />
        <path d="M100 134 L100 136" stroke={stroke} strokeWidth="4" />
        <path d="M95 168 L100 180 L105 168" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (category === "Rings") {
    return (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="118" r="52" stroke={stroke} strokeWidth="7" />
        <circle cx="100" cy="118" r="40" stroke={soft} strokeWidth="1.5" />
        <path d="M78 64 L100 34 L122 64 L100 80 Z" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
        <path d="M78 64 L122 64" stroke={stroke} strokeWidth="3" />
        <path d="M100 34 L93 64 M100 34 L107 64" stroke={soft} strokeWidth="1.5" />
      </svg>
    );
  }

  if (category === "Bracelets") {
    return (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="100" r="62" stroke={stroke} strokeWidth="8" />
        <circle cx="100" cy="100" r="48" stroke={soft} strokeWidth="1.6" />
        <circle cx="100" cy="38" r="7" fill={stroke} />
        <circle cx="156" cy="120" r="5" fill={soft} />
      </svg>
    );
  }

  if (category === "Earrings") {
    return (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M62 34 a9 9 0 1 1 0.1 0" stroke={stroke} strokeWidth="3" />
        <path d="M62 50 L62 76" stroke={stroke} strokeWidth="3" />
        <circle cx="62" cy="116" r="38" stroke={stroke} strokeWidth="5" />
        <path d="M138 34 a9 9 0 1 1 0.1 0" stroke={stroke} strokeWidth="3" />
        <path d="M138 50 L138 70" stroke={stroke} strokeWidth="3" />
        <path d="M138 70 L120 130 L156 130 Z" stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
      </svg>
    );
  }

  const asset = categoryArtAssets[category];
  if (asset) {
    return <Image className="art-line" src={asset} alt="" width={180} height={180} />;
  }

  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
      <path d="M52 26 C70 70 86 84 100 88 C114 84 130 70 148 26" stroke={stroke} strokeWidth="3.4" strokeLinecap="round" />
      <rect x="78" y="98" width="44" height="58" stroke={stroke} strokeWidth="4" />
      <rect x="86" y="108" width="28" height="38" stroke={soft} strokeWidth="1.6" />
      <path d="M100 88 L100 98" stroke={stroke} strokeWidth="3" />
      <path d="M78 127 H122" stroke={soft} strokeWidth="1.6" />
    </svg>
  );
}

export async function HomeView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const h = t.home;
  const [products, spot] = await Promise.all([
    getProducts(),
    getMetalSpot().catch(() => null)
  ]);
  const featured = products.slice(0, 6);

  return (
    <>
      <ScrollReveal />
      <CinematicHero />

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...h.marquee, ...h.marquee].map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{h.collectionsEyebrow}</p>
            <h2>{h.collectionsTitle}</h2>
          </div>
          <div className="collection-grid category-showcase-grid">
            {categories.map((category) => {
              const stocked = products.some((product) => product.category === category && product.collection === "gold");
              return (
              <Link
                className={`collection-card collection-card-gold${stocked ? "" : " is-coming-soon"}`}
                href={`${localePath(lang, "/shop/gold")}?category=${encodeURIComponent(category)}`}
                key={category}
              >
                {stocked ? null : <span className="cc-soon">{t.comingSoon.badge}</span>}
                <div className="cc-art">
                  <CategoryArt category={category} />
                </div>
                <div className="cc-veil" />
                <div className="cc-info">
                  <h3>{t.categories[category]}</h3>
                  <p>{t.categoryBlurbs[category]}</p>
                </div>
                <span className="cc-arrow dir-arrow">→</span>
              </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section name-promo">
        <div className="container name-promo-inner">
          <div>
            <p className="eyebrow">{t.custom.promoEyebrow}</p>
            <h2>{t.custom.promoTitle}</h2>
            <p>{t.custom.promoText}</p>
            <Link className="btn btn-gold" href={localePath(lang, "/custom-name")}>{t.custom.promoButton}</Link>
          </div>
          <p className="name-promo-sample" aria-hidden="true">
            <span lang="en">Lina</span>
            <span lang="ar">لينا</span>
          </p>
        </div>
      </section>

      <section className="section section-tinted">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{h.selectedEyebrow}</p>
            <h2>{h.selectedTitle}</h2>
          </div>
          <div className="product-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} spot={spot} lang={lang} />
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: "3rem" }}>
            <Link className="text-link" href={localePath(lang, "/shop")}>
              {h.viewAll} <span className="dir-arrow">→</span>
            </Link>
          </p>
          <OrnamentDivider />
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{h.metalEyebrow}</p>
            <h2>{h.metalTitle}</h2>
          </div>
          <MaterialGuide />
        </div>
      </section>

      <section className="section section-tinted craft-section">
        <div className="container">
          <Craftsmanship lang={lang} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{h.servicesEyebrow}</p>
            <h2>{h.servicesTitle}</h2>
          </div>
          <div className="service-grid">
            {h.services.map(([title, text]) => (
              <article className="service-card" key={title}>
                <div className="icon">◆</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tinted testimonials">
        <div className="container">
          <div className="section-head center">
            <p className="eyebrow">{h.reviewsEyebrow}</p>
            <h2>{h.reviewsTitle}</h2>
          </div>
          <Testimonials />
        </div>
      </section>

      <InstagramFeed lang={lang} />

      <section className="section cta-band">
        <div className="container">
          <OrnamentDivider />
          <p className="eyebrow">{h.ctaEyebrow}</p>
          <h2>{h.ctaTitle}</h2>
          <p>{h.ctaText}</p>
          <Link className="btn btn-gold" href={localePath(lang, "/shop")}>{h.ctaButton}</Link>
        </div>
      </section>
    </>
  );
}
