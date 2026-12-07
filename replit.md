# Moussa Classic

Moussa Classic is a menswear storefront for timeless tailoring, classic collections, and online orders.

## Run & Operate

- `pnpm install` — install workspace dependencies.
- `pnpm --filter @workspace/moussa-classic run dev` — run the storefront.
- `pnpm --filter @workspace/moussa-classic run typecheck` — check storefront types.
- `pnpm --filter @workspace/moussa-classic run build` — build the storefront.
- `pnpm --filter @workspace/api-server run dev` — run the optional Express API service.

## Required configuration

The storefront uses Firebase Authentication for admin access. Product, order, catalog, and site-image records are stored through the server-side JSONBin API; image uploads use Cloudinary. Set these variables before using login:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

JSONBin access requires the server secret `JSONBIN_MASTER_KEY`. Product and site-image uploads use the unsigned Cloudinary cloud name and preset configured in the storefront code.

The optional Express API uses `SESSION_SECRET` for admin JWT signing.

## GitHub Pages (static) build

The public site is published from `github.com/moussaclassic/biskra` to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. That build sets `VITE_STATIC_STORE=true`:

- Products, catalog options, and site images are read from `artifacts/moussa-classic/public/data/*.json`. Edit those files (or re-export them from the API) and push to update the live catalog.
- Checkout does not save orders or call any server; it builds the order text and the customer sends it via WhatsApp/Telegram.
- The admin dashboard is replaced by a notice page; no secrets are embedded in the bundle.

The Replit preview keeps the API-backed mode (JSONBin, admin dashboard).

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
