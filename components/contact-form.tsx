"use client";

import { FormEvent, useState } from "react";
import { useLang } from "./lang-provider";

export function ContactForm() {
  const { t } = useLang();
  const c = t.contact;
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSending(true);
    setStatus(c.sending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries()))
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error || c.failed);
        return;
      }
      formElement.reset();
      setStatus(c.sent);
    } catch {
      setStatus(c.failed);
    } finally {
      setSending(false);
    }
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
      <button className="btn btn-solid" type="submit" disabled={sending}>{c.send}</button>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
