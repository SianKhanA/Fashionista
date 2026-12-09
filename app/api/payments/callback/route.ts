import { settlePayment } from "@/lib/payment-callback";
import { siteUrl } from "@/lib/site-url";

export async function POST(request: Request) {
  const order = await settlePayment(request).catch(() => null);
  const path = order ? `/order/success?order=${encodeURIComponent(order)}` : "/checkout?payment=failed";
  return Response.redirect(siteUrl() + path, 303);
}
