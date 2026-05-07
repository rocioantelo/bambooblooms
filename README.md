# bambooblooms

Small-catalog e-commerce site for plants and arrangements. Astro frontend on
Cloudflare Pages, D1 (SQLite) for products + orders, R2 for product images.
Cash-on-delivery today; online payments can be added later.

## Stack

- **Astro 5** (server-rendered) + **Tailwind 4**
- **Cloudflare Pages** (frontend + Functions runtime)
- **Cloudflare D1** (database)
- **Cloudflare R2** (image bucket, optional for now)
- No paid services. Stays on Cloudflare's free tier for small traffic.

## First-time setup

Install dependencies:

```bash
npm install
```

Export Cloudflare credentials (or use `direnv`):

```bash
set -a; source .env; set +a   # loads CLOUDFLARE_API_TOKEN
```

Create the D1 database (one-time):

```bash
npx wrangler d1 create bambooblooms
```

Copy the `database_id` it prints into `wrangler.toml` (replacing
`REPLACE_WITH_D1_ID`).

Create the R2 bucket (one-time):

```bash
npx wrangler r2 bucket create bambooblooms-images
```

Generate local secrets and put them in `.dev.vars`:

```bash
cp .dev.vars.example .dev.vars

# admin password hash
npm run hash-password -- 'choose-a-password'   # paste output as ADMIN_PASSWORD_HASH

# session secret (any random string >= 32 chars)
openssl rand -hex 32                            # paste as SESSION_SECRET
```

Apply migrations + seed locally:

```bash
npm run db:migrate:local
npm run db:seed:local        # optional demo products
```

Run the dev server:

```bash
npm run dev
```

- Storefront: <http://localhost:4321>
- Admin: <http://localhost:4321/admin/login>

## Deploying

Auto-deploys via GitHub Actions on every push to `main`
(`.github/workflows/deploy.yml`). The workflow applies any new D1 migrations
against the remote database, then deploys to the Cloudflare Pages project
`bambooblooms`.

### One-time GitHub setup

Add these secrets at **Repo → Settings → Secrets and variables → Actions → New repository secret**:

| Name                    | Value                                                 |
| ----------------------- | ----------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | Token with **Pages: Edit**, **Workers Scripts: Edit**, **D1: Edit** scopes (create at <https://dash.cloudflare.com/profile/api-tokens>). |
| `CLOUDFLARE_ACCOUNT_ID` | Your account id (find via `npx wrangler whoami`).      |

### One-time Cloudflare setup (already done)

The Pages project, D1 database, R2 bucket, and Pages secrets
(`ADMIN_PASSWORD_HASH`, `SESSION_SECRET`) were created interactively. To
recreate from scratch:

```bash
npx wrangler d1 create bambooblooms                       # paste id into wrangler.toml
npx wrangler r2 bucket create bambooblooms-images
npx wrangler pages project create bambooblooms --production-branch=main
npm run db:migrate:remote
npm run db:seed:remote                                     # optional demo data
echo "<sha256 hex>"   | npx wrangler pages secret put ADMIN_PASSWORD_HASH --project-name=bambooblooms
echo "<random hex>"   | npx wrangler pages secret put SESSION_SECRET      --project-name=bambooblooms
```

### Manual deploy (escape hatch)

```bash
npm run deploy
```

### Custom domain

Pages → bambooblooms project → **Custom domains** → Add. Cloudflare manages
DNS + TLS automatically if the domain is on your account.

### Custom domain

Pages → your project → **Custom domains** → Add. Cloudflare manages DNS + TLS
if the domain is on your account.

## Adding products

Sign in at `/admin/login`, then **Products → New product**. Paste any public
image URL (R2 object URL, Unsplash, etc.) for the product image. An R2 upload
UI is on the roadmap.

## Orders

Customers fill the cart, then `/checkout` collects shipping info and creates
an order with `status='pending'`, `payment_method='cash'`. You'll see new
orders at `/admin/orders` and contact the customer to arrange payment +
delivery, then update the status (`pending → confirmed → delivered`, or
`cancelled`).

## Adding online payments later

The schema and code are payment-method agnostic. To add Stripe Checkout:

1. `npm install stripe`
2. Add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` as Pages secrets.
3. New endpoint `src/pages/api/stripe/checkout.ts` creates a Stripe Checkout
   Session, persists the order with `payment_method='stripe'` and
   `status='pending'`, redirects to the session URL.
4. New endpoint `src/pages/api/stripe/webhook.ts` listens for
   `checkout.session.completed` and flips the order to `confirmed`.
5. Update `src/pages/checkout.astro` to offer a "Pay online" button alongside
   the existing cash flow.

No schema migration is required — `payment_method` and `payment_ref` already
exist.

## Useful commands

```bash
npm run dev                 # local dev server
npm run build               # production build
npm run deploy              # build + deploy via wrangler (requires CLOUDFLARE_API_TOKEN)
npm run db:migrate:local    # apply migrations to local D1
npm run db:migrate:remote   # apply migrations to remote D1
npm run db:seed:local       # load demo data into local D1
npm run db:console:local -- "SELECT * FROM products"   # ad-hoc SQL locally
npm run hash-password -- 'pw'                           # sha256 hex of password
```

## Layout

```
migrations/         D1 SQL migrations (auto-applied by wrangler)
scripts/            One-off node scripts (password hashing, etc.)
src/
  layouts/          Layout.astro (storefront), AdminLayout.astro
  components/       Shared .astro components
  lib/              db.ts, session.ts, format.ts
  middleware.ts     Admin auth gate for /admin/* and /api/admin/*
  pages/
    index.astro            Landing
    products/              Public catalog + detail
    cart.astro             localStorage-backed cart
    checkout.astro         Cash checkout form
    checkout/success.astro Confirmation
    admin/                 Admin UI (login, products, orders)
    api/
      checkout.ts          POST: create order
      admin/               Admin actions (login, logout, CRUD, status)
```
