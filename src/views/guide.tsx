import Link from "next/link";
import { WhatsappIcon } from "@/components/whatsapp-icon";
import { getDict, localePath, type Lang } from "@/src/i18n";
import { storeSettings } from "@/src/lib/seed-data";
import { bangleSizes, ringSizes } from "@/src/lib/size-chart";

export function GuideView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const g = t.guide;
  const whatsappHref = `https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(g.whatsappMessage)}`;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {g.crumb}
          </p>
          <h1>{g.title}</h1>
          <p>{g.intro}</p>
          <nav className="guide-toc">
            <a href="#rings">{g.tocSize}</a>
            <a href="#bangles">{g.tocBangle}</a>
            <a href="#care">{g.tocCare}</a>
          </nav>
        </div>
      </section>

      <section className="section" id="rings">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{g.ringEyebrow}</p>
            <h2>{g.ringTitle}</h2>
          </div>
          <div className="guide-steps">
            {g.ringSteps.map(([title, text], index) => (
              <article className="guide-step" key={title}>
                <span className="guide-step-no">{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="guide-table-wrap">
            <table className="guide-table">
              <thead>
                <tr>{g.ringHead.map((head) => <th key={head}>{head}</th>)}</tr>
              </thead>
              <tbody>
                {ringSizes.map((row) => (
                  <tr key={row[0]}>{row.map((cell, index) => <td key={index} dir="ltr">{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="guide-note">{g.ringNote}</p>
        </div>
      </section>

      <section className="section section-tinted" id="bangles">
        <div className="container guide-two-col">
          <div>
            <div className="section-head">
              <p className="eyebrow">{g.bangleEyebrow}</p>
              <h2>{g.bangleTitle}</h2>
            </div>
            <p className="guide-lead">{g.bangleText}</p>
            <p className="guide-note">{g.bangleNote}</p>
          </div>
          <div className="guide-table-wrap">
            <table className="guide-table">
              <thead>
                <tr>{g.bangleHead.map((head) => <th key={head}>{head}</th>)}</tr>
              </thead>
              <tbody>
                {bangleSizes.map((row) => (
                  <tr key={row[0]}>{row.map((cell, index) => <td key={index} dir="ltr">{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" id="care">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{g.careEyebrow}</p>
            <h2>{g.careTitle}</h2>
          </div>
          <div className="service-grid guide-care-grid">
            {g.care.map(([title, text]) => (
              <article className="service-card" key={title}>
                <div className="icon">◆</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta-band">
        <div className="container">
          <h2>{g.ctaTitle}</h2>
          <p>{g.ctaText}</p>
          <a className="btn btn-whatsapp" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            <WhatsappIcon />
            {g.ctaButton}
          </a>
        </div>
      </section>
    </>
  );
}
