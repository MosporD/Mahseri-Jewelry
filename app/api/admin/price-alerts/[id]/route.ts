import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";

/** Marks an alert as sent (triggered) or cancelled. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const status = body.status === "cancelled" ? "cancelled" : "triggered";
  const update: Record<string, unknown> = { status };
  if (status === "triggered") {
    update.triggered_at = new Date().toISOString();
    if (typeof body.price === "number") update.triggered_price = body.price;
  }
  const { error } = await supabase.from("price_alerts").update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
