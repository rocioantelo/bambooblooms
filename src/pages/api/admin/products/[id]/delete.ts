import type { APIRoute } from "astro";
import { db, deleteProduct } from "~/lib/db";

// HTML form-friendly delete endpoint (POST -> redirect).
export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Bad id", { status: 400 });
  await deleteProduct(db(locals), id);
  return redirect("/admin/products");
};
