import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { assertAdminFromRequest } from "@/src/lib/admin-auth";
import { upsertProduct } from "@/src/lib/catalog";
import { rowToProduct } from "@/src/lib/bulk-products";

const MAX_ROWS = 300;

/** Bulk create/update products from spreadsheet rows (re-validated here; the browser is not trusted). */
export async function POST(request: NextRequest) {
  try {
    await assertAdminFromRequest(request);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unauthorized" }, { status: 401 });
  }
  const { rows } = (await request.json()) as { rows?: Record<string, string>[] };
  if (!Array.isArray(rows) || !rows.length) return NextResponse.json({ error: "No rows to import." }, { status: 400 });
  if (rows.length > MAX_ROWS) return NextResponse.json({ error: `Import at most ${MAX_ROWS} rows at a time.` }, { status: 400 });

  const results: Array<{ row: number; id?: string; ok: boolean; error?: string }> = [];
  for (const [index, row] of rows.entries()) {
    const { product, errors } = rowToProduct(row);
    if (!product) {
      results.push({ row: index + 2, ok: false, error: errors.join("; ") });
      continue;
    }
    try {
      const saved = await upsertProduct(product);
      results.push({ row: index + 2, id: saved.id, ok: true });
    } catch (error) {
      results.push({ row: index + 2, id: product.id, ok: false, error: error instanceof Error ? error.message : "save failed" });
    }
  }
  for (const path of ["/", "/shop", "/ar", "/ar/shop"]) revalidatePath(path);
  return NextResponse.json({ saved: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, results });
}
