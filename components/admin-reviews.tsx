"use client";

import { useCallback, useEffect, useState } from "react";

type AuthHeaders = () => Promise<Record<string, string>>;
type AdminReview = {
  id: string;
  product_id: string;
  customer_name: string;
  city: string | null;
  rating: number;
  body: string;
  photo_url: string | null;
  status: string;
  created_at: string;
};

export function AdminReviews({ authHeaders }: { authHeaders: AuthHeaders }) {
  const [filter, setFilter] = useState("pending");
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    setStatus("Loading…");
    const response = await fetch(`/api/admin/reviews?status=${filter}`, { headers: await authHeaders() });
    const result = await response.json();
    if (!response.ok) {
      setStatus(result.error || "Could not load reviews.");
      return;
    }
    setReviews(result.reviews || []);
    setStatus("");
  }, [filter, authHeaders]);

  useEffect(() => {
    load(); // eslint-disable-line react-hooks/set-state-in-effect -- fetch on tab open / filter change
  }, [load]);

  async function act(id: string, next: "approved" | "rejected" | "delete") {
    const headers = await authHeaders();
    const response =
      next === "delete"
        ? await fetch(`/api/admin/reviews/${id}`, { method: "DELETE", headers })
        : await fetch(`/api/admin/reviews/${id}`, {
            method: "PATCH",
            headers: { "content-type": "application/json", ...headers },
            body: JSON.stringify({ status: next })
          });
    if (!response.ok) {
      setStatus((await response.json()).error || "Action failed.");
      return;
    }
    setReviews((current) => current.filter((review) => review.id !== id));
  }

  return (
    <section className="admin-panel">
      <h2>Customer reviews</h2>
      <nav className="admin-tabs" aria-label="Review status">
        {["pending", "approved", "rejected"].map((value) => (
          <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => setFilter(value)}>{value}</button>
        ))}
      </nav>
      {status ? <p className="form-status">{status}</p> : null}
      {!reviews.length && !status ? <p>No {filter} reviews.</p> : null}
      <div className="review-grid">
        {reviews.map((review) => (
          <article className="review-card" key={review.id}>
            <p className="stars">{"★".repeat(review.rating)}<span className="stars-off">{"★".repeat(5 - review.rating)}</span></p>
            <p className="review-meta"><a href={`/product/${review.product_id}`} target="_blank" rel="noreferrer">{review.product_id}</a></p>
            <p className="review-body">{review.body}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- review photo preview */}
            {review.photo_url ? <img src={review.photo_url} alt="" style={{ maxHeight: 200, objectFit: "cover" }} /> : null}
            <p className="review-meta">{review.customer_name}{review.city ? ` · ${review.city}` : ""} · {new Date(review.created_at).toLocaleDateString("en-GB")}</p>
            <div className="admin-actions">
              {review.status !== "approved" ? <button className="btn btn-solid" type="button" onClick={() => act(review.id, "approved")}>Approve</button> : null}
              {review.status !== "rejected" ? <button className="btn btn-ghost" type="button" onClick={() => act(review.id, "rejected")}>Reject</button> : null}
              <button className="btn btn-ghost" type="button" onClick={() => confirm("Delete this review for good?") && act(review.id, "delete")}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
