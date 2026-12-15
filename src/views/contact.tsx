import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { storeSettings } from "@/src/lib/seed-data";
import { getDict, localePath, type Lang } from "@/src/i18n";

export function ContactView({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const c = t.contact;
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
        <div className="container contact-layout">
          <div className="contact-card">
            <ContactRow title={c.atelier} icon="◇">
              <p>{t.footer.address1}<br />{t.footer.address2}</p>
              <p>
                <a href="https://www.google.com/maps/place/Al+Mahseri+Jewellery/@31.9316289,35.9368612,17z" target="_blank" rel="noopener noreferrer">
                  {c.openMaps}
                </a>
              </p>
            </ContactRow>
            <ContactRow title={c.call} icon="☎">
              <p>
                <a href={`tel:${storeSettings.phone}`} dir="ltr">{storeSettings.phone}</a><br />
                <a href={`https://wa.me/${storeSettings.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  {c.messageWhatsapp}
                </a>
              </p>
            </ContactRow>
            <ContactRow title={c.write} icon="✉">
              <p><a href={`mailto:${storeSettings.email}`}>{storeSettings.email}</a></p>
            </ContactRow>
            <ContactRow title={c.instagram} icon="◎">
              <p><a href="https://www.instagram.com/almahserijewellery/" target="_blank" rel="noopener noreferrer">@almahserijewellery</a></p>
            </ContactRow>
            <ContactRow title={c.hours} icon="◷">
              <table className="hours-table">
                <tbody>
                  {c.days.map(([day, hours]) => (
                    <tr key={day}><td>{day}</td><td dir="ltr">{hours}</td></tr>
                  ))}
                </tbody>
              </table>
            </ContactRow>
          </div>

          <div>
            <div className="section-head" style={{ marginBottom: "2rem" }}>
              <p className="eyebrow">{c.formEyebrow}</p>
              <h2>{c.formTitle}</h2>
            </div>
            <ContactForm />

            <div className="map-frame">
              <iframe
                title={c.mapTitle}
                src={`https://maps.google.com/maps?q=31.9316289,35.9368612&hl=${lang}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tinted">
        <div className="container">
          <div className="section-head center">
            <p className="eyebrow">{c.faqEyebrow}</p>
            <h2>{c.faqTitle}</h2>
          </div>
          <div className="faq">
            {c.faq.map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary>{question}</summary>
                <div className="faq-body">{answer}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ContactRow({
  title,
  icon,
  children
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div className="contact-row">
      <div className="icon">{icon}</div>
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  );
}
