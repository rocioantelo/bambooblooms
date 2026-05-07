import { defineMiddleware } from "astro:middleware";
import { verifySession } from "~/lib/session";

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const env = ctx.locals.runtime.env;

  const isAdminPath =
    (pathname.startsWith("/admin") && pathname !== "/admin/login") ||
    (pathname.startsWith("/api/admin") &&
      pathname !== "/api/admin/login" &&
      pathname !== "/api/admin/logout");

  if (isAdminPath) {
    const ok = await verifySession(ctx.request.headers.get("cookie"), env.SESSION_SECRET);
    if (!ok) {
      if (pathname.startsWith("/api/")) {
        return new Response("Unauthorized", { status: 401 });
      }
      return ctx.redirect("/admin/login");
    }
    ctx.locals.admin = { authenticated: true };
  }

  return next();
});
