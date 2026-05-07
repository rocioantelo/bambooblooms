import type { APIRoute } from "astro";
import { db, updateOrderStatus, type OrderStatus } from "~/lib/db";

const VALID: OrderStatus[] = ["pending", "confirmed", "delivered", "cancelled"];

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Bad id", { status: 400 });
  const form = await request.formData();
  const status = String(form.get("status") ?? "");
  if (!VALID.includes(status as OrderStatus)) {
    return new Response("Invalid status", { status: 400 });
  }
  await updateOrderStatus(db(locals), id, status as OrderStatus);
  return redirect(`/admin/orders/${id}`);
};
