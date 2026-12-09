"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { formatBDT } from "@/lib/catalog";
import { useStore } from "./store-provider";
import { useInventory } from "./inventory-provider";

export function ProductCard({ product, priority = false, returnTo }: { product: Product; priority?: boolean; returnTo?: string }) {
  const { wishlist, toggleWishlist, hydrated } = useStore();
  const wished = wishlist.includes(product.id);
  const { live, items } = useInventory();
  const href = "/product/" + product.slug + (returnTo ? "?" + new URLSearchParams({ shop: returnTo }) : "");
  return <article className="product-card">
    <div className="product-image">
      <Link href={href} tabIndex={-1} aria-hidden="true"><img src={product.images[0]} alt="" loading={priority ? "eager" : "lazy"} decoding="async"/></Link>
      {live && items[product.id]?.quantity > 0 && <span className="product-badge">Ready to Deliver</span>}
      <button type="button" className={`wish-button ${wished ? "active" : ""}`} aria-label={`Save ${product.name} to wishlist`} aria-pressed={wished} disabled={!hydrated} onClick={() => toggleWishlist(product.id)}><Heart aria-hidden="true" fill={wished ? "currentColor" : "none"}/></button>
    </div>
    <div className="product-info"><p className="product-category">{product.category}</p><h3><Link href={href}>{product.name}</Link></h3><div className="product-meta"><span>{formatBDT(product.price)} {product.compareAt && <del>{formatBDT(product.compareAt)}</del>}</span></div></div>
  </article>;
}
