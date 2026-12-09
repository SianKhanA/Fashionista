import { checkoutMode } from "@/lib/checkout-mode";
import { json } from "@/lib/http";
import { commerceEnabled } from "@/db/runtime";
import { onlinePaymentsEnabled } from "@/lib/payments";
export async function GET() {
  const mode = commerceEnabled() ? checkoutMode() : "disabled";
  return json({ mode, online: mode !== "disabled" && onlinePaymentsEnabled() });
}
