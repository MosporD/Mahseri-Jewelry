import { createServiceSupabaseClient } from "./supabase";
import { sendTelegram } from "./telegram";
import type { OrderInput } from "./types";

export async function createOrder(input: OrderInput) {
  const supabase = createServiceSupabaseClient();
  const orderNumber = `MJ-${Date.now().toString(36).toUpperCase()}`;

  if (!supabase) {
    return {
      id: orderNumber,
      orderNumber,
      persisted: false
    };
  }

  const { items, gift_wrap, gift_message, ...rest } = input;
  // Only send gift columns when used, so orders still save on a database created before migration 004.
  const order = gift_wrap ? { ...rest, gift_wrap, gift_message: gift_message || null } : rest;
  const { data, error } = await supabase
    .from("orders")
    .insert({
      ...order,
      order_number: orderNumber,
      status: "new"
    })
    .select("id, order_number")
    .single();

  if (error) throw error;

  if (items.length) {
    const { error: itemError } = await supabase.from("order_items").insert(
      items.map((item) => ({
        ...item,
        order_id: data.id
      }))
    );
    if (itemError) throw itemError;
  }

  return {
    id: data.id,
    orderNumber: data.order_number,
    persisted: true
  };
}

export async function notifyOrder(input: OrderInput, orderNumber: string) {
  const lines = [
    `New Mahseri order ${orderNumber}`,
    `Customer: ${input.customer_name}`,
    `Phone: ${input.customer_phone}`,
    `City: ${input.city}`,
    `Address: ${input.address}`,
    `Payment: ${input.payment_method}`,
    `Total: ${input.total} JOD (deposit ${input.deposit_due} JOD)`,
    ...(input.gift_wrap ? ["🎁 GIFT WRAP requested"] : []),
    ...(input.gift_message ? [`Gift message: "${input.gift_message}"`] : []),
    ...(input.notes ? [`Notes: ${input.notes}`] : []),
    "",
    ...input.items.map((item) => `- ${item.name} x${item.quantity}: ${item.line_total} JOD`)
  ];
  return sendTelegram(lines.join("\n"));
}
