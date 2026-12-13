import Link from "next/link";
import { getDict, localePath, type Lang } from "@/src/i18n";

export function AboutView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const a = t.about;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="breadcrumb">
            <Link href={localePath(lang, "/")}>{t.nav.home}</Link> &nbsp;/&nbsp; {a.crumb}
          </p>
          <h1>{a.title}</h1>
          <p>{a.intro}</p>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <div className="frame">
            <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
              <circle cx="100" cy="100" r="62" stroke="#d8bc7e" strokeWidth="8" />
              <circle cx="100" cy="100" r="48" stroke="rgba(216,188,126,0.45)" strokeWidth="1.6" />
              <circle cx="100" cy="38" r="7" fill="#d8bc7e" />
            </svg>
          </div>
          <div>
            <p className="eyebrow">{a.since}</p>
            <h2>{a.heading}</h2>
            {a.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <div className="stat-band">
            {a.stats.map(([value, text]) => (
              <div key={text}><strong>{value}</strong><span>{text}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <p className="eyebrow">{a.journeyEyebrow}</p>
            <h2>{a.journeyTitle}</h2>
          </div>
          <div className="timeline">
            {a.timeline.map(([year, title, text]) => (
              <div className="timeline-item" key={year}>
                <p className="year">{year}</p>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tinted">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{a.valuesEyebrow}</p>
            <h2>{a.valuesTitle}</h2>
          </div>
          <div className="value-grid">
            {a.values.map(([num, title, text]) => (
              <article className="value-card" key={num}>
                <span className="num">{num}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section cta-band">
        <div className="container">
          <p className="eyebrow">{a.ctaEyebrow}</p>
          <h2>{a.ctaTitle}</h2>
          <p>{a.ctaText}</p>
          <Link className="btn btn-gold" href={localePath(lang, "/shop")}>{a.ctaButton}</Link>
        </div>
      </section>
    </>
  );
}
