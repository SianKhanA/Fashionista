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
3. Use `/owner` to set stock per colour variant and curate New Arrivals, Best Sellers, Limited Edition and Eid Collection 2027. The owner key stays in memory until sign-out or refresh. Ready to Deliver derives from stock, and Sale & Clearance derives from confirmed markdowns. Stock is shared across sizes of each colour variant.
4. After reviewing the catalog, set `ENABLE_STOREFRONT_ORDERS=true` and verify an end-to-end test order in an isolated environment. The app initializes tables idempotently. Leave this flag off on public demos and previews.
5. For hosted SSLCOMMERZ payments, supply the merchant credentials and opt in with `ENABLE_ONLINE_PAYMENTS=true`. Start in sandbox and verify both the browser return and the IPN before going live. Pending gateway attempts reserve stock. Reconcile these with the merchant before releasing or restoring stock.

Bangladesh delivery has an online checkout path. Overseas delivery and custom tailoring start with a quote from the boutique via Messenger. No international rate, customs fee, or delivery window is assumed.
