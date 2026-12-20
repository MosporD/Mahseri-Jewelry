"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";

export function ProductPurchaseControls({
  productId,
  disabled
}: {
  productId: string;
  disabled?: boolean;
}) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const { t } = useLang();

  return (
    <div className="qty-row">
      <div className="qty-control" aria-label={t.product.quantity}>
        <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))}>−</button>
        <output>{qty}</output>
        <button type="button" onClick={() => setQty((value) => Math.min(20, value + 1))}>+</button>
      </div>
      <button
        className="btn btn-solid"
        disabled={disabled}
        onClick={() => {
          addItem(productId, qty);
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1600);
        }}
        style={{ flex: 1 }}
        type="button"
      >
        {added ? t.card.added : t.card.add}
      </button>
    </div>
  );
}
