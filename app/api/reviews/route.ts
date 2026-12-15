import { NextRequest, NextResponse } from "next/server";
import { getProduct } from "@/src/lib/catalog";
import { createServiceSupabaseClient } from "@/src/lib/supabase";
import { sendTelegram } from "@/src/lib/telegram";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/heic": "heic" };
const limit = (value: FormDataEntryValue | null, max: number) => String(value ?? "").trim().slice(0, max);

/** A customer submits a review (optional photo). It is saved as pending until approved in the admin. */
export async function POST(request: NextRequest) {
  const supabase = createServiceSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Reviews are opening soon." }, { status: 503 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (limit(form.get("website"), 200)) return NextResponse.json({ ok: true }); // honeypot

  const productId = limit(form.get("product_id"), 120);
  const name = limit(form.get("name"), 60);
  const city = limit(form.get("city"), 40);
  const body = limit(form.get("body"), 1200);
  const rating = Math.round(Number(form.get("rating")));
  if (!productId || !name || body.length < 10 || !(rating >= 1 && rating <= 5)) {
    return NextResponse.json({ error: "Please add your name, a star rating and a few words." }, { status: 400 });
  }
  const product = await getProduct(productId);
  if (!product) return NextResponse.json({ error: "Unknown product." }, { status: 404 });

  let photoUrl: string | null = null;
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const ext = PHOTO_TYPES[photo.type];
    if (!ext) return NextResponse.json({ error: "Photo must be JPG, PNG, WebP or HEIC." }, { status: 400 });
    if (photo.size > MAX_PHOTO_BYTES) return NextResponse.json({ error: "Photo must be under 5 MB." }, { status: 400 });
    const path = `${productId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error } = await supabase.storage.from("review-photos").upload(path, photo, { contentType: photo.type });
    if (error) {
      console.error("[reviews] photo upload failed:", error.message);
      return NextResponse.json({ error: "Your photo could not be uploaded. Try without it." }, { status: 500 });
    }
    photoUrl = supabase.storage.from("review-photos").getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from("product_reviews").insert({
    product_id: productId,
    customer_name: name,
    city: city || null,
    rating,
    body,
    photo_url: photoUrl
  });
  if (error) {
    console.error("[reviews] insert failed:", error.message);
    return NextResponse.json({ error: "Your review could not be saved. Please try again later." }, { status: 500 });
  }

  await sendTelegram(
    [`New review waiting for approval`, `${product.name}: ${"★".repeat(rating)}${"☆".repeat(5 - rating)}`, `${name}${city ? `, ${city}` : ""}`, "", body, photoUrl ? `Photo: ${photoUrl}` : ""].join("\n")
  );
  return NextResponse.json({ ok: true });
}
