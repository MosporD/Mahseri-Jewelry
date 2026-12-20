import "server-only";

export const DESIGN_BUCKET = "custom-designs";

/** Public URL of a customer's reference photo, when Supabase Storage is configured. */
export function designPhotoUrl(ref: string) {
  const base = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base ? `${base.replace(/\/$/, "")}/storage/v1/object/public/${DESIGN_BUCKET}/${ref}` : "";
}
