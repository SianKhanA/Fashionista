import { database, commerceEnabled } from "@/db/runtime";
import { limit, readBody, RequestError } from "@/lib/http-security";
import { confirmPayment } from "@/lib/payment-service";
import { onlinePaymentsEnabled } from "@/lib/payments";

export async function settlePayment(request: Request) {
  if (!commerceEnabled() || !onlinePaymentsEnabled()) throw new RequestError("Payment validation unavailable.", 503);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/x-www-form-urlencoded") throw new RequestError("Invalid notification.");
  const form = new URLSearchParams(await readBody(request, 8192));
  const validationId = form.get("val_id") ?? "";
  if (!/^[A-Za-z0-9_-]{6,100}$/.test(validationId)) throw new RequestError("Invalid notification.");
  await limit(request, "payment-validation", 120);
  return confirmPayment(database(), validationId);
}
