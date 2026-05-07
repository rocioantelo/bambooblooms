/// <reference path="../.astro/types.d.ts" />

type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {
    admin?: { authenticated: true };
  }
}

interface Env {
  DB: D1Database;
  IMAGES: R2Bucket;
  ADMIN_PASSWORD_HASH: string;
  SESSION_SECRET: string;
  SITE_URL: string;
  // Online payment provider secrets are added here when wired up
  // (e.g. STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET).
}
