"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSending(true);
    setStatus("Sending…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries()))
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(result.error || "Sorry, your message could not be sent. Please WhatsApp us.");
        return;
      }
      formElement.reset();
      setStatus("Thank you — your message reached the atelier. We will reply shortly.");
    } catch {
      setStatus("Sorry, your message could not be sent. Please WhatsApp us.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <div className="row-2">
        <div className="field">
          <label htmlFor="cf-name">Your name</label>
          <input id="cf-name" name="name" type="text" required autoComplete="name" maxLength={120} />
        </div>
        <div className="field">
          <label htmlFor="cf-phone">Phone or email</label>
          <input id="cf-phone" name="contact" type="text" required maxLength={120} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-subject">I&apos;m interested in</label>
        <select id="cf-subject" name="subject">
          <option>A piece from the collection</option>
          <option>A bespoke commission</option>
          <option>Repair or restoration</option>
          <option>Resizing</option>
          <option>Something else</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="cf-message">Your message</label>
        <textarea id="cf-message" name="message" rows={5} required maxLength={2000} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button className="btn btn-solid" type="submit" disabled={sending}>Send message</button>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
