import { commerceEnabled, query, transaction, write } from "@/db/runtime";
import { calculateShipping, products } from "@/lib/catalog";
import { errorResponse, json, limit, readJson, record, RequestError } from "@/lib/http-security";
import { initiatePayment, onlinePaymentsEnabled } from "@/lib/payments";
import { normalizePhone } from "@/lib/phone";

const divisions = new Set(["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Barishal", "Sylhet", "Rangpur", "Mymensingh"]);
const catalog = new Map(products.map((product) => [product.id, product]));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(customer: Record<string, unknown>, key: string, max: number, min = 0) {
  const value = customer[key] == null && min === 0 ? "" : customer[key];
  if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
    throw new RequestError("Please check the delivery details.");
  }
  return value.trim();
}

export async function POST(request: Request) {
  try {
    if (!commerceEnabled()) throw new RequestError("Online ordering is paused. Please contact the boutique.", 503);
    const input = await readJson(request);
    await limit(request, "orders", 12);
    const customer = record(input.customer);
    const name = field(customer, "name", 80, 2);
    const phone = normalizePhone(field(customer, "phone", 22, 11));
    const email = field(customer, "email", 120);
    const address = field(customer, "address", 300, 8);
    const division = field(customer, "division", 20, 1);
    const district = field(customer, "district", 60, 1);
    const postcode = field(customer, "postcode", 12);
    const notes = field(customer, "notes", 300);
    if (!phone || !divisions.has(division) || (email && !emailPattern.test(email))) throw new RequestError("Please check the Bangladesh delivery details.");
    const method = input.paymentMethod;
    if (method !== "cod" && method !== "bkash" && method !== "card") throw new RequestError("Choose a payment method.");
    if (method !== "cod" && !onlinePaymentsEnabled()) throw new RequestError("Online payments are unavailable. Choose cash on delivery.", 503);
    if (method !== "cod" && !email) throw new RequestError("An email address is required for online payment.");
    const key = input.idempotencyKey;
    if (typeof key !== "string" || !/^[0-9a-f-]{36}$/i.test(key) || !Array.isArray(input.items) || !input.items.length || input.items.length > 30) {
      throw new RequestError("Please check your shopping bag.");
    }
    const seen = new Set<string>();
    const stock = new Map<string, number>();
    const lines = input.items.map((value: unknown) => {
      const item = record(value);
      const product = typeof item.productId === "string" ? catalog.get(item.productId) : undefined;
      if (!product || typeof item.size !== "string" || !product.sizes.includes(item.size) || typeof item.quantity !== "number" ||
        !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10 || seen.has(product.id + ":" + item.size)) {
        throw new RequestError("Please check the sizes and quantities in your bag.");
      }
      seen.add(product.id + ":" + item.size);
      stock.set(product.id, (stock.get(product.id) ?? 0) + item.quantity);
      return { product, size: item.size, quantity: item.quantity };
    });
    const subtotal = lines.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
    const shipping = calculateShipping(subtotal, division);
    const total = subtotal + shipping;
    const orderCode = "FAS-" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
    const now = new Date().toISOString();
    const stockCheck = [...stock].map(() => "EXISTS (SELECT 1 FROM catalog_inventory WHERE product_id=? AND quantity>=?)").join(" AND ");
    const [created] = await transaction([
      {
        sql: `INSERT INTO orders (order_code,idempotency_key,name,phone,email,address,division,district,postcode,notes,subtotal,shipping,total,payment_method,payment_status,status,created_at,updated_at)
          SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${stockCheck} ON CONFLICT(idempotency_key) DO NOTHING`,
        args: [orderCode,key,name,phone,email || null,address,division,district,postcode || null,notes || null,subtotal,shipping,total,method,method === "cod" ? "cash_due" : "pending",method === "cod" ? "placed" : "awaiting_payment",now,now,...[...stock].flatMap(([id,count]) => [id,count])],
      },
      ...lines.map(({ product, size, quantity }) => ({
        sql: "INSERT INTO order_items (order_id,product_id,name,size,quantity,unit_price) SELECT id,?,?,?,?,? FROM orders WHERE order_code=?",
        args: [product.id,product.name,size,quantity,product.price,orderCode],
      })),
      ...[...stock].map(([id, count]) => ({
        sql: "UPDATE catalog_inventory SET quantity=quantity-? WHERE product_id=? AND EXISTS (SELECT 1 FROM orders WHERE order_code=?)",
        args: [count,id,orderCode],
      })),
    ]);
    if (!created.changes) {
      const [existing] = await query<{ code: string; method: string }>("SELECT order_code AS code, payment_method AS method FROM orders WHERE idempotency_key=? AND phone=?", [key,phone]);
      if (existing?.method === "cod" && method === "cod") return json({ orderCode: existing.code });
      throw new RequestError(existing ? "This payment attempt already exists. Contact the boutique before retrying." : "An item is no longer available in that quantity. Please update your bag.", 409);
    }
    if (method !== "cod") {
      try {
        const paymentUrl = await initiatePayment({ orderCode, total, name, phone, email, address, paymentMethod: method });
        return json({ orderCode, paymentUrl }, 201);
      } catch {
        await write("UPDATE orders SET status='payment_review', updated_at=? WHERE order_code=? AND payment_status='pending'", [now, orderCode]);
        throw new RequestError("Payment could not start. Contact the boutique before retrying.", 502);
      }
    }
    return json({ orderCode }, 201);
  } catch (error) { return errorResponse(error); }
}
