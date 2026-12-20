"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart-provider";
import type { Product } from "@/src/lib/types";
import { storeSettings } from "@/src/lib/seed-data";
import { formatMoney, label, localePath, productName } from "@/src/i18n";
import { useLang } from "./lang-provider";
import { customNamePrice, decodeCustomId, type CustomRates } from "@/src/lib/custom-name";
import type { Dict } from "@/src/i18n";

/** A made-to-order name necklace in the bag, priced with the same formula the server uses. */
function customProduct(id: string, rates: CustomRates | null, t: Dict): Product | null {
  const spec = decodeCustomId(id);
  if (!spec || !rates) return null;
  const price = customNamePrice(spec, rates);
  return {
    id,
    sku: "CUSTOM-NAME",
    name: t.custom.cartName(spec.name),
    collection: spec.karat === "925" ? "silver" : "gold",
    category: "Necklaces",
    material: spec.karat === "925" ? "925 Silver" : `${spec.karat} Gold`,
    gender: "Both",
    price: price.total,
    weight: `${price.weight.toFixed(1)} g`,
    image: "/assets/art/precious-stone.svg"
  };
}

const GIFT_MESSAGE_MAX = 250;
const MAX_QTY = 20;

export function CartPageClient({ products, customRates }: { products: Product[]; customRates: CustomRates | null }) {
  const { items, updateItem, removeItem, clearCart } = useCart();
  const { lang, t } = useLang();
  const c = t.cart;
  const money = (value: number) => formatMoney(lang, value);
  const [status, setStatus] = useState("");
  const [success, setSuccess] = useState("");
  const [giftWrap, setGiftWrap] = useState(false);
  const [sending, setSending] = useState(false);
  // One id per checkout attempt: a repeat of the same submit returns the first order on the server.
  const checkoutId = useRef<string | null>(null);
  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  // Every bag item stays visible. One that is gone or can't be priced right now blocks checkout
  // instead of silently dropping out of the order.
  const lines = items.map((item) => {
    const product = productMap.get(item.productId) || customProduct(item.productId, customRates, t);
    const problem: "missing" | "unpriced" | null = !product ? "missing" : !(product.price > 0) ? "unpriced" : null;
    return { item, product, problem, lineTotal: problem || !product ? 0 : product.price * item.qty };
  });
  const blocked = lines.some((line) => line.problem);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = subtotal >= storeSettings.freeShippingThreshold || subtotal === 0 ? 0 : storeSettings.shippingFlat;
  const total = subtotal + shipping;
  const deposit = Math.round(total * 0.4);
  const balance = total - deposit;

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!lines.length || blocked || sending) return;
    setSending(true);
    setStatus(c.sending);
    const form = new FormData(event.currentTarget);
    checkoutId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
        checkout_id: checkoutId.current,
        customer_name: String(form.get("name") || ""),
        customer_phone: String(form.get("phone") || ""),
        customer_email: String(form.get("email") || ""),
        city: String(form.get("city") || ""),
        address: String(form.get("address") || ""),
        payment_method: String(form.get("payment") || "cod"),
        notes: String(form.get("notes") || ""),
        gift_wrap: giftWrap,
        gift_message: giftWrap ? String(form.get("gift_message") || "").trim() : "",
        subtotal,
        shipping,
        total,
        deposit_due: deposit,
        balance_due: balance,
        items: lines.map((line) => ({
          product_id: line.item.productId,
          name: line.product?.name ?? "",
          quantity: line.item.qty,
          unit_price: line.product?.price ?? 0,
          line_total: line.lineTotal
        }))
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error || c.failed);
        return;
      }
      clearCart();
      setSuccess(String(result.orderNumber || result.id || ""));
      setStatus("");
    } catch {
      // Keep the same checkout id: if the first request did reach the server, a retry returns that order.
      setStatus(c.networkError);
    } finally {
      setSending(false);
    }
  }

  if (success) {
    return (
      <div className="order-success">
        <div className="check">✓</div>
        <h2>{c.successTitle}</h2>
        <p className="order-no">{c.orderLabel} {success}</p>
        <p>{c.successText}</p>
        <Link className="btn btn-outline" href={localePath(lang, "/shop")}>{c.continue}</Link>
      </div>
    );
  }

  return (
    <>
      {!lines.length ? (
        <div>
          <p className="empty-note">{c.empty}</p>
          <p style={{ textAlign: "center" }}><Link className="btn btn-solid" href={localePath(lang, "/shop")}>{c.browse}</Link></p>
        </div>
      ) : null}
      <div className="cart-layout">
      <div className="cart-table">
        {lines.length ? (
          lines.map((line) => (
            <article className="cart-line" key={line.item.productId}>
              <div>
                <div className="cl-thumb">
                  <Image
                    src={line.product?.image || "/assets/art/precious-stone.svg"}
                    alt=""
                    width={74}
                    height={74}
                  />
                </div>
              </div>
              <div>
                {line.product ? (
                  <>
                    <h4>{productName(line.product, lang)}</h4>
                    <p className="cl-meta">
                      {label(t.materials, line.product.material)} · <bdi>{line.product.weight}</bdi>
                      {line.problem ? "" : <> · {money(line.product.price)} {c.each}</>}
                    </p>
                  </>
                ) : (
                  <h4>{c.itemMissing}</h4>
                )}
                {line.problem === "unpriced" ? <p className="form-status" role="alert">{c.itemUnpriced}</p> : null}
                <div className="cl-qty">
                  <button type="button" aria-label={c.decrease} onClick={() => updateItem(line.item.productId, Math.max(1, line.item.qty - 1))}>−</button>
                  <span>{line.item.qty}</span>
                  <button type="button" aria-label={c.increase} disabled={line.item.qty >= MAX_QTY} onClick={() => updateItem(line.item.productId, Math.min(MAX_QTY, line.item.qty + 1))}>+</button>
                  <button type="button" onClick={() => removeItem(line.item.productId)}>{c.remove}</button>
                </div>
              </div>
              <div>
                <p className="cl-price">{line.problem ? t.card.priceOnRequest : money(line.lineTotal)}</p>
              </div>
            </article>
          ))
        ) : (
          null
        )}
      </div>
      <aside className="summary-card">
        <h3>{c.summary}</h3>
        <div className="summary-row"><span>{c.subtotal}</span><span>{money(subtotal)}</span></div>
        <div className="summary-row"><span>{c.delivery}</span><span>{shipping ? money(shipping) : c.free}</span></div>
        <p className="free-ship-note">
          {subtotal > 0 && subtotal < storeSettings.freeShippingThreshold
            ? c.addForFree(money(storeSettings.freeShippingThreshold - subtotal))
            : c.freeApplies}
        </p>
        <div className="summary-row total"><span>{c.total}</span><span>{money(total)}</span></div>
        <form className="checkout-form" onSubmit={submitOrder}>
          <div className="field"><label htmlFor="co-name">{c.name}</label><input id="co-name" name="name" required autoComplete="name" /></div>
          <div className="row-2">
            <div className="field"><label htmlFor="co-phone">{c.phone}</label><input id="co-phone" name="phone" required placeholder="07X XXX XXXX" autoComplete="tel" inputMode="tel" dir="ltr" /></div>
            <div className="field"><label htmlFor="co-city">{c.city}</label><select id="co-city" name="city">{storeSettings.cities.map((city) => <option key={city} value={city}>{label(t.cities, city)}</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="co-email">{c.email}</label><input id="co-email" name="email" type="email" placeholder="you@example.com" dir="ltr" /></div>
          <div className="field"><label htmlFor="co-address">{c.address}</label><textarea id="co-address" name="address" required rows={2} /></div>
          <div className="field">
            <label>{c.payment}</label>
            <div className="pay-options">
              {["cod", "cliq", "whatsapp", "card"].map((method) => (
                <label className="pay-option" key={method}>
                  <input defaultChecked={method === "cod"} name="payment" type="radio" value={method} />
                  <span>{c.pay[method][0]}<small>{c.pay[method][1]}</small></span>
                </label>
              ))}
            </div>
            <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "0.65rem" }}>
              {c.depositLine(money(deposit), money(balance))}
            </p>
            <p style={{ fontSize: "0.76rem", color: "var(--muted)", marginTop: "0.35rem" }}>
              {c.aliases} <strong>MosporD</strong> {c.or} <strong dir="ltr">00962797157007</strong>.
            </p>
          </div>
          <div className="field gift-field">
            <label className="gift-toggle">
              <input type="checkbox" name="gift_wrap" checked={giftWrap} onChange={(event) => setGiftWrap(event.target.checked)} />
              <span>{c.giftWrap}<small>{c.giftWrapHint}</small></span>
            </label>
            {giftWrap ? (
              <div className="gift-message">
                <label htmlFor="co-gift-message">{c.giftMessage}</label>
                <textarea id="co-gift-message" name="gift_message" rows={3} maxLength={GIFT_MESSAGE_MAX} placeholder={c.giftMessagePlaceholder} />
                <small>{c.giftMessageHint(GIFT_MESSAGE_MAX)}</small>
              </div>
            ) : null}
          </div>
          <div className="field"><label htmlFor="co-notes">{c.notes}</label><textarea id="co-notes" name="notes" rows={2} /></div>
          {blocked ? <p className="form-status" role="alert">{c.fixBag}</p> : null}
          <button className="btn btn-gold btn-wide" type="submit" disabled={!lines.length || blocked || sending}>{sending ? c.sending : c.placeOrder}</button>
          <p style={{ fontSize: "0.76rem", color: "var(--muted)", textAlign: "center" }}>
            {c.confirmNote}
          </p>
          {status ? <p className="form-status">{status}</p> : null}
        </form>
      </aside>
    </div>
    </>
  );
}
