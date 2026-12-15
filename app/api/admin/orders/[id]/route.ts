import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";

const ORDER_STATUSES = ["new", "confirmed", "deposit_paid", "shipped", "delivered", "cancelled"];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const { id } = await params;
  const { status } = (await request.json()) as { status?: string };
  if (!status || !ORDER_STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
