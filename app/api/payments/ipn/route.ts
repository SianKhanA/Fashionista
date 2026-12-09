import { settlePayment } from "@/lib/payment-callback";
import { errorResponse, json } from "@/lib/http-security";

export async function POST(request: Request) {
  try {
    const order = await settlePayment(request);
    return json({ accepted: Boolean(order) }, order ? 200 : 400);
  } catch (error) { return errorResponse(error); }
}
