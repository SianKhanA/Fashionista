"use client";

import Link from "next/link";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { collectionUrl } from "@/lib/collections";
import { CollectionSidebar } from "./collection-sidebar";
import { useStore } from "./store-provider";

export function SiteHeader() {
  const { cartCount, wishlist, hydrated } = useStore();
  return <>
    <div className="announcement"><Link href="/delivery">Shipping Worldwide Since 2012</Link></div>
    <header className="site-header">
      <div className="container header-row boutique-header">
        <Link className="brand boutique-brand" href="/">FASHIONISTA <span lang="bn">ফ্যাশনিস্তা</span></Link>
        <CollectionSidebar variant="header"/>
        <nav className="boutique-nav" aria-label="Main navigation">
          <Link href="/shop">Shop</Link>
          <Link href={collectionUrl("special", "Eid Collection 2027")}>Eid 2027</Link>
          <Link href="/tailoring">Tailoring</Link>
          <Link href="/delivery">Delivery</Link>
        </nav>
        <div className="header-actions">
          <Link className="icon-button hide-small" href="/shop" aria-label="Search products"><Search/></Link>
          <Link className="icon-button badge-wrap" href="/wishlist" aria-label="Wishlist"><Heart/><b>{hydrated ? wishlist.length : 0}</b></Link>
          <Link className="icon-button badge-wrap" href="/cart" aria-label="Shopping bag"><ShoppingBag/><b>{hydrated ? cartCount : 0}</b></Link>
        </div>
      </div>
    </header>
  </>;
}
