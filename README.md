# FashionistA Bangladesh

Bangladeshi heritage fashion, designer wear and custom tailoring. The primary deployment target is the existing Next.js project on Vercel.

## Development

```sh
pnpm install
pnpm dev
pnpm build
pnpm typecheck
```

The catalog in `lib/catalog.ts` is sample merchandising data. Keep ordering paused while replacing it with approved names, photographs, prices, and product details. Collections and subcategory placements are managed in `lib/collections.ts`; one product can belong to several collections.

## Inventory and checkout

1. Connect a store-controlled Turso database directly to the Vercel project. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` as server-side environment values. This deployment does not proxy orders to the previous hosting site. Existing D1 records are not migrated automatically.
2. Set `PUBLIC_SITE_URL` to the storefront's exact HTTPS origin and configure `STORE_OWNER_KEY` as a 64-character hex secret generated from 32 random bytes (for example, `openssl rand -hex 32`). Store it in the owner’s password manager and keep it out of Git. Rotate the key in Vercel and redeploy if access changes.
3. Apply the SQL files in `drizzle/` in order to the new database. Preserve existing migration history and back up any existing database before applying pending migrations.
4. Use `/owner` to adjust stock per colour and size and curate New Arrivals, Best Sellers, Limited Edition and Eid Collection 2027. The owner key stays in memory until sign-out or refresh. Ready to Deliver derives from stock, and Sale & Clearance derives from markdowns. The same dashboard can view orders and mark eligible orders dispatched or delivered.
5. Verify end-to-end orders with `CHECKOUT_MODE=sandbox` on an isolated test database. Leave public previews in disabled mode. Set `catalogIsSample=false`, `INVENTORY_READY=true` and `CHECKOUT_MODE=live` only after approving the real catalog and loading verified stock.
6. For hosted SSLCOMMERZ payments, supply the merchant credentials and opt in with `ENABLE_ONLINE_PAYMENTS=true`. Start in sandbox and verify both the browser return and the IPN before going live. Pending gateway attempts reserve stock. Reconcile these with the merchant before releasing or restoring stock.

Bangladesh delivery has an online checkout path. Overseas delivery and custom tailoring start with a quote from the boutique via Messenger. No international rate, customs fee, or delivery window is assumed.
