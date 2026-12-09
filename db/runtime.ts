import { getBinding, hasDatabase } from "./binding";
import { checkoutMode } from "@/lib/checkout-mode";

// Migrations own the schema. Never perform DDL during customer requests.
export function database(): D1Database { return getBinding(); }
export async function ensureDatabase() { database(); }

export function commerceEnabled() { return checkoutMode() !== "disabled" && hasDatabase(); }

export async function query<T>(sql: string, args: (string | number | null)[] = []) {
  return (await database().prepare(sql).bind(...args).all<T>()).results;
}

export async function write(sql: string, args: (string | number | null)[] = []) {
  return (await database().prepare(sql).bind(...args).run()).meta.changes;
}
