"use client";

import { useState } from "react";
import { useLang } from "./lang-provider";


export function Testimonials() {
  const { t } = useLang();
  const testimonials = t.testimonials.items.map(([quote, cite]) => ({ quote, cite }));
  const [active, setActive] = useState(0);

  return (
    <>
      <div className="testimonial-stage">
        {testimonials.map((testimonial, index) => (
          <article className={`testimonial${active === index ? " active" : ""}`} key={testimonial.cite}>
            <p className="stars">★★★★★</p>
            <blockquote>“{testimonial.quote}”</blockquote>
            <cite>{testimonial.cite}</cite>
          </article>
        ))}
      </div>
      <div className="testimonial-dots">
        {testimonials.map((testimonial, index) => (
          <button
            aria-label={t.testimonials.show(index + 1)}
            className={active === index ? "active" : ""}
            key={testimonial.cite}
            onClick={() => setActive(index)}
            type="button"
          />
        ))}
      </div>
    </>
  );
}
