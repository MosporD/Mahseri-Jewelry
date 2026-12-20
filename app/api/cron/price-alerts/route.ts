import { NextRequest, NextResponse } from "next/server";
import { getMetalSpot, goldRatesJod } from "@/src/lib/pricing";
import { createServiceSupabaseClient } from "@/src/lib/supabase";
import { sendTelegram } from "@/src/lib/telegram";

export const dynamic = "force-dynamic";

const message = (lang: string, karat: string, price: string) =>
  lang === "ar"
    ? `مرحباً من مجوهرات المحسيري 👋 سعر غرام الذهب عيار ${karat.replace("K", "")} نزل اليوم إلى ${price} دينار، كما طلبت. تصفح التشكيلة: https://mahserijewellery.com/ar/shop/gold`
    : `Hello from Mahseri Jewellery 👋 ${karat} gold is down to ${price} JOD per gram today, as you asked. Browse the collection: https://mahserijewellery.com/shop/gold`;

/**
 * Finds alerts whose target has been reached, marks them triggered and sends the shop one Telegram
 * message with a ready-to-send WhatsApp link per customer. Call on a schedule with CRON_SECRET.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") || request.nextUrl.searchParams.get("key");
  if (!secret || given !== secret) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const rates = goldRatesJod(await getMetalSpot().catch(() => null));
  if (!rates) return NextResponse.json({ error: "Live price unavailable." }, { status: 503 });

  const current: Record<string, number> = { "21K": rates.k21, "18K": rates.k18 };
  const triggered: Array<{ id: string; phone: string; karat: string; target: number; name: string | null; lang: string }> = [];
  for (const karat of ["21K", "18K"]) {
    const { data, error } = await supabase
      .from("price_alerts")
      .select("id, phone, karat, target_jod_gram, customer_name, lang")
      .eq("status", "active")
      .eq("karat", karat)
      .gte("target_jod_gram", current[karat])
      .limit(200);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    (data || []).forEach((row) =>
      triggered.push({ id: row.id, phone: row.phone, karat, target: Number(row.target_jod_gram), name: row.customer_name, lang: row.lang })
    );
  }
  if (!triggered.length) return NextResponse.json({ ok: true, triggered: 0, rates });

  const lines = triggered.map((alert) => {
    const price = current[alert.karat].toFixed(2);
    const link = `https://wa.me/${alert.phone}?text=${encodeURIComponent(message(alert.lang, alert.karat, price))}`;
    return `• ${alert.name || "Customer"} (+${alert.phone}) — ${alert.karat} target ${alert.target}\n  Send: ${link}`;
  });
  const sent = await sendTelegram(
    [`🔔 Gold price alerts reached (21K ${rates.k21.toFixed(2)} · 18K ${rates.k18.toFixed(2)} JOD/g)`, "Tap each link to message the customer on WhatsApp:", "", ...lines].join("\n")
  );
  if (!sent) return NextResponse.json({ error: "Telegram not delivered; alerts left active." }, { status: 502 });

  const now = new Date().toISOString();
  for (const alert of triggered) {
    await supabase
      .from("price_alerts")
      .update({ status: "triggered", triggered_at: now, triggered_price: current[alert.karat] })
      .eq("id", alert.id);
  }
  return NextResponse.json({ ok: true, triggered: triggered.length });
}
