import { query } from "./runtime";
import type { CatalogEntry } from "@/lib/collections";

export async function inventoryEntries(): Promise<CatalogEntry[]> {
  const rows = await query<{ productId: string; quantity: number; edits: string }>(
    "SELECT product_id AS productId, quantity, edits FROM catalog_inventory",
  );
  return rows.map((row) => ({ ...row, edits: JSON.parse(row.edits) as string[] }));
}
