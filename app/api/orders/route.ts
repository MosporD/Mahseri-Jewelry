import { NextRequest, NextResponse } from "next/server";
import { createOrder, notifyOrder } from "@/src/lib/orders";
import { getPricedProducts } from "@/src/lib/priced-catalog";
import { storeSettings } from "@/src/lib/seed-data";
import type { OrderInput } from "@/src/lib/types";

const MAX_QTY = 20;

export async function POST(request: NextRequest) {
  try {
    const input = (await request.json()) as OrderInput;
    if (!input.customer_name || !input.customer_phone || !input.address || !input.items?.length) {
      return NextResponse.json({ error: "Missing required order details." }, { status: 400 });
    }

    // Never trust prices or totals sent by the browser: rebuild them from the catalogue.
    const products = new Map((await getPricedProducts()).map((product) => [product.id, product]));
    const items = [];
    for (const item of input.items) {
      const product = products.get(item.product_id);
      const quantity = Math.floor(Number(item.quantity));
      if (!product || !(quantity >= 1 && quantity <= MAX_QTY)) {
        return NextResponse.json({ error: "Your bag contains an item we could not find. Please refresh and try again." }, { status: 400 });
      }
      items.push({
        product_id: product.id,
        name: product.name,
        quantity,
        unit_price: product.price,
        line_total: product.price * quantity
      });
    }
    const subtotal = items.reduce((sum, item) => sum + item.line_total, 0);
    const shipping = subtotal >= storeSettings.freeShippingThreshold ? 0 : storeSettings.shippingFlat;
    const total = subtotal + shipping;
    const deposit = Math.round(total * 0.4);
    const giftWrap = input.gift_wrap === true;
    const order: OrderInput = {
      ...input,
      gift_wrap: giftWrap,
      gift_message: giftWrap ? String(input.gift_message || "").trim().slice(0, 250) || null : null,
      items,
      subtotal,
      shipping,
      total,
      deposit_due: deposit,
      balance_due: total - deposit
    };

    const created = await createOrder(order);
    const notified = await notifyOrder(order, created.orderNumber);

    if (!created.persisted && !notified) {
      // Neither Supabase nor Telegram received it: telling the customer "received" would lose the order.
      console.error(`[orders] Order ${created.orderNumber} was neither saved nor notified. Check Supabase and Telegram env vars.`);
      return NextResponse.json(
        { error: `We could not place your order online right now. Please message us on WhatsApp (+${storeSettings.whatsapp}) and we will confirm it personally.` },
        { status: 503 }
      );
    }
    if (!created.persisted) {
      console.error(`[orders] Order ${created.orderNumber} was NOT saved to Supabase (Telegram only).`);
    }

    return NextResponse.json({ id: created.id, orderNumber: created.orderNumber, total });
  } catch (error) {
    console.error("[orders] Could not create order:", error);
    return NextResponse.json(
      { error: `Could not create order. Please message us on WhatsApp (+${storeSettings.whatsapp}).` },
      { status: 500 }
    );
  }
}
