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

            <div className="google-card">
              <div className="google-card-head">
                <svg viewBox="0 0 48 48" aria-hidden="true" width="28" height="28">
                  <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.6 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
                  <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z" />
                  <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z" />
                </svg>
                <div>
                  <h3>{c.googleTitle}</h3>
                  <p>{c.googleText}</p>
                </div>
              </div>
              <div className="google-card-actions">
                <a className="btn btn-solid" href={storeSettings.directionsUrl} target="_blank" rel="noopener noreferrer">{c.directions}</a>
                <a className="btn btn-outline" href={storeSettings.googleProfileUrl} target="_blank" rel="noopener noreferrer">{c.googleProfile}</a>
                <a className="btn btn-outline" href={storeSettings.googleReviewUrl} target="_blank" rel="noopener noreferrer">★ {c.googleReview}</a>
              </div>
            </div>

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
