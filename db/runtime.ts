import { createClient, type InStatement, type ResultSet } from "@libsql/client/web";

type Value = string | number | null;
type Result = { results: Record<string, unknown>[]; changes: number };
type Statement = { sql: string; args: Value[] };
type Execute = (statements: Statement[]) => Promise<Result[]>;
let execute: Execute | undefined;
let ready: Promise<void> | undefined;

export function commerceEnabled() {
  return process.env.ENABLE_STOREFRONT_ORDERS === "true";
}

function libsqlResult(result: ResultSet): Result {
  return { results: result.rows, changes: result.rowsAffected };
}

async function resolveDatabase(): Promise<Execute> {
  const url = process.env.TURSO_DATABASE_URL;
  if (url && process.env.TURSO_AUTH_TOKEN) {
    if (!["https:", "libsql:"].includes(new URL(url).protocol)) throw new Error("Invalid database configuration");
    const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
    return async (statements) => {
      const batch: InStatement[] = statements.map(({ sql, args }) => ({ sql, args }));
      if (batch.length === 1) return [libsqlResult(await client.execute(batch[0]))];
      return (await client.batch(batch, "write")).map(libsqlResult);
    };
  }
  if (process.env.VERCEL === "1") throw new Error("Database unavailable");
  const moduleName = "cloudflare:workers";
  const cloudflare = await import(/* webpackIgnore: true */ /* @vite-ignore */ moduleName) as { env: { DB?: D1Database } };
  const db = cloudflare.env.DB;
  if (!db) throw new Error("Database unavailable");
  return async (statements) => {
    const batch = statements.map(({ sql, args }) => db.prepare(sql).bind(...args));
    const results = await db.batch(batch);
    return results.map((result) => ({ results: result.results as Record<string, unknown>[], changes: result.meta.changes }));
  };
}

export async function query<T>(sql: string, args: Value[] = []): Promise<T[]> {
  await ensureDatabase();
  return (await execute!([{ sql, args }]))[0].results as T[];
}

export async function write(sql: string, args: Value[] = []) {
  await ensureDatabase();
  return (await execute!([{ sql, args }]))[0].changes;
}

export async function transaction(statements: Statement[]) {
  await ensureDatabase();
  return execute!(statements);
}

const schema = [
  "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, order_code TEXT NOT NULL UNIQUE, idempotency_key TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, address TEXT NOT NULL, division TEXT NOT NULL, district TEXT NOT NULL, postcode TEXT, notes TEXT, subtotal INTEGER NOT NULL, shipping INTEGER NOT NULL, total INTEGER NOT NULL, payment_method TEXT NOT NULL, payment_status TEXT NOT NULL DEFAULT 'pending', status TEXT NOT NULL DEFAULT 'placed', transaction_id TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, product_id TEXT NOT NULL, name TEXT NOT NULL, size TEXT NOT NULL, quantity INTEGER NOT NULL, unit_price INTEGER NOT NULL, FOREIGN KEY (order_id) REFERENCES orders(id))",
  "CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)",
  "CREATE TABLE IF NOT EXISTS newsletter (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS catalog_inventory (product_id TEXT PRIMARY KEY NOT NULL, quantity INTEGER NOT NULL CHECK(quantity >= 0), edits TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS request_limits (bucket TEXT NOT NULL, expires INTEGER NOT NULL, count INTEGER NOT NULL, PRIMARY KEY(bucket, expires))",
  "CREATE INDEX IF NOT EXISTS idx_request_limits_expiry ON request_limits(expires)",
];

function ensureDatabase() {
  ready ??= resolveDatabase().then(async (client) => {
    await client(schema.map((sql) => ({ sql, args: [] })));
    execute = client;
  }).catch((error) => { ready = undefined; throw error; });
  return ready;
}
