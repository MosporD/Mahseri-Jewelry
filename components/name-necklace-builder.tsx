"use client";

import { useMemo, useState } from "react";
import { formatMoney } from "@/src/i18n";
import {
  customFontFamilies,
  customNameConfig,
  customNameFonts,
  customNameKarats,
  customNameLengths,
  customNamePrice,
  encodeCustomId,
  isArabicText,
  validateName,
  type CustomFont,
  type CustomKarat,
  type CustomRates
} from "@/src/lib/custom-name";
import { storeSettings } from "@/src/lib/seed-data";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";
import { WhatsappIcon } from "./whatsapp-icon";

export function NameNecklaceBuilder({ rates }: { rates: CustomRates | null }) {
  const { lang, t } = useLang();
  const c = t.custom;
  const { addItem } = useCart();
  const [name, setName] = useState(c.namePlaceholder);
  const [font, setFont] = useState<CustomFont>("script");
  const [karat, setKarat] = useState<CustomKarat>("21K");
  const [length, setLength] = useState<number>(45);
  const [added, setAdded] = useState(false);

  const status = validateName(name);
  const valid = status === "ok";
  const spec = { name, font, karat, length };
  const price = useMemo(() => (rates && valid ? customNamePrice(spec, rates) : null), [rates, valid, name, font, karat, length]); // eslint-disable-line react-hooks/exhaustive-deps
  const arabic = isArabicText(name);
  const family = customFontFamilies[font][arabic ? "arabic" : "latin"];
  const shown = name.trim() || c.namePlaceholder;
  const karatLabel = karat === "21K" ? t.spot.k21 : t.spot.k18;
  const whatsappHref = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(
    c.whatsappMessage(name.trim() || "…", c.styles[font], karatLabel, length)
  )}`;

  function add() {
    if (!valid || !price) return;
    addItem(encodeCustomId(spec), 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="nb-layout">
      <div className="nb-preview" aria-label={c.previewLabel}>
        <svg className="nb-chain" viewBox="0 0 600 260" aria-hidden="true">
          <defs>
            <linearGradient id="nb-gold" x1="0" x2="1">
              <stop offset="0" stopColor="#a8823a" />
              <stop offset="0.5" stopColor="#f3d98e" />
              <stop offset="1" stopColor="#a8823a" />
            </linearGradient>
          </defs>
          <path d="M20 0 C 90 170, 200 228, 300 232 C 400 228, 510 170, 580 0" fill="none" stroke="url(#nb-gold)" strokeWidth="2.4" strokeDasharray="5 3" />
        </svg>
        <p
          className={`nb-name${karat === "18K" ? " is-18k" : ""}`}
          dir={arabic ? "rtl" : "ltr"}
          style={{ fontFamily: family, fontSize: `clamp(2.2rem, ${Math.max(4.5, 11 - shown.length * 0.55)}vw, ${Math.max(3.2, 6.4 - shown.length * 0.26)}rem)` }}
        >
          {shown}
        </p>
        <span className="nb-preview-label">{c.previewLabel}</span>
      </div>

      <div className="nb-controls">
        <div className="field">
          <label htmlFor="nb-name">{c.nameLabel}</label>
          <input
            id="nb-name"
            value={name}
            maxLength={24}
            autoComplete="off"
            dir="auto"
            onChange={(event) => setName(event.target.value)}
            aria-invalid={!valid}
            aria-describedby="nb-name-hint"
          />
          <small id="nb-name-hint" className={valid ? "nb-hint" : "nb-hint is-error"}>
            {valid ? c.nameHint(customNameConfig.minLetters, customNameConfig.maxLetters) : c.errors[status]}
          </small>
        </div>

        <fieldset className="nb-options">
          <legend>{c.styleLabel}</legend>
          {customNameFonts.map((value) => (
            <label key={value} className={`nb-chip${font === value ? " active" : ""}`}>
              <input type="radio" name="nb-font" value={value} checked={font === value} onChange={() => setFont(value)} />
              <span style={{ fontFamily: customFontFamilies[value][arabic ? "arabic" : "latin"] }}>{c.styles[value]}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="nb-options">
          <legend>{c.karatLabel}</legend>
          {customNameKarats.map((value) => (
            <label key={value} className={`nb-chip${karat === value ? " active" : ""}`}>
              <input type="radio" name="nb-karat" value={value} checked={karat === value} onChange={() => setKarat(value)} />
              <span>{value === "21K" ? t.spot.k21 : t.spot.k18}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="nb-options">
          <legend>{c.lengthLabel}</legend>
          {customNameLengths.map((value) => (
            <label key={value} className={`nb-chip${length === value ? " active" : ""}`}>
              <input type="radio" name="nb-length" value={value} checked={length === value} onChange={() => setLength(value)} />
              <span><bdi>{value}</bdi> {c.cm}</span>
            </label>
          ))}
        </fieldset>

        {rates ? (
          <dl className="nb-price">
            <div><dt>{c.weight}</dt><dd><bdi>{price ? `${price.weight.toFixed(1)} g` : "—"}</bdi></dd></div>
            <div><dt>{c.goldValue}</dt><dd>{price ? formatMoney(lang, price.gold) : "—"}</dd></div>
            <div><dt>{c.making}</dt><dd>{price ? formatMoney(lang, price.making) : "—"}</dd></div>
            <div className="nb-total"><dt>{c.total}</dt><dd>{price ? formatMoney(lang, price.total) : "—"}</dd></div>
          </dl>
        ) : (
          <p className="nb-unavailable">{c.unavailable}</p>
        )}

        <div className="nb-actions">
          {rates ? (
            <button className="btn btn-solid btn-wide" type="button" disabled={!valid || !price} onClick={add}>
              {added ? c.added : c.add}
            </button>
          ) : null}
          <a className="btn btn-whatsapp btn-wide" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <WhatsappIcon />
            {c.whatsapp}
          </a>
        </div>
        <p className="nb-note">{c.estimateNote}</p>
        <ul className="pd-trust">
          {c.promises.map((item) => <li key={item}>◇ {item}</li>)}
        </ul>
      </div>
    </div>
  );
}
