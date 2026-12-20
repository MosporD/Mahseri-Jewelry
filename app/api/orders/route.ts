import { NextRequest, NextResponse } from "next/server";
import { createOrder } from "@/src/lib/orders";
import { getPricedCatalog } from "@/src/lib/priced-catalog";
import { customGoldRates, getMetalSpot } from "@/src/lib/pricing";
import { customNamePrice, decodeCustomId } from "@/src/lib/custom-name";
import { designPhotoUrl } from "@/src/lib/design-photos";
import { storeSettings } from "@/src/lib/seed-data";
import type { OrderInput } from "@/src/lib/types";

const MAX_QTY = 20;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const text = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

export async function POST(request: NextRequest) {
  try {
    const input = (await request.json()) as OrderInput;
    if (!input.customer_name || !input.customer_phone || !input.address || !Array.isArray(input.items) || !input.items.length) {
      return NextResponse.json({ error: "Missing required order details." }, { status: 400 });
    }
    const whatsapp = `+${storeSettings.whatsapp}`;

    // Never trust prices or totals sent by the browser: rebuild them from the catalogue.
    const catalog = await getPricedCatalog();
    const products = new Map(catalog.products.map((product) => [product.id, product]));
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
          name: `Custom name necklace "${spec.name}" — ${spec.karat === "925" ? "925 silver" : `${spec.karat} gold`}, ${spec.font} style, ${spec.chain} chain ${spec.length} cm, ${price.weight.toFixed(1)} g requested${spec.design ? `, catalogue design ${spec.design}` : ""}${spec.ref ? `, from customer photo ${spec.ref}${designPhotoUrl(spec.ref) ? ` (${designPhotoUrl(spec.ref)})` : ""}` : ""}`,
          quantity,
          unit_price: price.total,
          line_total: price.total * quantity
        });
        continue;
      }
      if (catalog.fromSeed) {
        // The placeholder products have made-up names, weights and prices: never sell from them.
        console.error("[orders] Refused an order: the catalogue is showing SEED products (Supabase query failed or the products table is empty).");
        return NextResponse.json({ error: `We could not place your order online right now. Please message us on WhatsApp (${whatsapp}) and we will confirm it personally.` }, { status: 503 });
      }
      if (!(quantity >= 1 && quantity <= MAX_QTY)) {
        return NextResponse.json({ error: `You can order up to ${MAX_QTY} of each piece. Please adjust your bag and try again.` }, { status: 400 });
      }
      const product = products.get(String(item.product_id));
      if (!product) {
        return NextResponse.json({ error: "Your bag contains an item we could not find. Please refresh and try again." }, { status: 400 });
      }
      if (!(product.price > 0)) {
        // Gold/silver with no live rate, or a fixed-price piece with no price set.
        return NextResponse.json({ error: `We can't price "${product.name}" right now. Please try again shortly or message us on WhatsApp (${whatsapp}).` }, { status: 503 });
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
    // Only known fields reach the database; anything else the browser sends is dropped.
    const order: OrderInput = {
      customer_name: text(input.customer_name, 120),
      customer_phone: text(input.customer_phone, 40),
      customer_email: text(input.customer_email, 160) || null,
      city: text(input.city, 80),
      address: text(input.address, 500),
      payment_method: text(input.payment_method, 30) || "cod",
      notes: text(input.notes, 1000) || null,
      checkout_id: typeof input.checkout_id === "string" && UUID.test(input.checkout_id) ? input.checkout_id : null,
      gift_wrap: giftWrap,
      gift_message: giftWrap ? text(input.gift_message, 250) || null : null,
      items,
      subtotal,
      shipping,
      total,
      deposit_due: deposit,
      balance_due: total - deposit
    };

    const created = await createOrder(order);
    if (!created.persisted) {
      // Not saved anywhere: telling the customer "received" would lose the order.
      console.error(`[orders] Order ${created.orderNumber} was not saved. Check the Supabase env vars.`);
      return NextResponse.json(
        { error: `We could not place your order online right now. Please message us on WhatsApp (+${storeSettings.whatsapp}) and we will confirm it personally.` },
        { status: 503 }
      );
    }

    return NextResponse.json({ id: created.id, orderNumber: created.orderNumber, total: created.total ?? total });
  } catch (error) {
    console.error("[orders] Could not create order:", error);
    return NextResponse.json(
      { error: `Could not create order. Please message us on WhatsApp (+${storeSettings.whatsapp}).` },
      { status: 500 }
    );
  }
}
