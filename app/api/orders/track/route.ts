import { query } from "@/db/runtime";
import { errorResponse, json, limit, readJson, RequestError } from "@/lib/http-security";
import { normalizePhone } from "@/lib/phone";

export async function POST(request: Request) {
  try {
    const body = await readJson(request);
    const code = typeof body.orderCode === "string" ? body.orderCode.trim().toUpperCase() : "";
    const phone = typeof body.phone === "string" ? normalizePhone(body.phone) : null;
    if (!/^FAS-[A-F0-9]{10,20}$/.test(code) || !phone) throw new RequestError("Enter your order number and Bangladesh mobile number.");
    await limit(request, "tracking", 12);
    const [order] = await query<{ id: number; orderCode: string; status: string; paymentStatus: string; total: number; createdAt: string; demo: number }>(
      "SELECT id,order_code AS orderCode,status,payment_status AS paymentStatus,total,created_at AS createdAt,is_demo AS demo FROM orders WHERE order_code=? AND phone IN (?,?,?)",
      [code, phone, "88" + phone, "+88" + phone],
    );
    if (!order) throw new RequestError("No order matched those details.", 404);
    const { id, ...details } = order;
    return json({ ...details, items: await query("SELECT name,size,quantity FROM order_items WHERE order_id=?", [id]) });
  } catch (error) { return errorResponse(error); }
}
