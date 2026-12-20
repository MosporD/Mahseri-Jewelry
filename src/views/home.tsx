import Link from "next/link";
import Image from "next/image";
import { InstagramFeed } from "@/components/instagram-feed";
import { OrnamentDivider } from "@/components/ornament-divider";
import { ProductCard } from "@/components/product-card";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Testimonials } from "@/components/testimonials";
import { VideoHero } from "@/components/video-hero";
import { lifestyle, sized, srcSet, type MediaImage } from "@/src/content/home-media";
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

function Photo({ image, lang, sizes, className }: { image: MediaImage; lang: Lang; sizes: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={sized(image.src, 1200)}
      srcSet={srcSet(image.src)}
      sizes={sizes}
      alt={image.alt[lang]}
      loading="lazy"
      decoding="async"
    />
  );
}

export async function HomeView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const h = t.home;
  const e = h.editorial;
  const [products, spot] = await Promise.all([
    getProducts(),
    getMetalSpot().catch(() => null)
  ]);
  const featured = products.slice(0, 6);
  const moodImages = [lifestyle.hands, lifestyle.earring, lifestyle.chain];

  return (
    <>
      <ScrollReveal />
      <VideoHero />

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
                </div>
                <span className="cc-arrow dir-arrow">→</span>
              </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ed-split">
        <div className="ed-split-media" data-reveal>
          <Photo image={lifestyle.worn} lang={lang} sizes="(max-width: 760px) 100vw, 55vw" />
        </div>
        <div className="ed-split-copy">
          <p className="eyebrow">{e.wornEyebrow}</p>
          <h2>{e.wornTitle}</h2>
          <p>{e.wornText}</p>
          <Link className="text-link" href={localePath(lang, "/shop")}>
            {e.wornCta} <span className="dir-arrow">→</span>
          </Link>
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
        </div>
      </section>

      <section className="ed-band">
        <Photo image={lifestyle.stillLife} lang={lang} sizes="100vw" className="ed-band-img" />
        <div className="ed-band-shade" />
        <div className="ed-band-copy container">
          <p className="eyebrow">{e.nameEyebrow}</p>
          <h2>{e.nameTitle}</h2>
          <p>{e.nameText}</p>
          <Link className="btn btn-gold" href={localePath(lang, "/custom-name")}>{t.custom.promoButton}</Link>
        </div>
      </section>

      <section className="section ed-moods">
        <div className="container">
          <div className="ed-mood-grid">
            {e.moods.map(([caption, category], index) => (
              <Link
                className="ed-mood"
                key={category}
                href={`${localePath(lang, "/shop/gold")}?category=${encodeURIComponent(category)}`}
              >
                <Photo image={moodImages[index]} lang={lang} sizes="(max-width: 760px) 100vw, 33vw" />
                <span className="ed-mood-caption">
                  <span>{caption}</span>
                  <small>{t.categories[category as keyof typeof t.categories]}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-split ed-split-reverse section-dark">
        <div className="ed-split-media" data-reveal>
          <Photo image={lifestyle.hands} lang={lang} sizes="(max-width: 760px) 100vw, 55vw" />
        </div>
        <div className="ed-split-copy">
          <p className="eyebrow">{e.craftEyebrow}</p>
          <h2>{e.craftTitle}</h2>
          <p>{e.craftText}</p>
          <Link className="text-link" href={localePath(lang, "/about")}>
            {e.craftCta} <span className="dir-arrow">→</span>
          </Link>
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
          <h2>{h.ctaTitle}</h2>
          <Link className="btn btn-gold" href={localePath(lang, "/shop")}>{h.ctaButton}</Link>
          <p className="ed-mood-note">{e.moodNote}</p>
        </div>
      </section>
    </>
  );
}
