import { products } from "@/lib/catalog";
import { collections } from "@/lib/collections";
import { inventoryEntries } from "@/db/inventory";
import { database } from "@/db/runtime";
import { checkOwner, errorResponse, json, readJson, RequestError } from "@/lib/http-security";

const editable = new Set<string>(collections[9].sections.filter((edit) => edit !== "Ready to Deliver" && edit !== "Sale & Clearance"));
const known = new Map(products.map((p) => [p.id, p]));

export async function GET(request: Request) {
  try {
    await checkOwner(request);
    return json({ items: await inventoryEntries() });
  } catch (error) { return errorResponse(error); }
}

export async function PUT(request: Request) {
  try {
    await checkOwner(request);
    const { productId, size, adjustment, edits } = await readJson(request);
    const product = typeof productId === "string" ? known.get(productId) : undefined;
    if (!product || typeof size !== "string" || !product.sizes.includes(size) || typeof adjustment !== "number" ||
      !Number.isInteger(adjustment) || Math.abs(adjustment) > 10000 ||
      !Array.isArray(edits) || edits.length > editable.size || edits.some((edit) => typeof edit !== "string" || !editable.has(edit))) {
      throw new RequestError("Choose a valid style, size, stock adjustment, and collections.");
    }
    const db = database();
    try {
      await db.batch([
        db.prepare("INSERT INTO inventory (product_id,size,quantity) VALUES (?,?,COALESCE((SELECT quantity FROM inventory WHERE product_id=? AND size=?),0)+?) ON CONFLICT(product_id,size) DO UPDATE SET quantity=excluded.quantity")
          .bind(product.id, size, product.id, size, adjustment),
        db.prepare("INSERT INTO catalog_edits (product_id,edits) VALUES (?,?) ON CONFLICT(product_id) DO UPDATE SET edits=excluded.edits")
          .bind(product.id, JSON.stringify([...new Set(edits)])),
      ]);
    } catch (error) {
      if (error instanceof Error && error.message.includes("stock_quantity")) throw new RequestError("This adjustment would make stock negative. Refresh counts before retrying.", 409);
      throw error;
    }
    return json({ items: await inventoryEntries() });
  } catch (error) { return errorResponse(error); }
}
