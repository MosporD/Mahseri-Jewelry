import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";

export async function GET(request: NextRequest) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const status = request.nextUrl.searchParams.get("status") || "pending";
  const { data, error } = await supabase
    .from("instagram_imports")
    .select("*")
    .eq("status", status)
    .order("posted_at", { ascending: false, nullsFirst: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const { data: token } = await supabase.from("instagram_token").select("expires_at").eq("id", 1).maybeSingle();
  return NextResponse.json({
    posts: data,
    connected: Boolean(token) || Boolean(process.env.INSTAGRAM_ACCESS_TOKEN),
    tokenExpiresAt: token?.expires_at || null
  });
}
