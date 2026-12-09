# FashionistA deployment

Vercel runs the Next.js storefront and commerce APIs. The APIs use the owner-configured Turso database directly. A separate Sites build can use D1 via its Worker binding. The Vercel production build does not forward customer details to the Sites deployment.

## Prepare the target

1. Use Node.js 24 and the repository's pnpm version. Install with `pnpm install --frozen-lockfile`.
2. Set `PUBLIC_SITE_URL` to the production HTTPS origin. Keep checkout disabled until the stock and configuration checks pass.
3. Apply the migrations in `drizzle/` in order to a new database. For an existing database, back it up and apply pending migrations only. Set the database URL and token in Vercel, or use the existing D1 binding on Sites. No data is copied between providers automatically.
4. Configure the owner key in the hosting dashboard and sign in at `/owner`. Confirm the real catalog and load stock by colour and size. Use stock adjustments during normal sales to avoid overwriting reservations.

## Confirm checkout

- `CHECKOUT_MODE=disabled` is the default. Buyers can browse and contact the boutique.
- `CHECKOUT_MODE=sandbox` uses test orders. They do not reserve stock or appear in the fulfillment queue.
- `CHECKOUT_MODE=live` requires an approved catalog (`catalogIsSample=false`), `INVENTORY_READY=true`, and a migrated database.
- Enable bKash and cards only after supplying merchant credentials and testing SSLCOMMERZ checkout, callback, IPN, failed payments and duplicate notifications. Reconcile timed-out or abandoned payments before releasing stock. Only dispatch a verified paid order or a live COD order.
- The delivery and checkout pages offer Messenger quotes for overseas delivery. Configure verified destination rules, shipping prices and supported payment methods before accepting international orders through the website.

Verify changes with `pnpm typecheck`, `pnpm test`, `pnpm check:deployment`, and `pnpm build`. For the optional Sites target, also run `pnpm build:sites` and `pnpm check:worker`.
