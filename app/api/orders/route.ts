import { NextRequest, NextResponse } from "next/server";
import { createOrder, notifyOrder } from "@/src/lib/orders";
import { getPricedProducts } from "@/src/lib/priced-catalog";
import { customGoldRates, getMetalSpot } from "@/src/lib/pricing";
import { customNamePrice, decodeCustomId } from "@/src/lib/custom-name";
import { designPhotoUrl } from "@/src/lib/design-photos";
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
    const hasCustom = input.items.some((item) => decodeCustomId(String(item.product_id)));
    const customRates = hasCustom ? customGoldRates(await getMetalSpot().catch(() => null)) : null;
    for (const item of input.items) {
      const quantity = Math.floor(Number(item.quantity));
      const spec = decodeCustomId(String(item.product_id));
      if (spec) {
        if (!customRates || !(quantity >= 1 && quantity <= MAX_QTY)) {
          return NextResponse.json({ error: `We could not price your name necklace right now. Please message us on WhatsApp (+${storeSettings.whatsapp}).` }, { status: 503 });
        }
        const price = customNamePrice(spec, customRates);
        items.push({
          // Custom pieces are not catalogue rows; keep the spec readable in the order name instead.
          product_id: null,
          name: `Custom name necklace "${spec.name}" — ${spec.karat === "925" ? "925 silver" : `${spec.karat} gold`}, ${spec.font} style, ${spec.chain} chain ${spec.length} cm, ${spec.weight} weight, est. ${price.weight.toFixed(1)} g${spec.design ? `, catalogue design ${spec.design}` : ""}${spec.ref ? `, from customer photo ${spec.ref}${designPhotoUrl(spec.ref) ? ` (${designPhotoUrl(spec.ref)})` : ""}` : ""}`,
          quantity,
          unit_price: price.total,
          line_total: price.total * quantity
        });
        continue;
      }
      const product = products.get(String(item.product_id));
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
