import type { APIRoute } from "astro";
import { db, deleteProduct, updateProduct } from "~/lib/db";
import { parseProductForm } from "./index";

// Forms can't natively send PUT/DELETE; we accept POST with `_method` override
// from the form, plus real PUT/DELETE for API clients.

async function handleUpdate(id: number, form: FormData, locals: App.Locals) {
  let payload;
  try {
    payload = parseProductForm(form);
  } catch (e) {
    return new Response((e as Error).message, { status: 400 });
  }
  try {
    await updateProduct(db(locals), id, payload);
  } catch (e) {
    const msg = (e as Error).message;
    if (msg.includes("UNIQUE")) return new Response("Slug already exists", { status: 400 });
    throw e;
  }
  return Response.redirect(new URL("/admin/products", "http://x"), 302);
}

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Bad id", { status: 400 });
  const form = await request.formData();
  const override = String(form.get("_method") ?? "").toUpperCase();

  if (override === "PUT") {
    const result = await handleUpdate(id, form, locals);
    if (result.status === 302) return redirect("/admin/products");
    return result;
  }
  if (override === "DELETE") {
    await deleteProduct(db(locals), id);
    return redirect("/admin/products");
  }
  return new Response("Method not allowed", { status: 405 });
};

export const PUT: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Bad id", { status: 400 });
  const form = await request.formData();
  const result = await handleUpdate(id, form, locals);
  if (result.status === 302) return redirect("/admin/products");
  return result;
};

export const DELETE: APIRoute = async ({ params, locals, redirect }) => {
  const id = Number(params.id);
  if (!Number.isFinite(id)) return new Response("Bad id", { status: 400 });
  await deleteProduct(db(locals), id);
  return redirect("/admin/products");
};
