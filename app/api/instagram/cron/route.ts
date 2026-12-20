import { NextRequest, NextResponse } from "next/server";
import { syncInstagram } from "@/src/lib/instagram-sync";

/** Called once a day by the Cloudflare cron trigger (see worker.ts), with CRON_SECRET as a bearer token. */
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") || "";
  if (!secret || given !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await syncInstagram();
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
