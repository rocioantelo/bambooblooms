import type { APIRoute } from "astro";
import { createProduct, db } from "~/lib/db";

function parseProductForm(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const slug = String(form.get("slug") ?? "").trim();
  const description = String(form.get("description") ?? "");
  const priceUsd = Number(form.get("price") ?? 0);
  const stock = Number(form.get("stock") ?? 0);
  const image_url = String(form.get("image_url") ?? "").trim() || null;
  const active = form.get("active") === "1" ? 1 : 0;

  if (!name || !slug) throw new Error("Name and slug are required");
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Slug must be lowercase letters, numbers, dashes");
  if (!Number.isFinite(priceUsd) || priceUsd < 0) throw new Error("Invalid price");
  if (!Number.isInteger(stock) || stock < 0) throw new Error("Invalid stock");

  return {
    name,
    slug,
    description,
    price_cents: Math.round(priceUsd * 100),
    stock,
    image_url,
    active,
  };
}

export { parseProductForm };

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  let payload;
  try {
    payload = parseProductForm(form);
  } catch (e) {
    return new Response((e as Error).message, { status: 400 });
  }
  try {
    await createProduct(db(locals), payload);
  } catch (e) {
    const msg = (e as Error).message;
    if (msg.includes("UNIQUE")) return new Response("Slug already exists", { status: 400 });
    throw e;
  }
  return redirect("/admin/products");
};
