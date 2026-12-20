import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";
import { syncInstagram } from "@/src/lib/instagram-sync";

export async function POST(request: NextRequest) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const result = await syncInstagram();
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
