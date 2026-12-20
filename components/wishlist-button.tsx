"use client";

import { useLang } from "./lang-provider";
import { useWishlist } from "./wishlist-provider";

export function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
      <path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.8 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.4 0 5.7 3.3 4.5 6.7-1.7 4.7-9.2 9.3-9.2 9.3z" />
    </svg>
  );
}

export function WishlistButton({ productId, variant = "icon" }: { productId: string; variant?: "icon" | "text" }) {
  const { t } = useLang();
  const { has, toggle } = useWishlist();
  const saved = has(productId);
  const text = saved ? t.wishlist.saved : t.wishlist.save;
  return (
    <button
      type="button"
      className={`wish-btn wish-${variant}${saved ? " is-saved" : ""}`}
      aria-pressed={saved}
      aria-label={variant === "icon" ? text : undefined}
      title={text}
      onClick={() => toggle(productId)}
    >
      <HeartIcon filled={saved} />
      {variant === "text" ? <span>{text}</span> : null}
    </button>
  );
}
