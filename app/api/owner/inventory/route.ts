import { products } from "@/lib/catalog";
import { collections } from "@/lib/collections";
import { inventoryEntries } from "@/db/inventory";
import { write } from "@/db/runtime";
import { checkOwner, errorResponse, json, readJson, RequestError } from "@/lib/http-security";

const editable = new Set<string>(collections[9].sections.filter((edit) => edit !== "Ready to Deliver" && edit !== "Sale & Clearance"));
const known = new Set(products.map((p) => p.id));

export async function GET(request: Request) {
  try {
    await checkOwner(request);
    return json({ items: await inventoryEntries() });
  } catch (error) { return errorResponse(error); }
}

export async function PUT(request: Request) {
  try {
    await checkOwner(request);
    const { productId, quantity, edits } = await readJson(request);
    if (typeof productId !== "string" || !known.has(productId) || typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 0 || quantity > 10000 ||
      !Array.isArray(edits) || edits.length > editable.size || edits.some((edit) => typeof edit !== "string" || !editable.has(edit))) {
      throw new RequestError("Choose a known style, a valid stock count, and supported collections.");
    }
    await write("INSERT INTO catalog_inventory (product_id, quantity, edits) VALUES (?, ?, ?) ON CONFLICT(product_id) DO UPDATE SET quantity=excluded.quantity, edits=excluded.edits",
      [productId, quantity, JSON.stringify([...new Set(edits)])]);
    return json({ saved: true });
  } catch (error) { return errorResponse(error); }
}
