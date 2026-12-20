import { NextRequest, NextResponse } from "next/server";
import { cleanName } from "@/src/lib/custom-name";
import { DESIGN_BUCKET, designPhotoUrl } from "@/src/lib/design-photos";
import { storeSettings } from "@/src/lib/seed-data";
import { createServiceSupabaseClient } from "@/src/lib/supabase";
import { sendTelegramPhoto } from "@/src/lib/telegram";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

function newRef() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `MJD-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/**
 * Stores a customer's "make it like this" photo and returns a reference code that travels with the
 * bag item and the order. Saved to Supabase Storage when configured and always sent to the shop's Telegram.
 */
export async function POST(request: NextRequest) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const photo = form.get("photo");
  if (!(photo instanceof File) || !photo.size) return NextResponse.json({ error: "Please choose a photo." }, { status: 400 });
  if (!TYPES.includes(photo.type)) return NextResponse.json({ error: "Photo must be JPG, PNG, WebP or HEIC." }, { status: 400 });
  if (photo.size > MAX_BYTES) return NextResponse.json({ error: "Photo must be under 8 MB." }, { status: 400 });

  const ref = newRef();
  const name = cleanName(String(form.get("name") || "")).slice(0, 24);
  const details = String(form.get("details") || "").slice(0, 200);

  let stored = false;
  const supabase = createServiceSupabaseClient();
  if (supabase) {
    const { error } = await supabase.storage.from(DESIGN_BUCKET).upload(ref, photo, { contentType: photo.type, upsert: false });
    if (error) console.error("[custom-design] storage upload failed:", error.message);
    else stored = true;
  }
  const notified = await sendTelegramPhoto(
    photo,
    `${ref}.${photo.type.split("/")[1] || "jpg"}`,
    `📷 Name necklace reference photo ${ref}\nName: ${name || "-"}\n${details}\n(The customer may still be choosing; the order will quote ${ref}.)`
  );
  if (!stored && !notified) {
    return NextResponse.json(
      { error: `We could not receive your photo right now. Please send it to us on WhatsApp (+${storeSettings.whatsapp}).` },
      { status: 503 }
    );
  }
  return NextResponse.json({ ref, url: stored ? designPhotoUrl(ref) : null });
}
