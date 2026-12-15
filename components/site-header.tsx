"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localePath, switchLangPath } from "@/src/i18n";
import type { GoldRates } from "@/src/lib/types";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";
import { HeartIcon } from "./wishlist-button";
import { useWishlist } from "./wishlist-provider";

export function SiteHeader() {
  const rates = useGoldRates();
  const { count } = useCart();
  const { ids: wishIds } = useWishlist();
  const { lang, t } = useLang();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const home = localePath(lang, "/");

  function navClass(href: string) {
    if (href === home) return pathname === home ? "active" : undefined;
    return pathname.startsWith(href) ? "active" : undefined;
  }

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const links: Array<[string, string]> = [
    [home, t.nav.home],
    [localePath(lang, "/shop"), t.nav.shop],
    [localePath(lang, "/about"), t.nav.story],
    [localePath(lang, "/contact"), t.nav.contact]
  ];

  return (
    <header className="site-header">
      <p className="announce">
        <span className="announce-long">{t.nav.announceLong}</span>
        {rates ? (
          <span className="announce-rates" dir={lang === "ar" ? "rtl" : "ltr"}>
            {t.spot.ticker} <b>{t.spot.k21}</b> <bdi>{gram(rates.k21)}</bdi> · <b>{t.spot.k18}</b> <bdi>{gram(rates.k18)}</bdi> {t.spot.perGram}
          </span>
        ) : (
          <span className="announce-short">{t.nav.announceShort}</span>
        )}
      </p>
      <div className="container nav-shell">
        <Link className="brand" href={home}>
          <span className="monogram">
            <em>
              M<b>J</b>
            </em>
          </span>
          <span className="brand-name">
            {t.nav.brand}
            <small>{t.nav.brandSub}</small>
          </span>
        </Link>
        <nav className={`site-nav${open ? " open" : ""}`} aria-label={t.nav.mainNav}>
          {links.map(([href, text]) => (
            <Link className={navClass(href)} href={href} key={href} onClick={() => setOpen(false)}>
              {text}
            </Link>
          ))}
          <Link className="nav-lang" href={switchLangPath(pathname)} hrefLang={lang === "ar" ? "en" : "ar"} onClick={() => setOpen(false)}>
            {t.switchTo}
          </Link>
        </nav>
        <div className={`nav-backdrop${open ? " visible" : ""}`} aria-hidden="true" onClick={() => setOpen(false)} />
        <div className="nav-actions">
          <Link className="lang-toggle" href={switchLangPath(pathname)} hrefLang={lang === "ar" ? "en" : "ar"} aria-label={t.switchToLabel}>
            {lang === "ar" ? "EN" : "ع"}
          </Link>
          <Link className="wish-link" href={localePath(lang, "/wishlist")} aria-label={t.wishlist.open}>
            <HeartIcon filled={wishIds.length > 0} />
            {wishIds.length ? <span className="wish-count">{wishIds.length}</span> : null}
          </Link>
          <Link className="cart-button" href={localePath(lang, "/cart")} aria-label={t.nav.cart}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 8h12l1 13H5L6 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="cart-count">{count}</span>
          </Link>
          <button
            className={`menu-toggle${open ? " open" : ""}`}
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

function gram(value: number) {
  return value.toLocaleString("en-JO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Live gold rates for the announcement bar, fetched after load so pages can stay static. */
function useGoldRates() {
  const [rates, setRates] = useState<GoldRates | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/rates")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (alive && data?.k21 > 0) setRates(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return rates;
}
