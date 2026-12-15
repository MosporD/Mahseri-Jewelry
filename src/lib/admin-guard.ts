import "server-only";
import { NextResponse } from "next/server";
import { assertAdminFromRequest } from "./admin-auth";
import { createServiceSupabaseClient } from "./supabase";

/** Admin check plus a service Supabase client, or the error response to return. */
export async function adminSupabase(request: Request) {
  try {
    await assertAdminFromRequest(request);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
  const supabase = createServiceSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  return supabase;
}
