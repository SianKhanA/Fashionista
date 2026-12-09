import { inventoryEntries } from "@/db/inventory";
import { commerceEnabled } from "@/db/runtime";
import { json } from "@/lib/http-security";
import { onlinePaymentsEnabled } from "@/lib/payments";

export async function GET() {
  if (!commerceEnabled()) return json({ live: false, items: [] });
  try {
    const items = await inventoryEntries();
    return json({ live: true, onlinePayments: onlinePaymentsEnabled(), items: items.map((item) => ({ ...item, quantity: Number(item.quantity > 0) })) });
  } catch {
    return json({ live: false, items: [] }, 503);
  }
}
