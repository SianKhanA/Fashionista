import { database } from "@/db/runtime";
import { createOrder } from "@/lib/order-service";
import { requireCheckout } from "@/lib/checkout-mode";
import { errorResponse, json, limit, readJson } from "@/lib/http-security";
export async function POST(request: Request) {
  try {
    const input = await readJson(request);
    requireCheckout();
    await limit(request, "orders", 12);
    return json(await createOrder(database(), input), 201);
  }
  catch (error) { return errorResponse(error); }
}
