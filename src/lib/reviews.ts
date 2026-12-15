import "server-only";
import { createServiceSupabaseClient } from "./supabase";

export type Review = {
  id: string;
  product_id: string;
  customer_name: string;
  city: string | null;
  rating: number;
  body: string;
  photo_url: string | null;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

/** Approved reviews for a product; empty when Supabase is not configured or the table is missing. */
export async function getApprovedReviews(productId: string): Promise<Review[]> {
  const supabase = createServiceSupabaseClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("product_reviews")
    .select("*")
    .eq("product_id", productId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    console.error("[reviews] could not load:", error.message);
    return [];
  }
  return (data || []) as Review[];
}

export function reviewSummary(reviews: Review[]) {
  if (!reviews.length) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return { count: reviews.length, average: Math.round(average * 10) / 10 };
}
