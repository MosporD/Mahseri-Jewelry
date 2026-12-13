import { getDict, type Lang } from "@/src/i18n";
import { karatFactor } from "@/src/lib/pricing";
import type { MetalSpot, ProductCollection } from "@/src/lib/types";

function perGram(value: number) {
  return value.toLocaleString("en-JO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Local per-gram price in JOD, the way gold is quoted in Jordan (21K first). */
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
  const isGold = collection === "gold";
  const gram24 = spot?.gold24 || 0;
  const silver = spot?.silver || 0;
  const value = isGold ? gram24 * karatFactor["21K"] : silver * 0.925;
  const available = value > 0;

  return (
    <aside className="metal-spot-tile spot-card" aria-live="polite">
      <span className="spot-tile-label">{isGold ? t.goldNow : t.silverNow}</span>
      {available ? (
        <>
          <strong>
            {perGram(value)} <small>{t.perGram}</small>
          </strong>
          <span className="spot-tile-meta">
            {isGold ? t.goldMeta(perGram(gram24), perGram(gram24 * karatFactor["18K"])) : t.silverMeta}
          </span>
        </>
      ) : (
        <span className="spot-tile-meta">{t.unavailable}</span>
      )}
    </aside>
  );
}
