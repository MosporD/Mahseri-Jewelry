import { NextResponse } from "next/server";
import { getMetalSpot, goldRatesJod } from "@/src/lib/pricing";

export const dynamic = "force-dynamic";

/** Today's gold rate per gram in JOD (24K / 21K / 18K) and silver, for the header ticker. */
export async function GET() {
  const spot = await getMetalSpot().catch(() => null);
  const rates = goldRatesJod(spot);
  if (!rates || !spot) {
    return NextResponse.json({ error: "Live price unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
  return NextResponse.json(
    { ...rates, silver925: spot.silver * 0.925, ts: spot.ts },
    { headers: { "cache-control": "public, max-age=300, s-maxage=600" } }
  );
}
