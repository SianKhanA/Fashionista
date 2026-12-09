import { commerceEnabled, query, write } from "@/db/runtime";
import { limit, readBody } from "@/lib/http-security";
import { onlinePaymentsEnabled, validatePayment } from "@/lib/payments";

export async function settlePayment(request: Request) {
  if (!commerceEnabled() || !onlinePaymentsEnabled()) return null;
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/x-www-form-urlencoded") return null;
  const form = new URLSearchParams(await readBody(request, 8192));
  const code = form.get("tran_id") ?? "";
  const validationId = form.get("val_id") ?? "";
  if (!/^FAS-(?:[A-F0-9]{10}|[A-F0-9]{16})$/.test(code) || !/^[A-Za-z0-9_-]{6,128}$/.test(validationId)) return null;
  await limit(request, "payment-validation", 60);
  const [order] = await query<{ total: number; payment_status: string; transaction_id: string | null }>(
    "SELECT total,payment_status,transaction_id FROM orders WHERE order_code=? AND payment_method IN ('bkash','card')", [code],
  );
  if (!order) return null;
  if (order.payment_status === "paid") return order.transaction_id === validationId ? code : null;
  const result = await validatePayment(validationId);
  if (!["VALID", "VALIDATED"].includes(result.status ?? "") || result.tran_id !== code ||
    result.currency !== "BDT" || Number(result.amount) !== order.total || String(result.risk_level) !== "0") return null;
  await write("UPDATE orders SET payment_status='paid',status='confirmed',transaction_id=?,updated_at=? WHERE order_code=? AND payment_status='pending' AND transaction_id IS NULL",
    [validationId, new Date().toISOString(), code]);
  const [after] = await query<{ transaction_id: string }>("SELECT transaction_id FROM orders WHERE order_code=? AND payment_status='paid'", [code]);
  return after?.transaction_id === validationId ? code : null;
}
