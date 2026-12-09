import { query, write } from "@/db/runtime";
import { checkOwner, errorResponse, json, readJson, RequestError } from "@/lib/http-security";

export async function GET(request: Request) {
  try {
    await checkOwner(request);
    return json({ orders: await query(
      "SELECT order_code AS code,name,phone,address,division,district,total,payment_status AS payment,status,created_at AS createdAt FROM orders ORDER BY id DESC LIMIT 50",
    ) });
  } catch (error) { return errorResponse(error); }
}

export async function PATCH(request: Request) {
  try {
    await checkOwner(request);
    const { code, status } = await readJson(request);
    if (typeof code !== "string" || !/^FAS-(?:[A-F0-9]{10}|[A-F0-9]{16})$/.test(code)) throw new RequestError("Invalid order.");
    if (status !== "dispatched" && status !== "delivered") throw new RequestError("Invalid fulfillment status.");
    const changed = await write(
      "UPDATE orders SET status=?,payment_status=CASE WHEN ?='delivered' AND payment_method='cod' THEN 'paid' ELSE payment_status END,updated_at=? WHERE order_code=? AND ((?='dispatched' AND status IN ('placed','confirmed') AND (payment_method='cod' OR payment_status='paid')) OR (?='delivered' AND status='dispatched'))",
      [status,status,new Date().toISOString(),code,status,status],
    );
    if (!changed) throw new RequestError("Order is no longer eligible for this update.", 409);
    return json({ saved: true });
  } catch (error) { return errorResponse(error); }
}
