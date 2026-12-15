import Link from "next/link";
import { getDict, localePath, type Lang } from "@/src/i18n";
import { storeSettings } from "@/src/lib/seed-data";
import { WhatsappIcon } from "./whatsapp-icon";

/** Shown instead of an empty grid: the category exists in the atelier, just not online yet. */
export function ComingSoon({ lang, what }: { lang: Lang; what: string }) {
  const t = getDict(lang).comingSoon;
  const href = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(t.message(what))}`;
  return (
    <div className="coming-soon">
      <p className="eyebrow">{t.eyebrow}</p>
      <h2>{t.title(what)}</h2>
      <p>{t.text}</p>
      <div className="coming-soon-actions">
        <a className="btn btn-whatsapp" href={href} target="_blank" rel="noopener noreferrer">
          <WhatsappIcon />
          {t.button}
        </a>
        <Link className="btn btn-outline" href={localePath(lang, "/shop")}>{t.browse}</Link>
      </div>
    </div>
  );
}
