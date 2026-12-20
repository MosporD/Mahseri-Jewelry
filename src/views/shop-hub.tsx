import Link from "next/link";
import { getDict, localePath, type Lang } from "@/src/i18n";

export function ShopHubView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const s = t.shopHub;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {t.nav.shop}
          </p>
          <h1>{s.title}</h1>
          <p>{s.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{s.eyebrow}</p>
            <h2>{s.heading}</h2>
          </div>
          <div className="collection-grid shop-metal-grid">
            <Link className="collection-card collection-card-gold" href={localePath(lang, "/shop/gold")}>
              <div className="cc-art">
                <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
                  <circle cx="100" cy="118" r="52" stroke="#d8bc7e" strokeWidth="7" />
                  <path d="M78 64 L100 34 L122 64 L100 80 Z" stroke="#d8bc7e" strokeWidth="4" strokeLinejoin="round" />
                  <path d="M30 32 C45 105 75 130 100 134 C125 130 155 105 170 32" stroke="rgba(216,188,126,0.5)" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              <div className="cc-veil" />
              <span className="cc-arrow dir-arrow">→</span>
              <div className="cc-info">
                <h3>{s.gold}</h3>
                <p>{s.goldSub}</p>
              </div>
            </Link>
            <Link className="collection-card collection-card-silver" href={localePath(lang, "/shop/silver")}>
              <div className="cc-art">
                <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
                  <circle cx="100" cy="100" r="62" stroke="#c8ccd4" strokeWidth="8" />
                  <circle cx="100" cy="100" r="48" stroke="rgba(200,204,212,0.45)" strokeWidth="1.6" />
                  <circle cx="100" cy="38" r="7" fill="#c8ccd4" />
                </svg>
              </div>
              <div className="cc-veil" />
              <span className="cc-arrow dir-arrow">→</span>
              <div className="cc-info">
                <h3>{s.silver}</h3>
                <p>{s.silverSub}</p>
              </div>
            </Link>
            <Link className="collection-card collection-card-gems" href={localePath(lang, "/shop/gems")}>
              <div className="cc-art">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="art-line" src="/assets/art/precious-stone.svg" alt="" aria-hidden="true" />
              </div>
              <div className="cc-veil" />
              <span className="cc-arrow dir-arrow">→</span>
              <div className="cc-info">
                <h3>{s.gems}</h3>
                <p>{s.gemsSub}</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <section className="section cta-band">
        <div className="container">
          <p className="eyebrow">{s.helpEyebrow}</p>
          <h2>{s.helpTitle}</h2>
          <p>{s.helpText}</p>
          <Link className="btn btn-gold" href={localePath(lang, "/contact")}>{s.helpButton}</Link>
        </div>
      </section>
    </>
  );
}
