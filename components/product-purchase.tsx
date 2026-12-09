"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { useStore } from "./store-provider";
import { useInventory } from "./inventory-provider";

export function ProductPurchase({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart, toggleWishlist, wishlist, hydrated, cart } = useStore();
  const wished = wishlist.includes(product.id);
  const { live, demo, items } = useInventory();
  const available = !live || demo || Boolean(items[product.id]?.stock?.[size]);
  const alreadyInBag = cart.find((line) => line.productId === product.id && line.size === size)?.quantity ?? 0;
  const remaining = Math.max(0, 10 - alreadyInBag);
  function add() {
    if (!hydrated || !available || !remaining) return;
    addToCart(product.id, size, quantity);
    setAdded(true);
    setQuantity(1);
  }
  return <div className="purchase-panel">
    <fieldset><legend>Choose a size</legend><div className="size-options">{product.sizes.map((item) => <button type="button" className={size === item ? "active" : ""} aria-pressed={size === item} onClick={() => { setSize(item); setQuantity(1); setAdded(false); }} key={item}>{item}</button>)}</div></fieldset>
    <div className="purchase-row">
      <div className="quantity-select"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => { setQuantity(quantity - 1); setAdded(false); }}><Minus aria-hidden="true"/></button><span aria-live="polite">{quantity}</span><button type="button" aria-label="Increase quantity" disabled={quantity >= remaining} onClick={() => { setQuantity(quantity + 1); setAdded(false); }}><Plus aria-hidden="true"/></button></div>
      <button type="button" className="button button-primary" disabled={!available || !hydrated || quantity > remaining} onClick={add}>{!available ? "Out of stock" : !remaining ? "Bag limit reached" : <><ShoppingBag aria-hidden="true"/> Add to bag</>}</button>
      <button type="button" className={`icon-button ${wished ? "active" : ""}`} aria-label="Save to wishlist" aria-pressed={wished} disabled={!hydrated} onClick={() => toggleWishlist(product.id)}><Heart aria-hidden="true" fill={wished ? "currentColor" : "none"}/></button>
    </div>
    {added && <p className="purchase-feedback" role="status"><Check size={18} aria-hidden="true"/> Added to your bag. <Link className="text-link" href="/cart">View bag</Link></p>}
    <p className="purchase-note">{!live || demo ? "Sample style · Confirm availability with the boutique" : available ? "In stock · See delivery options at checkout" : "Ask the boutique about restocking or custom orders"}</p>
  </div>;
}
