import { NextRequest, NextResponse } from "next/server";
import { normalizeJordanPhone } from "@/src/lib/phone";
import { getMetalSpot, goldRatesJod } from "@/src/lib/pricing";
import { createServiceSupabaseClient } from "@/src/lib/supabase";
import { sendTelegram } from "@/src/lib/telegram";

/** A visitor asks to be told when 21K/18K drops below their price per gram. */
export async function POST(request: NextRequest) {
  const supabase = createServiceSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Price alerts are opening soon." }, { status: 503 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (String(body.website || "")) return NextResponse.json({ ok: true }); // honeypot

  const phone = normalizeJordanPhone(String(body.phone || ""));
  const karat = body.karat === "18K" ? "18K" : body.karat === "21K" ? "21K" : null;
  const target = Math.round(Number(body.target) * 100) / 100;
  const name = String(body.name || "").trim().slice(0, 60) || null;
  const lang = body.lang === "ar" ? "ar" : "en";
  if (!phone || !karat || !(target > 0)) {
    return NextResponse.json({ error: "Please enter a valid WhatsApp number and target price." }, { status: 400 });
  }
  const rates = goldRatesJod(await getMetalSpot().catch(() => null));
  const current = rates ? (karat === "21K" ? rates.k21 : rates.k18) : null;
  if (current && (target >= current || target < current * 0.5)) {
    return NextResponse.json({ error: "Choose a price below today's rate (and not under half of it)." }, { status: 400 });
  }

  const { count } = await supabase.from("price_alerts").select("id", { count: "exact", head: true }).eq("phone", phone).eq("status", "active");
  if ((count || 0) >= 3) return NextResponse.json({ error: "You already have 3 active alerts." }, { status: 429 });

  const { error } = await supabase.from("price_alerts").insert({ phone, karat, target_jod_gram: target, customer_name: name, lang });
  if (error) {
    console.error("[price-alerts] insert failed:", error.message);
    return NextResponse.json({ error: "Your alert could not be saved. Please try again later." }, { status: 500 });
  }
  await sendTelegram(`New gold price alert: ${name || "customer"} (+${phone}) wants ${karat} below ${target} JOD/g${current ? ` (today ${current.toFixed(2)})` : ""}.`);
  return NextResponse.json({ ok: true });
}
