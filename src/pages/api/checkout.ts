import type { APIRoute } from "astro";
import { db, getProductsByIds, recordOrder } from "~/lib/db";
import { t } from "~/lib/i18n";

type Incoming = {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address?: string;
  notes?: string;
  items?: Array<{ id: number; qty: number }>;
};

function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export const POST: APIRoute = async ({ request, locals }) => {
  let body: Incoming;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const name = body.customer_name?.trim() ?? "";
  const email = body.customer_email?.trim() ?? "";
  const phone = body.customer_phone?.trim() ?? "";
  const address = body.shipping_address?.trim() ?? "";
  const notes = body.notes?.trim() ?? "";

  if (!name || !email || !phone || !address) {
    return new Response(t.errors.required, { status: 400 });
  }
  if (!isEmail(email)) {
    return new Response(t.errors.invalidEmail, { status: 400 });
  }
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    return new Response(t.errors.emptyCart, { status: 400 });
  }
  for (const it of items) {
    if (!Number.isInteger(it.id) || !Number.isInteger(it.qty) || it.qty < 1 || it.qty > 99) {
      return new Response(t.errors.invalidItems, { status: 400 });
    }
  }

  const d = db(locals);
  const products = await getProductsByIds(
    d,
    items.map((i) => i.id),
  );
  const byId = new Map(products.map((p) => [p.id, p]));

  let total = 0;
  const orderItems: Array<{
    product_id: number;
    product_name: string;
    quantity: number;
    unit_price_cents: number;
  }> = [];
  for (const it of items) {
    const p = byId.get(it.id);
    if (!p || p.active !== 1) {
      return new Response(t.errors.productUnavailable(`#${it.id}`), { status: 400 });
    }
    if (p.stock < it.qty) {
      return new Response(t.errors.notEnoughStock(p.name), { status: 400 });
    }
    total += p.price_cents * it.qty;
    orderItems.push({
      product_id: p.id,
      product_name: p.name,
      quantity: it.qty,
      unit_price_cents: p.price_cents,
    });
  }

  const orderId = await recordOrder(
    d,
    {
      payment_method: "cash",
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      shipping_address: address,
      notes: notes || null,
      total_cents: total,
    },
    orderItems,
  );

  const decStmt = d.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
  await d.batch(items.map((i) => decStmt.bind(i.qty, i.id)));

  return new Response(JSON.stringify({ orderId }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
