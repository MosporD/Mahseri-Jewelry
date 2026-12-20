import { getDict, type Lang } from "@/src/i18n";
import type { Review } from "@/src/lib/reviews";
import { ReviewForm } from "./review-form";

export function Stars({ value, label }: { value: number; label: string }) {
  const rounded = Math.round(value);
  return (
    <span className="stars" role="img" aria-label={label}>
      {"★".repeat(rounded)}
      <span className="stars-off">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}

export function ProductReviews({
  lang,
  productId,
  reviews,
  summary
}: {
  lang: Lang;
  productId: string;
  reviews: Review[];
  summary: { count: number; average: number } | null;
}) {
  const r = getDict(lang).reviews;
  const dateFormat = new Intl.DateTimeFormat(lang === "ar" ? "ar-JO" : "en-GB", { month: "long", year: "numeric" });

  return (
    <section className="section reviews-section" id="reviews">
      <div className="container">
        <div className="reviews-head">
          <div className="section-head">
            <p className="eyebrow">{r.eyebrow}</p>
            <h2>{r.title}</h2>
          </div>
          {summary ? (
            <p className="reviews-summary">
              <b>{summary.average.toFixed(1)}</b>
              <Stars value={summary.average} label={r.average(summary.average.toFixed(1))} />
              <span>{r.count(summary.count)}</span>
            </p>
          ) : (
            <p className="reviews-summary-empty">{r.none}</p>
          )}
        </div>

        {reviews.length ? (
          <div className="review-grid">
            {reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <Stars value={review.rating} label={r.stars(review.rating)} />
                <p className="review-body">{review.body}</p>
                {review.photo_url ? (
                  <a href={review.photo_url} target="_blank" rel="noopener noreferrer" className="review-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element -- customer photo from Supabase Storage */}
                    <img src={review.photo_url} alt={r.photoAlt(review.customer_name)} loading="lazy" />
                  </a>
                ) : null}
                <p className="review-meta">
                  {review.customer_name}
                  {review.city ? ` · ${review.city}` : ""} · {dateFormat.format(new Date(review.created_at))}
                </p>
              </article>
            ))}
          </div>
        ) : null}

        <div className="review-form-wrap">
          <ReviewForm productId={productId} />
        </div>
      </div>
    </section>
  );
}
