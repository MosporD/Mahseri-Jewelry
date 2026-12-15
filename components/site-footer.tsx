"use client";

import Link from "next/link";
import { storeSettings } from "@/src/lib/seed-data";
import { localePath } from "@/src/i18n";
import { useLang } from "./lang-provider";

const shopCategories = ["Necklaces", "Rings", "Bracelets", "Earrings", "Brooches", "Nose Jewellery", "Anklets", "Navel Rings"];

export function SiteFooter() {
  const { lang, t } = useLang();
  const f = t.footer;
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link className="brand" href={localePath(lang, "/")}>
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
            <p className="footer-about">{f.about}</p>
            <ul className="footer-social">
              <li><a href="https://www.instagram.com/almahserijewellery/" target="_blank" rel="noopener noreferrer">{f.instagram}</a></li>
              <li><a href="https://www.google.com/maps/place/Al+Mahseri+Jewellery/@31.9316289,35.9368612,17z" target="_blank" rel="noopener noreferrer">{f.maps}</a></li>
            </ul>
          </div>
          <div>
            <h4>{f.shop}</h4>
            <ul>
              {shopCategories.map((category) => (
                <li key={category}>
                  <Link href={`${localePath(lang, "/shop/gold")}?category=${encodeURIComponent(category)}`}>{t.categories[category]}</Link>
                </li>
              ))}
              <li><Link href={localePath(lang, "/shop/gems")}>{t.categories.Gems}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{f.house}</h4>
            <ul>
              <li><Link href={localePath(lang, "/about")}>{f.ourStory}</Link></li>
              <li><Link href={localePath(lang, "/custom-name")}>{f.custom}</Link></li>
              <li><Link href={localePath(lang, "/guide")}>{f.guide}</Link></li>
              <li><Link href={localePath(lang, "/contact")}>{f.visit}</Link></li>
              <li><Link href={localePath(lang, "/cart")}>{f.bag}</Link></li>
            </ul>
          </div>
          <div>
            <h4>{f.atelier}</h4>
            <ul>
              <li>{f.address1}</li>
              <li>{f.address2}</li>
              <li><a href={`tel:${storeSettings.phone}`} dir="ltr">{storeSettings.phone}</a></li>
              <li><a href={`mailto:${storeSettings.email}`}>{storeSettings.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {f.rights}</p>
          <p>{f.promises}</p>
        </div>
      </div>
    </footer>
  );
}
