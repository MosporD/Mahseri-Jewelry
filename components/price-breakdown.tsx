import { formatMoney, type Dict, type Lang } from "@/src/i18n";
import { FEE_KEYS, type PriceBreakdown } from "@/src/lib/fees";

/** Metal + itemised manufacturing costs, each with a one-line explanation. Shared by product pages and the name builder. */
export function PriceBreakdownTable({
  breakdown,
  lang,
  t,
  metalLabel,
  isSilver,
  totalLabel,
  showWeight = true
}: {
  breakdown: PriceBreakdown;
  lang: Lang;
  t: Dict;
  metalLabel: string;
  isSilver: boolean;
  totalLabel?: string;
  showWeight?: boolean;
}) {
  const f = t.fees;
  const money = (value: number) => formatMoney(lang, value);
  const lines = FEE_KEYS.filter((key) => breakdown.fees[key] > 0 || key === "premium");

  return (
    <div className="price-breakdown">
      <p className="pb-title">{f.title}</p>
      <dl>
        {showWeight ? (
          <div><dt>{f.weight}</dt><dd><bdi>{breakdown.weight.toFixed(1)} g</bdi></dd></div>
        ) : null}
        <div className="pb-metal">
          <dt>{f.metal(metalLabel, breakdown.rate.toFixed(2))}</dt>
          <dd>{money(breakdown.metal)}</dd>
        </div>
        <div className="pb-group">
          <dt>{f.manufacturingCosts}</dt>
          <dd>{money(breakdown.manufacturingTotal)}</dd>
        </div>
        {lines.map((key) => {
          const [label, help] = key === "premium" && isSilver ? f.silverPremium : f.lines[key];
          return (
            <div className="pb-fee" key={key}>
              <dt>
                {label}
                <small>{help}</small>
              </dt>
              <dd>{money(breakdown.fees[key])}</dd>
            </div>
          );
        })}
        <div className="pb-total"><dt>{totalLabel || f.total}</dt><dd>{money(breakdown.total)}</dd></div>
      </dl>
      <p className="pb-note">{f.note}</p>
    </div>
  );
}
