import { createClient, type InValue, type ResultSet } from "@libsql/client/web";

let connection: D1Database | undefined;

export function hasDatabase() {
  return Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
}

export function getBinding(): D1Database {
  if (connection) return connection;
  if (!hasDatabase()) throw new Error("Store database is unavailable.");
  const url = process.env.TURSO_DATABASE_URL!;
  if (!["https:", "libsql:"].includes(new URL(url).protocol)) throw new Error("Invalid database URL.");
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  function result(value: ResultSet) {
    return { success: true, results: value.rows, meta: { changes: value.rowsAffected, last_row_id: Number(value.lastInsertRowid ?? 0) } };
  }
  function prepare(sql: string, args: InValue[] = []) {
    const statement = { sql, args };
    return {
      statement,
      bind: (...values: InValue[]) => prepare(sql, values),
      first: async () => (await client.execute(statement)).rows[0] ?? null,
      all: async () => result(await client.execute(statement)),
      run: async () => result(await client.execute(statement)),
    };
  }
  // Implements only the D1 methods used by the shared commerce services.
  connection = {
    prepare,
    batch: async (statements: ReturnType<typeof prepare>[]) => (await client.batch(statements.map((item) => item.statement), "write")).map(result),
  } as unknown as D1Database;
  return connection;
}
