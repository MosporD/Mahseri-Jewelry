"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type WishlistValue = { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void; remove: (id: string) => void };

const WishlistContext = createContext<WishlistValue | null>(null);
const WISHLIST_KEY = "mahseri_wishlist_v1";

/** Saved pieces, kept in this browser only (no account needed). */
export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from storage after hydration
      if (Array.isArray(saved)) setIds(saved.filter((id) => typeof id === "string"));
    } catch {
      // ignore a corrupt list
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  }, [ids, loaded]);

  const toggle = useCallback((id: string) => {
    setIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }, []);
  const remove = useCallback((id: string) => setIds((current) => current.filter((item) => item !== id)), []);

  const value = useMemo(() => ({ ids, has: (id: string) => ids.includes(id), toggle, remove }), [ids, toggle, remove]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used inside WishlistProvider");
  return value;
}
