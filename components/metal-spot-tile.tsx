import { getDict, type Lang } from "@/src/i18n";
import { goldRatesJod } from "@/src/lib/pricing";
import type { MetalSpot, ProductCollection } from "@/src/lib/types";

function perGram(value: number) {
  return value.toLocaleString("en-JO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Local per-gram price in JOD, the way gold is quoted in Jordan: 21K and 18K side by side. */
export function MetalSpotTile({
  collection,
  spot,
  lang = "en"
}: {
  collection: ProductCollection;
  spot: MetalSpot | null;
  lang?: Lang;
}) {
  if (collection !== "gold" && collection !== "silver") return null;
  const t = getDict(lang).spot;

  if (collection === "silver") {
    const silver = (spot?.silver || 0) * 0.925;
    return (
      <aside className="metal-spot-tile spot-card" aria-live="polite">
        <span className="spot-tile-label">{t.silverNow}</span>
        {silver > 0 ? (
          <>
            <strong>
              <bdi>{perGram(silver)}</bdi> <small>{t.perGram}</small>
            </strong>
            <span className="spot-tile-meta">{t.silverMeta}</span>
          </>
        ) : (
          <span className="spot-tile-meta">{t.unavailable}</span>
        )}
      </aside>
    );
  }

  const rates = goldRatesJod(spot);
  return (
    <aside className="metal-spot-tile gold-rate-tile spot-card" aria-live="polite">
      <span className="spot-tile-label">{t.tileTitle}</span>
      {rates ? (
        <>
          <div className="gold-rate-row">
            <span>{t.k21}</span>
            <strong><bdi>{perGram(rates.k21)}</bdi> <small>{t.perGram}</small></strong>
          </div>
          <div className="gold-rate-row">
            <span>{t.k18}</span>
            <strong><bdi>{perGram(rates.k18)}</bdi> <small>{t.perGram}</small></strong>
          </div>
          <span className="spot-tile-meta">{t.k24} <bdi>{perGram(rates.k24)}</bdi> · {t.tileNote}</span>
        </>
      ) : (
        <span className="spot-tile-meta">{t.unavailable}</span>
      )}
    </aside>
  );
}
