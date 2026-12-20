import { createServiceSupabaseClient } from "./supabase";
import type { OrderInput } from "./types";

type CreatedOrder = { id: string; orderNumber: string; total: number | null; persisted: boolean; repeat?: boolean };

// Postgres / PostgREST codes for "unique violation" and "column not found" (migration 009 not run yet).
const UNIQUE_VIOLATION = "23505";
const isMissingCheckoutColumn = (error: { code?: string; message?: string }) =>
  (error.code === "PGRST204" || error.code === "42703") && /checkout_id/.test(error.message || "");

export async function createOrder(input: OrderInput): Promise<CreatedOrder> {
  const supabase = createServiceSupabaseClient();
  const orderNumber = `MJ-${Date.now().toString(36).toUpperCase()}`;

  if (!supabase) {
    return { id: orderNumber, orderNumber, total: null, persisted: false };
  }

  const findByCheckout = async (checkoutId: string) => {
    const { data, error } = await supabase
      .from("orders")
      .select("id, order_number, total")
      .eq("checkout_id", checkoutId)
      .maybeSingle();
    if (error) {
      if (isMissingCheckoutColumn(error)) return null;
      throw error;
    }
    return data
      ? { id: data.id as string, orderNumber: data.order_number as string, total: Number(data.total), persisted: true, repeat: true }
      : null;
  };

  const { items, gift_wrap, gift_message, checkout_id, ...rest } = input;

  // A repeat of the same checkout (double tap, retry after a timeout) returns the first order.
  if (checkout_id) {
    const existing = await findByCheckout(checkout_id);
    if (existing) return existing;
  }

  // Only send gift columns when used, so orders still save on a database created before migration 004.
  const base = { ...(gift_wrap ? { ...rest, gift_wrap, gift_message: gift_message || null } : rest), order_number: orderNumber, status: "new" };
  const insertOrder = (row: Record<string, unknown>) =>
    supabase.from("orders").insert(row).select("id, order_number").single();

  let { data, error } = await insertOrder(checkout_id ? { ...base, checkout_id } : base);
  if (error && checkout_id && error.code === UNIQUE_VIOLATION && /checkout_id/.test(error.message || "")) {
    // Two submits raced; the other one won.
    const existing = await findByCheckout(checkout_id);
    if (existing) return existing;
  }
  if (error && checkout_id && isMissingCheckoutColumn(error)) {
    console.warn("[orders] orders.checkout_id is missing; run supabase/migrations/009_checkout_id.sql.");
    ({ data, error } = await insertOrder(base));
  }
  if (error || !data) throw error || new Error("Order insert returned no row.");

  if (items.length) {
    const { error: itemError } = await supabase.from("order_items").insert(
      items.map((item) => ({
        ...item,
        order_id: data.id
      }))
    );
    if (itemError) {
      // Never leave an order without its lines; a retry with the same checkout id must start clean.
      await supabase.from("orders").delete().eq("id", data.id);
      throw itemError;
    }
  }

  return { id: data.id, orderNumber: data.order_number, total: input.total, persisted: true };
}
