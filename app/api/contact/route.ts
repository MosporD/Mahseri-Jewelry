import { NextRequest, NextResponse } from "next/server";
import { storeSettings } from "@/src/lib/seed-data";
import { sendTelegram } from "@/src/lib/telegram";

const limit = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field: real visitors never see or fill it.
  if (limit(body.website, 200)) return NextResponse.json({ ok: true });

  const name = limit(body.name, 120);
  const contact = limit(body.contact, 120);
  const subject = limit(body.subject, 80);
  const message = limit(body.message, 2000);
  if (!name || !contact || !message) {
    return NextResponse.json({ error: "Please fill in your name, contact and message." }, { status: 400 });
  }

  const sent = await sendTelegram(
    [`New website enquiry`, `Name: ${name}`, `Contact: ${contact}`, `About: ${subject || "-"}`, "", message].join("\n")
  );
  if (!sent) {
    console.error("[contact] Enquiry could not be delivered. Check TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID.");
    return NextResponse.json(
      { error: `Sorry, your message could not be sent. Please WhatsApp us on +${storeSettings.whatsapp}.` },
      { status: 503 }
    );
  }
  return NextResponse.json({ ok: true });
}
