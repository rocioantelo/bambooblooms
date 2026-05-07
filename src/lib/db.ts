import type { APIContext } from "astro";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price_cents: number;
  stock: number;
  image_url: string | null;
  active: number;
  created_at: string;
  updated_at: string;
};

export type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";
export type PaymentMethod = "cash" | "stripe";

export type Order = {
  id: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_ref: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  shipping_address: string;
  notes: string | null;
  total_cents: number;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price_cents: number;
};

export function db(locals: App.Locals): D1Database {
  return locals.runtime.env.DB;
}

export async function listActiveProducts(d: D1Database): Promise<Product[]> {
  const { results } = await d
    .prepare("SELECT * FROM products WHERE active = 1 ORDER BY created_at DESC")
    .all<Product>();
  return results ?? [];
}

export async function listAllProducts(d: D1Database): Promise<Product[]> {
  const { results } = await d
    .prepare("SELECT * FROM products ORDER BY created_at DESC")
    .all<Product>();
  return results ?? [];
}

export async function getProductBySlug(d: D1Database, slug: string): Promise<Product | null> {
  return await d
    .prepare("SELECT * FROM products WHERE slug = ? AND active = 1")
    .bind(slug)
    .first<Product>();
}

export async function getProductById(d: D1Database, id: number): Promise<Product | null> {
  return await d.prepare("SELECT * FROM products WHERE id = ?").bind(id).first<Product>();
}

export async function getProductsByIds(d: D1Database, ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  const { results } = await d
    .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
    .bind(...ids)
    .all<Product>();
  return results ?? [];
}

export async function createProduct(
  d: D1Database,
  p: Omit<Product, "id" | "created_at" | "updated_at">,
): Promise<number> {
  const res = await d
    .prepare(
      `INSERT INTO products (slug, name, description, price_cents, stock, image_url, active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(p.slug, p.name, p.description, p.price_cents, p.stock, p.image_url, p.active)
    .run();
  return res.meta.last_row_id as number;
}

export async function updateProduct(
  d: D1Database,
  id: number,
  p: Omit<Product, "id" | "created_at" | "updated_at">,
): Promise<void> {
  await d
    .prepare(
      `UPDATE products
       SET slug=?, name=?, description=?, price_cents=?, stock=?, image_url=?, active=?,
           updated_at=CURRENT_TIMESTAMP
       WHERE id=?`,
    )
    .bind(p.slug, p.name, p.description, p.price_cents, p.stock, p.image_url, p.active, id)
    .run();
}

export async function deleteProduct(d: D1Database, id: number): Promise<void> {
  await d.prepare("DELETE FROM products WHERE id = ?").bind(id).run();
}

export async function listOrders(d: D1Database): Promise<Order[]> {
  const { results } = await d
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200")
    .all<Order>();
  return results ?? [];
}

export async function getOrderById(d: D1Database, id: number): Promise<Order | null> {
  return await d.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first<Order>();
}

export async function getOrderItems(d: D1Database, orderId: number): Promise<OrderItem[]> {
  const { results } = await d
    .prepare("SELECT * FROM order_items WHERE order_id = ?")
    .bind(orderId)
    .all<OrderItem>();
  return results ?? [];
}

export async function updateOrderStatus(
  d: D1Database,
  id: number,
  status: OrderStatus,
): Promise<void> {
  await d
    .prepare("UPDATE orders SET status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?")
    .bind(status, id)
    .run();
}

export type NewOrder = {
  payment_method: PaymentMethod;
  payment_ref?: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  shipping_address: string; // JSON-encoded
  notes?: string | null;
  total_cents: number;
};

export async function recordOrder(
  d: D1Database,
  order: NewOrder,
  items: Array<Omit<OrderItem, "id" | "order_id">>,
): Promise<number> {
  const res = await d
    .prepare(
      `INSERT INTO orders
        (status, payment_method, payment_ref, customer_name, customer_email,
         customer_phone, shipping_address, notes, total_cents)
       VALUES ('pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      order.payment_method,
      order.payment_ref ?? null,
      order.customer_name,
      order.customer_email,
      order.customer_phone ?? null,
      order.shipping_address,
      order.notes ?? null,
      order.total_cents,
    )
    .run();
  const orderId = res.meta.last_row_id as number;

  if (items.length > 0) {
    const stmt = d.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price_cents)
       VALUES (?, ?, ?, ?, ?)`,
    );
    await d.batch(
      items.map((it) =>
        stmt.bind(orderId, it.product_id, it.product_name, it.quantity, it.unit_price_cents),
      ),
    );
  }
  return orderId;
}

export function ctxEnv(ctx: APIContext): Env {
  return ctx.locals.runtime.env;
}
