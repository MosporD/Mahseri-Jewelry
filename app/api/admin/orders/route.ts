import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";

/** Orders (with items) for the sales dashboard, newest first. */
export async function GET(request: NextRequest) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const days = Math.min(365, Math.max(1, Number(request.nextUrl.searchParams.get("days")) || 30));
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(product_id, name, quantity, unit_price, line_total)")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ orders: data, days });
}
