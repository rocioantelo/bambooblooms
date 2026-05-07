import type { APIRoute } from "astro";
import { createSessionCookie, sha256Hex } from "~/lib/session";

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const env = locals.runtime.env;
  const form = await request.formData();
  const password = String(form.get("password") ?? "");

  const hash = await sha256Hex(password);
  if (!env.ADMIN_PASSWORD_HASH || hash !== env.ADMIN_PASSWORD_HASH) {
    return redirect("/admin/login?error=1");
  }

  const cookie = await createSessionCookie(env.SESSION_SECRET);
  return new Response(null, {
    status: 302,
    headers: { Location: "/admin/products", "Set-Cookie": cookie },
  });
};
