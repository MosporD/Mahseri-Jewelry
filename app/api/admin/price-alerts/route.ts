import { NextRequest, NextResponse } from "next/server";
import { adminSupabase } from "@/src/lib/admin-guard";
import { getMetalSpot, goldRatesJod } from "@/src/lib/pricing";

export const dynamic = "force-dynamic";

/** Active alerts with today's rate; "reached" ones are ready to message on WhatsApp. */
export async function GET(request: NextRequest) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const rates = goldRatesJod(await getMetalSpot().catch(() => null));
  const { data, error } = await supabase
    .from("price_alerts")
    .select("id, customer_name, phone, karat, target_jod_gram, lang, status, created_at")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const current = rates ? { "21K": rates.k21, "18K": rates.k18 } : null;
  const alerts = (data || []).map((row) => {
    const today = current ? current[row.karat as "21K" | "18K"] : null;
    return { ...row, target_jod_gram: Number(row.target_jod_gram), today, reached: today !== null && today <= Number(row.target_jod_gram) };
  });
  alerts.sort((a, b) => Number(b.reached) - Number(a.reached));
  return NextResponse.json({ alerts, rates: current });
}
