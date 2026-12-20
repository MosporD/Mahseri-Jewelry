import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminSupabase } from "@/src/lib/admin-guard";
import { upsertProduct } from "@/src/lib/catalog";
import { rowToProduct } from "@/src/lib/bulk-products";

/** Approve a post as a product ({action:"publish", fields}) or hide it for good ({action:"reject"}). */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const supabase = await adminSupabase(request);
  if (supabase instanceof NextResponse) return supabase;
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { action?: string; fields?: Record<string, string> };

  const { data: post } = await supabase.from("instagram_imports").select("*").eq("ig_id", id).maybeSingle();
  if (!post) return NextResponse.json({ error: "Post not found." }, { status: 404 });

  if (body.action === "reject") {
    await supabase.from("instagram_imports").update({ status: "rejected" }).eq("ig_id", id);
    return NextResponse.json({ ok: true });
  }
  if (body.action !== "publish") return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  if (post.status === "published") return NextResponse.json({ error: "Already published." }, { status: 409 });

  // Same checks as the bulk upload: needs a name, a valid category and the weight for live pricing.
  const { product, errors } = rowToProduct({ ...(body.fields || {}), image: post.image_url, id: `ig-${id}` });
  if (!product) return NextResponse.json({ error: errors.join("; ") }, { status: 400 });

  try {
    const saved = await upsertProduct(product);
    await supabase.from("instagram_imports").update({ status: "published", product_id: saved.id }).eq("ig_id", id);
    for (const path of ["/", "/shop", "/ar", "/ar/shop", `/product/${saved.id}`, `/ar/product/${saved.id}`]) revalidatePath(path);
    return NextResponse.json({ product: saved });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not publish." }, { status: 500 });
  }
}
