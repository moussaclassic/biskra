# Moussa Classic

Moussa Classic is a menswear storefront for timeless tailoring, classic collections, and online orders.

## Run & Operate

- `pnpm install` — install workspace dependencies.
- `pnpm --filter @workspace/moussa-classic run dev` — run the storefront.
- `pnpm --filter @workspace/moussa-classic run typecheck` — check storefront types.
- `pnpm --filter @workspace/moussa-classic run build` — build the storefront.
- `pnpm --filter @workspace/api-server run dev` — run the optional Express API service.

## Required configuration

The storefront uses Firebase Authentication for admin access. Product, order, catalog, and site-image records are stored through the server-side JSONBin API; image uploads use the existing unsigned Cloudinary preset. Set these variables before using login:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

The API verifies Firebase ID tokens using Google's public signing certificates; it does not issue its own JWTs and does not require `SESSION_SECRET`. JSONBin and Telegram credentials belong only in the API host's encrypted secret store.

## GitHub Pages (static) build

The public site is published from `github.com/moussaclassic/biskra` to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. The workflow deploys `artifacts/api-server/` to Cloudflare Workers when its required GitHub Actions secrets are present, then builds the storefront against that Worker:

- When Cloudflare, JSONBin, Telegram, and Firebase settings are configured as GitHub Actions secrets, product/catalog/site-image management and order storage use the Cloudflare Worker; new orders are sent to Telegram from the Worker.
- If those secrets are absent, the workflow leaves the current static/manual storefront in place: it reads bundled JSON from `artifacts/moussa-classic/public/data/*.json`, manual order sharing remains enabled, and the admin notice is shown.
- Never expose Cloudflare, JSONBin, or Telegram secrets in the Pages bundle. Firebase client configuration is public app configuration, not an administrative credential.

The Replit preview keeps the API-backed mode (JSONBin, admin dashboard). For GitHub Actions, add these repository secrets under **Settings → Secrets and variables → Actions**; do not commit `.env` files:

- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- `JSONBIN_MASTER_KEY`, `JSONBIN_PRODUCTS_BIN_ID`, `JSONBIN_ORDERS_BIN_ID`, `JSONBIN_SITE_CONTENT_BIN_ID`
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`

The Worker receives `FIREBASE_PROJECT_ID` from `VITE_FIREBASE_PROJECT_ID`; it does not need a separate JWT signing secret.

## Where things live

- `artifacts/moussa-classic/` — React/Vite storefront, customer pages, and admin UI.
- `artifacts/api-server/` — optional Express routes for products, orders, and admin authentication.
- `artifacts/moussa-classic/src/lib/api.ts` — storefront and admin requests to the API.
- `artifacts/moussa-classic/src/pages/admin/` — product, order, and catalog management screens.

## Structure and scope

- Preserve the imported GitHub storefront's page structure, routes, and customer/admin workflows while refining the Moussa Classic brand. Do not replace the underlying e-commerce structure.
- Manage admin accounts through Firebase Authentication; never hardcode email/password credentials in application source.

## Product catalog

New catalog entries use the categories and color options configured through the admin dashboard. Product sizes and colors remain string lists in JSONBin records.
