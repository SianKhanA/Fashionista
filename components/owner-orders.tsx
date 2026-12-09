"use client";

import { useState } from "react";
import { formatBDT } from "@/lib/catalog";

type Order = {
  code: string; name: string; phone: string; address: string; division: string; district: string;
  total: number; payment: string; status: string; createdAt: string; items: string | null;
};

export function OwnerOrders({ ownerKey }: { ownerKey: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function load(update?: { code: string; status: string }) {
    setBusy(true); setMessage("");
    const headers = { Authorization: `Bearer ${ownerKey}` };
    try {
      if (update) {
        const result = await fetch("/api/owner/orders", {
          method: "PATCH", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(update),
        });
        if (!result.ok) throw new Error("Could not update this order.");
      }
      const response = await fetch("/api/owner/orders", { headers, cache: "no-store" });
      if (!response.ok) throw new Error("Could not load orders.");
      const data = await response.json() as { orders: Order[] };
      setOrders(data.orders);
      if (update) setMessage("Order updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed.");
    } finally { setBusy(false); }
  }

  return <section className="form-card owner-orders">
    <h2 className="serif">Recent orders</h2>
    <button className="button button-light" disabled={busy} onClick={() => load()}>{orders ? "Refresh orders" : "Load orders"}</button>
    <p role="status">{message}</p>
    {orders?.length === 0 && <p>No orders yet.</p>}
    {orders?.map((order) => {
      const next = order.status === "dispatched" ? "delivered" :
        ["placed", "confirmed"].includes(order.status) && ["paid", "cash_due"].includes(order.payment) ? "dispatched" : null;
      return <article key={order.code}>
        <h3>{order.code} · {formatBDT(order.total)}</h3>
        <p>{order.name} · {order.phone}<br/>{order.address}, {order.district}, {order.division}</p>
        {order.items && <ul>{order.items.split("\n").map((line, i) => <li key={i}>{line}</li>)}</ul>}
        <p>{order.status.replaceAll("_", " ")} · {order.payment.replaceAll("_", " ")}</p>
        {next && <button className="button button-light" disabled={busy} onClick={() => load({ code: order.code, status: next })}>Mark {next}</button>}
      </article>;
    })}
  </section>;
}
