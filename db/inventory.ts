import { query } from "./runtime";
import type { CatalogEntry } from "@/lib/collections";

export async function inventoryEntries(): Promise<CatalogEntry[]> {
  const [stock, edits] = await Promise.all([
    query<{ productId: string; size: string; quantity: number }>("SELECT product_id AS productId, size, quantity FROM inventory"),
    query<{ productId: string; edits: string }>("SELECT product_id AS productId, edits FROM catalog_edits"),
  ]);
  const entries = new Map<string, CatalogEntry>();
  for (const row of edits) entries.set(row.productId, { productId: row.productId, quantity: 0, stock: {}, edits: JSON.parse(row.edits) as string[] });
  for (const row of stock) {
    const entry = entries.get(row.productId) ?? { productId: row.productId, quantity: 0, stock: {}, edits: [] };
    entry.quantity += row.quantity;
    entry.stock![row.size] = row.quantity;
    entries.set(row.productId, entry);
  }
  return [...entries.values()];
}
