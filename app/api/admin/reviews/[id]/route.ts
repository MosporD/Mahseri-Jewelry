import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { assertAdminFromRequest } from "@/src/lib/admin-auth";
import { createServiceSupabaseClient } from "@/src/lib/supabase";

async function guard(request: NextRequest) {
  try {
    await assertAdminFromRequest(request);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  return supabase;
}

/** Approve or reject a review. */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await guard(request);
  if (supabase instanceof NextResponse) return supabase;
  const { id } = await params;
  const { status } = (await request.json()) as { status?: string };
  if (status !== "approved" && status !== "rejected" && status !== "pending") {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  const { data, error } = await supabase.from("product_reviews").update({ status }).eq("id", id).select("product_id").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath(`/product/${data.product_id}`);
  revalidatePath(`/ar/product/${data.product_id}`);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await guard(request);
  if (supabase instanceof NextResponse) return supabase;
  const { id } = await params;
  const { error } = await supabase.from("product_reviews").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
