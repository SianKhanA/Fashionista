"use client";

import { useState, type FormEvent } from "react";
import { products } from "@/lib/catalog";
import { collections, type CatalogEntry } from "@/lib/collections";
import { OwnerOrders } from "@/components/owner-orders";

export default function OwnerPage() {
  const [key, setKey] = useState("");
  const [active, setActive] = useState(false);
  const [entries, setEntries] = useState<Record<string, CatalogEntry>>({});
  const [productId, setProductId] = useState(products[0].id);
  const [size, setSize] = useState(products[0].sizes[0]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function request(method: string, body?: { productId: string; size: string; adjustment: number; edits: string[] }) {
    const response = await fetch("/api/owner/inventory", {
      method, cache: "no-store",
      headers: { Authorization: `Bearer ${key}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json() as { items: CatalogEntry[]; error?: string };
    if (!response.ok) throw new Error(data.error ?? "Request failed.");
    return data;
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setStatus("");
    try {
      const { items } = await request("GET");
      setEntries(Object.fromEntries(items.map((item) => [item.productId, item])));
      setActive(true);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Request failed."); }
    finally { setBusy(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setStatus("");
    const formNode = event.currentTarget;
    const form = new FormData(formNode);
    const change = { productId, size, adjustment: Number(form.get("adjustment")), edits: form.getAll("edit").map(String) };
    try {
      const { items } = await request("PUT", change);
      setEntries(Object.fromEntries(items.map((item) => [item.productId, item])));
      const input = formNode.querySelector<HTMLInputElement>('[name="adjustment"]');
      if (input) input.value = "0";
      setStatus("Inventory saved.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Request failed."); }
    finally { setBusy(false); }
  }

  const entry = entries[productId];
  const product = products.find((item) => item.id === productId)!;
  return <main className="container narrow-page">
    <h1 className="serif boutique-title">Boutique inventory</h1>
    {active ? <>
      <button className="text-button" onClick={() => { setKey(""); setEntries({}); setStatus(""); setActive(false); }}>Sign out</button>
      <form className="form-card track-form" onSubmit={save} key={productId}>
        <label>Style<select value={productId} onChange={(e) => { setProductId(e.target.value); setSize(products.find((item) => item.id === e.target.value)!.sizes[0]); setStatus(""); }} disabled={busy}>
          {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select></label>
        <label>Size<select value={size} onChange={(e) => setSize(e.target.value)} disabled={busy}>{product.sizes.map((value) => <option key={value}>{value}</option>)}</select></label>
        <p>Available in this size: {entry?.stock?.[size] ?? 0}</p>
        <label>Stock adjustment (add or subtract)<input key={size} type="number" name="adjustment" min={-10000} max={10000} required defaultValue={0}/></label>
        <fieldset><legend>Special collections</legend>{collections[9].sections.filter((edit) => edit !== "Ready to Deliver" && edit !== "Sale & Clearance").map((edit) =>
          <label className="owner-checkbox" key={edit}><input type="checkbox" name="edit" value={edit} defaultChecked={entry?.edits.includes(edit)}/>{edit}</label>)}</fieldset>
        <button className="button button-primary" disabled={busy}>Save style</button>
      </form>
      <OwnerOrders ownerKey={key}/>
    </> : <form className="form-card track-form" onSubmit={signIn}>
      <label>Owner access key<input type="password" required maxLength={64} minLength={64} autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)}/></label>
      <button className="button button-primary" disabled={busy}>Open inventory</button>
    </form>}
    <p role="status">{status}</p>
  </main>;
}
