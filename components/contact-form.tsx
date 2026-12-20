"use client";

import { FormEvent, useState } from "react";
import { storeSettings } from "@/src/lib/seed-data";
import { useLang } from "./lang-provider";

export function ContactForm() {
  const { t } = useLang();
  const c = t.contact;
  const [status, setStatus] = useState("");

  /** Enquiries go straight to the atelier's WhatsApp with the message filled in. */
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) || "").trim();
    if (get("website")) return;
    const text = [get("message"), "", `— ${get("name")} (${get("contact")})`, get("subject") ? `${c.interested}: ${get("subject")}` : ""]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${storeSettings.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    setStatus(c.sent);
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <div className="row-2">
        <div className="field">
          <label htmlFor="cf-name">{c.yourName}</label>
          <input id="cf-name" name="name" type="text" required autoComplete="name" maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor="cf-phone">{c.phoneOrEmail}</label>
          <input id="cf-phone" name="contact" type="text" required maxLength={120} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-subject">{c.interested}</label>
        <select id="cf-subject" name="subject">
          {c.subjects.map((subject) => (
            <option key={subject}>{subject}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="cf-message">{c.yourMessage}</label>
        <textarea id="cf-message" name="message" rows={5} required maxLength={2000} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn btn-solid" type="submit">{c.send}</button>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
