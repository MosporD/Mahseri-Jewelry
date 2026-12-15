"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext } from "react";
import { getDict, langFromPath, type Dict, type Lang } from "@/src/i18n";

const LangContext = createContext<{ lang: Lang; t: Dict }>({ lang: "en", t: getDict("en") });

/** Reads the language from the URL (/ar/... is Arabic) and sets direction for the whole page shell. */
export function LangShell({ children }: { children: React.ReactNode }) {
  const lang = langFromPath(usePathname() || "/");
  return (
    <LangContext.Provider value={{ lang, t: getDict(lang) }}>
      <div className="lang-shell" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        {children}
      </div>
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
