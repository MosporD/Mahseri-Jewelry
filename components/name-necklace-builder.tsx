"use client";

import { useEffect, useMemo, useState } from "react";
import {
  customFontFamilies,
  customNameChains,
  customNameConfig,
  customNameFonts,
  customNameKarats,
  customNameLengths,
  clampGrams,
  gramsRange,
  customNamePrice,
  encodeCustomId,
  isArabicText,
  validateName,
  type CustomChain,
  type CustomFont,
  type CustomKarat,
  type CustomNameSpec,
  type CustomRates
} from "@/src/lib/custom-name";
import { findDesign, nameDesigns } from "@/src/content/name-designs";
import { storeSettings } from "@/src/lib/seed-data";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";
import { NameNecklacePreview } from "./name-necklace-preview";
import { PriceBreakdownTable } from "./price-breakdown";
import { WhatsappIcon } from "./whatsapp-icon";

type Upload = { preview: string; ref?: string; state: "uploading" | "done" | "error" };

export function NameNecklaceBuilder({ rates }: { rates: CustomRates | null }) {
  const { lang, t } = useLang();
  const c = t.custom;
  const { addItem } = useCart();
  const [name, setName] = useState(c.namePlaceholder);
  const [font, setFont] = useState<CustomFont>("ornate");
  const [karat, setKarat] = useState<CustomKarat>("21K");
  const [chain, setChain] = useState<CustomChain>("cable");
  const [length, setLength] = useState<number>(45);
  /** What the customer typed; empty means "use our standard weight". */
  const [gramsInput, setGramsInput] = useState("");
  const [upload, setUpload] = useState<Upload | null>(null);
  const [design, setDesign] = useState<string | undefined>(undefined);
  const [showPhoto, setShowPhoto] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => () => {
    if (upload?.preview) URL.revokeObjectURL(upload.preview);
  }, [upload?.preview]);

  const status = validateName(name);
  const valid = status === "ok";
  const ref = upload?.state === "done" ? upload.ref : undefined;
  const basis = { name: valid ? name : c.namePlaceholder, chain, length };
  const range = gramsRange(basis);
  const typed = Number(gramsInput.replace(",", "."));
  const typedOk = gramsInput.trim() !== "" && Number.isFinite(typed);
  const grams = typedOk ? clampGrams(typed, basis) : range.standard;
  const outOfRange = typedOk && grams !== Math.round(typed * 10) / 10;
  const spec: CustomNameSpec = { name, font, karat, length, chain, grams, ...(design ? { design } : ref ? { ref } : {}) };
  const price = useMemo(() => (rates && valid ? customNamePrice(spec, rates) : null), [rates, valid, name, font, karat, length, chain, grams, ref, design]); // eslint-disable-line react-hooks/exhaustive-deps
  const arabic = isArabicText(name);
  const family = customFontFamilies[font][arabic ? "arabic" : "latin"];
  const shown = name.trim() || c.namePlaceholder;
  const whatsappHref = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(
    c.whatsappMessage(name.trim() || "…", c.styles[font], c.metals[karat], c.chains[chain], length, grams.toFixed(1)) + (design ? c.whatsappDesign(design) : ref ? c.whatsappRef(ref) : "")
  )}`;

  async function choosePhoto(file: File | undefined) {
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setDesign(undefined);
    setUpload({ preview, state: "uploading" });
    setShowPhoto(true);
    const form = new FormData();
    form.set("photo", file);
    form.set("name", name);
    form.set("details", `${c.metals[karat]} · ${c.chains[chain]} ${length} cm · ${grams.toFixed(1)} g`);
    try {
      const response = await fetch("/api/custom-design", { method: "POST", body: form });
      const result = await response.json().catch(() => ({}));
      setUpload(response.ok && result.ref ? { preview, ref: result.ref, state: "done" } : { preview, state: "error" });
    } catch {
      setUpload({ preview, state: "error" });
    }
  }

  function add() {
    if (!valid || !price || upload?.state === "uploading") return;
    addItem(encodeCustomId(spec), 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  const picked = findDesign(design);
  const photoMode = Boolean((upload || picked) && showPhoto);
  const photoSrc = picked ? picked.image : upload?.preview;

  function pickDesign(code: string | undefined) {
    setDesign(code);
    if (code) {
      setUpload(null);
      setShowPhoto(true);
    }
  }

  return (
    <div className="nb-layout">
      <div className="nb-preview-col">
        <div className={`nb-preview${photoMode ? " is-photo" : ""}`}>
          {photoMode && photoSrc ? (
            <figure className="nb-photo">
              {/* eslint-disable-next-line @next/next/no-img-element -- catalogue design or local preview of the customer's photo */}
              <img src={photoSrc} alt="" />
              <figcaption>{picked ? c.designCaption(picked.code, shown) : c.photoCaption(shown)}</figcaption>
            </figure>
          ) : (
            <NameNecklacePreview
              name={shown}
              family={family}
              rtl={arabic}
              font={font}
              karat={karat}
              chain={chain}
              weight={grams / range.standard}
              label={c.previewLabel}
            />
          )}
        </div>
        {upload || picked ? (
          <button type="button" className="text-link nb-toggle" onClick={() => setShowPhoto((value) => !value)}>
            {showPhoto ? c.showName : c.showPhoto}
          </button>
        ) : null}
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
          <legend>{c.metalLabel}</legend>
          {customNameKarats.map((value) => (
            <label key={value} className={`nb-chip nb-metal nb-metal-${value}${karat === value ? " active" : ""}`}>
              <input type="radio" name="nb-karat" value={value} checked={karat === value} onChange={() => setKarat(value)} />
              <span><i aria-hidden="true" />{c.metals[value]}</span>
            </label>
          ))}
        </fieldset>

        {nameDesigns.length ? (
          <fieldset className="nb-options nb-designs">
            <legend>{c.designsTitle}</legend>
            <p className="nb-hint nb-weight-hint">{c.designsText}</p>
            <label className={`nb-design${design ? "" : " active"}`}>
              <input type="radio" name="nb-design" checked={!design} onChange={() => pickDesign(undefined)} />
              <span className="nb-design-none">{c.designNone}</span>
            </label>
            {nameDesigns.map((item) => (
              <label key={item.code} className={`nb-design${design === item.code ? " active" : ""}`}>
                <input type="radio" name="nb-design" checked={design === item.code} onChange={() => pickDesign(item.code)} />
                {/* eslint-disable-next-line @next/next/no-img-element -- small catalogue thumbnail */}
                <img src={item.image} alt="" loading="lazy" />
                <small>{item.code}</small>
              </label>
            ))}
          </fieldset>
        ) : null}

        {picked ? null : (
        <fieldset className="nb-options">
          <legend>{c.styleLabel}</legend>
          {customNameFonts.map((value) => (
            <label key={value} className={`nb-chip${font === value ? " active" : ""}`}>
              <input type="radio" name="nb-font" value={value} checked={font === value} onChange={() => setFont(value)} />
              <span style={{ fontFamily: customFontFamilies[value][arabic ? "arabic" : "latin"] }}>{c.styles[value]}</span>
            </label>
          ))}
        </fieldset>
        )}

        <fieldset className="nb-options">
          <legend>{c.chainLabel}</legend>
          {customNameChains.map((value) => (
            <label key={value} className={`nb-chip nb-chain-chip${chain === value ? " active" : ""}`}>
              <input type="radio" name="nb-chain" value={value} checked={chain === value} onChange={() => setChain(value)} />
              <span>
                <svg viewBox="0 0 60 12" aria-hidden="true"><ChainSwatch chain={value} /></svg>
                {c.chains[value]}
              </span>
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

        <div className="field nb-grams">
          <label htmlFor="nb-grams">{c.weightLabel}</label>
          <div className="nb-grams-row">
            <button type="button" aria-label="−0.1" onClick={() => setGramsInput(clampGrams(grams - 0.1, basis).toFixed(1))}>−</button>
            <input
              id="nb-grams"
              type="number"
              inputMode="decimal"
              step="0.1"
              min={range.min}
              max={range.max}
              placeholder={range.standard.toFixed(1)}
              value={gramsInput}
              onChange={(event) => setGramsInput(event.target.value)}
              onBlur={() => typedOk && setGramsInput(grams.toFixed(1))}
              aria-describedby="nb-grams-hint"
            />
            <span className="nb-grams-unit">{c.grams}</span>
            <button type="button" aria-label="+0.1" onClick={() => setGramsInput(clampGrams(grams + 0.1, basis).toFixed(1))}>+</button>
          </div>
          <small id="nb-grams-hint" className={outOfRange ? "nb-hint is-error" : "nb-hint"}>
            {outOfRange ? c.weightLimit(range.min.toFixed(1), range.max.toFixed(1)) : c.weightHint(range.standard.toFixed(1), range.min.toFixed(1), range.max.toFixed(1))}
          </small>
        </div>

        <div className="nb-upload">
          <div>
            <p className="nb-upload-title">📷 {c.uploadTitle}</p>
            <p className="nb-hint">{c.uploadText}</p>
          </div>
          <div className="nb-upload-actions">
            <label className="btn btn-outline nb-upload-btn">
              {upload ? c.uploadChange : c.uploadButton}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" onChange={(event) => choosePhoto(event.target.files?.[0])} />
            </label>
            {upload ? (
              <button type="button" className="text-link" onClick={() => setUpload(null)}>{c.uploadRemove}</button>
            ) : null}
          </div>
          {upload ? (
            <p className={`nb-hint${upload.state === "error" ? " is-error" : ""}`} role="status">
              {upload.state === "uploading" ? c.uploading : upload.state === "done" && upload.ref ? c.uploaded(upload.ref) : c.uploadFailed}
            </p>
          ) : null}
        </div>

        {rates ? (
          price ? (
            <PriceBreakdownTable
              breakdown={price}
              lang={lang}
              t={t}
              metalLabel={c.metals[karat]}
              isSilver={karat === "925"}
              totalLabel={c.total}
            />
          ) : (
            <p className="nb-unavailable">{c.errors[status] || c.unavailable}</p>
          )
        ) : (
          <p className="nb-unavailable">{c.unavailable}</p>
        )}
        {ref ? <p className="nb-note">{c.photoNote}</p> : null}

        <div className="nb-actions">
          {rates ? (
            <button className="btn btn-solid btn-wide" type="button" disabled={!valid || !price || upload?.state === "uploading"} onClick={add}>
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

function ChainSwatch({ chain }: { chain: CustomChain }) {
  const d = "M2 6 H58";
  const color = "currentColor";
  if (chain === "box") return <path d={d} stroke={color} strokeWidth="4" strokeDasharray="4 1.5" fill="none" />;
  if (chain === "rope") return <path d={d} stroke={color} strokeWidth="5" strokeDasharray="2 1.6" fill="none" />;
  if (chain === "singapore")
    return (
      <>
        <path d="M2 4.6 H58" stroke={color} strokeWidth="2.2" strokeDasharray="5 2.5" fill="none" />
        <path d="M2 7.4 H58" stroke={color} strokeWidth="2.2" strokeDasharray="5 2.5" strokeDashoffset="3.7" fill="none" opacity="0.7" />
      </>
    );
  if (chain === "figaro") return <path d={d} stroke={color} strokeWidth="3" strokeDasharray="11 2 4 2 4 2 4 2" strokeLinecap="round" fill="none" />;
  return <path d={d} stroke={color} strokeWidth="3" strokeDasharray="6 3" strokeLinecap="round" fill="none" />;
}
