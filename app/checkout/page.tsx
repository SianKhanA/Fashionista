"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStore } from "@/components/store-provider";
import { useInventory } from "@/components/inventory-provider";
import { calculateShipping, formatBDT, products } from "@/lib/catalog";
import { boutiqueMessenger } from "@/lib/boutique";
import { CHECKOUT_KEY, checkoutAttempt, pendingCheckout, writeStorage } from "@/lib/browser-store";

const divisions = ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Barishal", "Sylhet", "Rangpur", "Mymensingh"];
const methods = [["cod", "Cash on delivery"], ["bkash", "bKash"], ["card", "Credit or debit card"]] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, hydrated } = useStore();
  const { live, loading, items, onlinePayments, demo } = useInventory();
  const [destination, setDestination] = useState("BD");
  const [division, setDivision] = useState("Dhaka");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lines = cart.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? [{ ...line, product }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const shipping = calculateShipping(subtotal, division);
  const unavailable = !demo && lines.some((line) => !items[line.productId]?.stock?.[line.size]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !live || destination !== "BD") return;
    setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    const paymentMethod = data.get("paymentMethod");
    data.delete("paymentMethod");
    const payload = { customer: Object.fromEntries(data.entries()), paymentMethod, items: cart };
    try {
      const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(payload)));
      const fingerprint = Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
      const attempt = checkoutAttempt(fingerprint, String(payload.customer.phone), cart, pendingCheckout());
      writeStorage(CHECKOUT_KEY, JSON.stringify(attempt));
      const response = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, idempotencyKey: attempt.key }),
      });
      const result = await response.json() as { orderCode?: string; paymentUrl?: string; error?: string };
      if (!response.ok || !result.orderCode) throw new Error(result.error ?? "Could not place the order.");
      writeStorage(CHECKOUT_KEY, JSON.stringify({ ...attempt, orderCode: result.orderCode }));
      if (result.paymentUrl) {
        window.location.assign(result.paymentUrl);
      } else {
        router.push("/order/success?order=" + encodeURIComponent(result.orderCode));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not place the order.");
      setBusy(false);
    }
  }

  if (!hydrated || loading) return <main className="container loading-state">Preparing checkout…</main>;
  if (!lines.length) return <main className="container empty-state page-space"><h1 className="serif">Your bag is empty</h1><Link className="button button-primary" href="/shop">Go to shop</Link></main>;
  return <main>
    <section className="page-hero compact"><div className="container cart-heading"><h1 className="serif">{live ? "Complete your order" : "Delivery options"}</h1><Link href="/cart" className="text-link">Back to your bag</Link></div></section>
    <form className="container checkout-layout" onSubmit={submit}>
      <div className="checkout-form">
        <section className="form-card">
          {demo && <p className="catalog-note">Test checkout. Test orders will not be dispatched.</p>}
          <h2 className="serif">Where should it arrive?</h2>
          <div className="form-grid"><label className="full">Delivery destination<select value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="BD">Bangladesh</option><option value="international">Outside Bangladesh</option>
          </select></label></div>
          {destination !== "BD" ? <><p>Ask for a quote with your destination country, postal code and chosen styles.</p><a className="button button-primary" href={boutiqueMessenger} target="_blank" rel="noopener noreferrer">Request a shipping quote</a></>
            : !live ? <><p>Online ordering is paused. Contact the boutique to confirm current stock and delivery.</p><a className="button button-primary" href={boutiqueMessenger} target="_blank" rel="noopener noreferrer">Ask the boutique</a></>
            : <div className="form-grid">
              <label>Recipient name<input name="name" required minLength={2} maxLength={80} autoComplete="shipping name"/></label>
              <label>Bangladesh mobile<input name="phone" type="tel" required minLength={11} maxLength={22} autoComplete="shipping tel"/></label>
              <label className="full">Email {onlinePayments ? "(required for online payment)" : "(optional)"}<input name="email" type="email" maxLength={120} autoComplete="email"/></label>
              <label className="full">Full address<textarea name="address" required minLength={8} maxLength={300} rows={3} autoComplete="shipping street-address"/></label>
              <label>Division<select name="division" value={division} onChange={(e) => setDivision(e.target.value)}>{divisions.map((name) => <option key={name}>{name}</option>)}</select></label>
              <label>District<input name="district" maxLength={60} required autoComplete="shipping address-level2"/></label>
              <label>Postcode (optional)<input name="postcode" maxLength={12} inputMode="numeric" autoComplete="shipping postal-code"/></label>
              <label className="full">Order note (optional)<textarea name="notes" maxLength={300} rows={2}/></label>
            </div>}
        </section>
        {destination === "BD" && live && <section className="form-card">
          <h2 className="serif">Payment method</h2>
          <div className="payment-options">{methods.filter(([id]) => id === "cod" || onlinePayments).map(([id, label]) =>
            <label key={id}><input type="radio" name="paymentMethod" value={id} defaultChecked={id === "cod"}/>{label}</label>)}</div>
        </section>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
      <aside className="order-summary checkout-summary">
        <h2 className="serif">Your order</h2>
        {lines.map((line) => <div className="summary-line" key={line.productId + line.size}><img src={line.product.images[0]} alt=""/><span>{line.product.name}<small>{line.size} · Qty {line.quantity}</small></span><b>{formatBDT(line.product.price * line.quantity)}</b></div>)}
        <p><span>Subtotal</span><strong>{formatBDT(subtotal)}</strong></p>
        <p><span>Delivery</span><strong>{destination !== "BD" || !live ? "Confirmed by the boutique" : shipping ? formatBDT(shipping) : "Free"}</strong></p>
        {destination === "BD" && live && <>
          <p className="summary-total"><span>Total</span><strong>{formatBDT(subtotal + shipping)}</strong></p>
          {unavailable && <p>An item is out of stock. <Link href="/cart">Review your bag</Link>.</p>}
          <button className="button button-primary button-block" disabled={busy || unavailable}>{busy ? "Placing order…" : "Place order"}</button>
        </>}
      </aside>
    </form>
  </main>;
}
