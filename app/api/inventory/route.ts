import { inventoryEntries } from "@/db/inventory";
import { commerceEnabled } from "@/db/runtime";
import { json } from "@/lib/http-security";
import { onlinePaymentsEnabled } from "@/lib/payments";
import { checkoutMode } from "@/lib/checkout-mode";

export async function GET() {
  if (!commerceEnabled()) return json({ live: false, items: [] });
  try {
    const items = await inventoryEntries();
    return json({ live: true, demo: checkoutMode() === "sandbox", onlinePayments: onlinePaymentsEnabled(), items: items.map(({ productId, quantity, edits, stock }) => ({
      productId, quantity: Number(quantity > 0), edits,
      stock: Object.fromEntries(Object.entries(stock ?? {}).map(([size, count]) => [size, Number(count > 0)])),
    })) });
  } catch {
    return json({ live: false, items: [] }, 503);
  }
}
