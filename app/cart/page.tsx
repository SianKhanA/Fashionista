"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { useInventory } from "@/components/inventory-provider";
import { formatBDT, products } from "@/lib/catalog";

export default function CartPage() {
  const { cart, hydrated, updateQuantity, removeFromCart } = useStore();
  const { live, loading } = useInventory();
  const lines = cart.flatMap((line) => {
    const product = products.find((p) => p.id === line.productId);
    return product ? [{ ...line, product }] : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  if (!hydrated) return <main className="container loading-state">Loading your bag…</main>;
  return <main>
    <section className="page-hero compact"><div className="container cart-heading">
      <h1 className="serif">Shopping bag</h1><Link className="text-link" href="/shop">Continue shopping</Link>
    </div></section>
    <div className="container cart-layout">
      <section className="cart-lines" aria-label="Items in your bag">
        {lines.length ? lines.map(({ product, productId, size, quantity }) => <article className="cart-line" key={`${productId}-${size}`}>
          <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden="true"><img src={product.images[0]} alt=""/></Link>
          <div>
            <p className="product-category">{product.category}</p>
            <h2><Link href={`/product/${product.slug}`}>{product.name}</Link></h2>
            <p>Size: {size}</p>
            <div className="quantity-control">
              <button type="button" disabled={quantity <= 1} onClick={() => updateQuantity(productId, size, quantity - 1)} aria-label={`Decrease quantity for ${product.name}, ${size}`}><Minus aria-hidden="true"/></button>
              <span aria-live="polite">{quantity}</span>
              <button type="button" disabled={quantity >= 10} onClick={() => updateQuantity(productId, size, quantity + 1)} aria-label={`Increase quantity for ${product.name}, ${size}`}><Plus aria-hidden="true"/></button>
            </div>
          </div>
          <div className="line-end"><strong>{formatBDT(product.price * quantity)}</strong>
            <button type="button" className="remove-button" aria-label={`Remove ${product.name}, ${size}`} onClick={() => removeFromCart(productId, size)}><Trash2 aria-hidden="true"/> Remove</button>
          </div>
        </article>) : <div className="empty-state"><ShoppingBag aria-hidden="true"/><h2 className="serif">Your bag is empty</h2><Link className="button button-primary" href="/shop">Browse collections</Link></div>}
      </section>
      {lines.length > 0 && <aside className="order-summary">
        <h2 className="serif">Order summary</h2>
        <p className="summary-total"><span>Subtotal</span><strong aria-live="polite">{formatBDT(subtotal)}</strong></p>
        <p><span>Delivery</span><span>Depends on destination</span></p>
        <Link className="button button-primary button-block" href="/checkout">Delivery and checkout</Link>
        {!loading && !live && <small>Online ordering is paused. View delivery options or request a quote.</small>}
      </aside>}
    </div>
  </main>;
}
