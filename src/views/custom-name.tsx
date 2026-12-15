import Link from "next/link";
import { NameNecklaceBuilder } from "@/components/name-necklace-builder";
import { getDict, localePath, seoMetadata, type Lang } from "@/src/i18n";
import { customGoldRates, getMetalSpot } from "@/src/lib/pricing";

export function customNameMetadata(lang: Lang) {
  const c = getDict(lang).custom;
  return seoMetadata(lang, "/custom-name", { title: c.metaTitle, description: c.metaDescription });
}

export async function CustomNameView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const c = t.custom;
  const rates = customGoldRates(await getMetalSpot().catch(() => null));

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {c.crumb}
          </p>
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <NameNecklaceBuilder rates={rates} />
        </div>
      </section>
    </>
  );
}
