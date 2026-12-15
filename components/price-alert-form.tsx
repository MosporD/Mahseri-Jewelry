"use client";

import { FormEvent, useState } from "react";
import type { GoldRates } from "@/src/lib/types";
import { useLang } from "./lang-provider";

/** "Tell me when 21K drops below X JOD/g" sign-up. */
export function PriceAlertForm({ rates }: { rates: GoldRates | null }) {
  const { lang, t } = useLang();
  const a = t.priceAlert;
  const [karat, setKarat] = useState<"21K" | "18K">("21K");
  const current = rates ? (karat === "21K" ? rates.k21 : rates.k18) : 0;
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    setStatus(a.sending);
    try {
      const response = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form.entries()), karat, lang })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error || a.failed);
        return;
      }
      setDone(true);
      setStatus("");
    } catch {
      setStatus(a.failed);
    } finally {
      setSending(false);
    }
  }

  if (done) return <div className="price-alert"><p className="review-thanks">{a.thanks}</p></div>;

  return (
    <form className="price-alert" onSubmit={submit}>
      <div className="price-alert-head">
        <span aria-hidden="true">🔔</span>
        <div>
          <h3>{a.title}</h3>
          <p>{a.text}</p>
        </div>
      </div>
      <div className="price-alert-fields">
        <div className="nb-options" role="radiogroup" aria-label={a.karat}>
          {(["21K", "18K"] as const).map((value) => (
            <label key={value} className={`nb-chip${karat === value ? " active" : ""}`}>
              <input type="radio" name="pa-karat" checked={karat === value} onChange={() => setKarat(value)} />
              <span>{value === "21K" ? t.spot.k21 : t.spot.k18}</span>
            </label>
          ))}
        </div>
        <div className="field">
          <label htmlFor="pa-target">{a.target}</label>
          <input
            key={karat}
            id="pa-target"
            name="target"
            type="number"
            inputMode="decimal"
            step="0.05"
            min={current ? (current * 0.5).toFixed(2) : undefined}
            max={current ? (current - 0.01).toFixed(2) : undefined}
            defaultValue={current ? (Math.floor(current * 0.97 * 2) / 2).toFixed(2) : ""}
            required
            dir="ltr"
          />
          {current ? <small className="nb-hint">{a.today(current.toFixed(2))}</small> : null}
        </div>
        <div className="field">
          <label htmlFor="pa-phone">{a.phone}</label>
          <input id="pa-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="07X XXX XXXX" required dir="ltr" />
        </div>
        <div className="field">
          <label htmlFor="pa-name">{a.name}</label>
          <input id="pa-name" name="name" autoComplete="given-name" maxLength={60} />
        </div>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn btn-solid" type="submit" disabled={sending}>{a.submit}</button>
      <p className="nb-hint">{a.privacy}</p>
      {status ? <p className="form-status" role="status">{status}</p> : null}
    </form>
  );
}
