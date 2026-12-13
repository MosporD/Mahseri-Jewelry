"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import { useLang } from "./lang-provider";

export function AddToCartButton({
  productId,
  disabled = false,
  label
}: {
  productId: string;
  disabled?: boolean;
  label?: string;
}) {
  const { t } = useLang();
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  return (
    <button
      className="btn btn-solid"
      disabled={disabled}
      onClick={() => {
        addItem(productId, 1);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      type="button"
    >
      {added ? t.card.added : label || t.card.add}
    </button>
  );
}
