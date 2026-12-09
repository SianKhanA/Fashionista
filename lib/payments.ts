import { siteUrl } from "./site-url";

type PaymentOrder = { orderCode: string; total: number; name: string; phone: string; email?: string; address: string; paymentMethod: "bkash" | "card" };
export function onlinePaymentsEnabled() {
  return Boolean(process.env.ENABLE_ONLINE_PAYMENTS === "true" && process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWORD);
}

function config() {
  if (!onlinePaymentsEnabled()) throw new Error("Online payments are disabled");
  const base = process.env.SSLCOMMERZ_SANDBOX === "false" ? "https://securepay.sslcommerz.com" : "https://sandbox.sslcommerz.com";
  return { base, credentials: { store_id: process.env.SSLCOMMERZ_STORE_ID!, store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD! } };
}

export async function initiatePayment(order: PaymentOrder) {
  const { base, credentials } = config();
  const origin = siteUrl();
  const body = new URLSearchParams({
    ...credentials, total_amount: String(order.total), currency: "BDT", tran_id: order.orderCode,
    success_url: origin + "/api/payments/callback", fail_url: origin + "/api/payments/fail", cancel_url: origin + "/api/payments/cancel", ipn_url: origin + "/api/payments/ipn",
    cus_name: order.name, cus_email: order.email ?? "", cus_add1: order.address, cus_city: "Bangladesh", cus_country: "Bangladesh", cus_phone: order.phone,
    shipping_method: "YES", ship_name: order.name, ship_add1: order.address, ship_city: "Bangladesh", ship_country: "Bangladesh",
    product_name: "FashionistA order " + order.orderCode, product_category: "Clothing", product_profile: "general",
    multi_card_name: order.paymentMethod === "bkash" ? "bkash" : "visacard,mastercard,amexcard",
  });
  const response = await fetch(base + "/gwprocess/v4/api.php", { method: "POST", body, redirect: "error", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Gateway unavailable");
  const data = await response.json() as { status?: string; GatewayPageURL?: string };
  if (data.status !== "SUCCESS" || !data.GatewayPageURL) throw new Error("Gateway unavailable");
  const url = new URL(data.GatewayPageURL);
  if (url.origin !== base || url.username || url.password) throw new Error("Invalid gateway URL");
  return url.href;
}

export async function validatePayment(valId: string) {
  const { base, credentials } = config();
  const url = new URL(base + "/validator/api/validationserverAPI.php");
  url.search = new URLSearchParams({ ...credentials, val_id: valId, format: "json" }).toString();
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10000), cache: "no-store" });
  if (!response.ok) throw new Error("Gateway validation unavailable");
  return response.json() as Promise<{ status?: string; tran_id?: string; amount?: string; currency?: string; risk_level?: string | number }>;
}
