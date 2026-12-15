"use client";

import { FormEvent, useState } from "react";
import { useLang } from "./lang-provider";

export function ReviewForm({ productId }: { productId: string }) {
  const { t } = useLang();
  const r = t.reviews;
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rating) {
      setStatus(r.pickStars);
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set("rating", String(rating));
    form.set("product_id", productId);
    setSending(true);
    setStatus(r.sending);
    try {
      const response = await fetch("/api/reviews", { method: "POST", body: form });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error || r.failed);
        return;
      }
      setDone(true);
      setStatus("");
    } catch {
      setStatus(r.failed);
    } finally {
      setSending(false);
    }
  }

  if (done) return <p className="review-thanks">{r.thanks}</p>;
  if (!open) {
    return (
      <button className="btn btn-outline" type="button" onClick={() => setOpen(true)}>
        {r.write}
      </button>
    );
  }

  return (
    <form className="checkout-form review-form" onSubmit={submit}>
      <fieldset className="star-input">
        <legend>{r.yourRating}</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={value <= rating ? "on" : ""}
            aria-label={r.stars(value)}
            aria-pressed={value === rating}
            onClick={() => setRating(value)}
          >
            ★
          </button>
        ))}
      </fieldset>
      <div className="row-2">
        <div className="field">
          <label htmlFor="rv-name">{r.name}</label>
          <input id="rv-name" name="name" required maxLength={60} autoComplete="given-name" />
        </div>
        <div className="field">
          <label htmlFor="rv-city">{r.city}</label>
          <input id="rv-city" name="city" maxLength={40} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="rv-body">{r.body}</label>
        <textarea id="rv-body" name="body" rows={4} required minLength={10} maxLength={1200} />
      </div>
      <div className="field">
        <label htmlFor="rv-photo">{r.photo}</label>
        <input id="rv-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/heic" />
        <small className="nb-hint">{r.photoHint}</small>
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn btn-solid" type="submit" disabled={sending}>{r.submit}</button>
      <p className="nb-hint">{r.moderation}</p>
      {status ? <p className="form-status" role="status">{status}</p> : null}
    </form>
  );
}
