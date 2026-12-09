"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { collectionUrl, collections } from "@/lib/collections";
import { useStore } from "./store-provider";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const { cartCount, wishlist, hydrated } = useStore();
  const close = () => setOpen(false);
  function toggle(button: HTMLButtonElement) {
    trigger.current = button;
    setOpen((current) => !current);
  }
  return <>
    <div className="announcement"><Link href="/delivery">Shipping Worldwide Since 2012</Link></div>
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        close();
        trigger.current?.focus();
      }
    }}>
      <div className="container header-row boutique-header">
        <button type="button" className="icon-button boutique-mobile" aria-expanded={open} aria-controls="collection-menu" aria-label={open ? "Close collections" : "Open collections"} onClick={(e) => toggle(e.currentTarget)}>{open ? <X/> : <Menu/>}</button>
        <Link className="brand boutique-brand" href="/" onClick={close}>FASHIONISTA <span lang="bn">ফ্যাশনিস্তা</span></Link>
        <nav className="boutique-nav" aria-label="Main navigation">
          <Link href="/shop" onClick={close}>Shop</Link>
          <button type="button" className="text-button" aria-expanded={open} aria-controls="collection-menu" onClick={(e) => toggle(e.currentTarget)}>Collections</button>
          <Link href={collectionUrl("special", "Eid Collection 2027")} onClick={close}>Eid 2027</Link>
          <Link href="/tailoring" onClick={close}>Tailoring</Link>
          <Link href="/delivery" onClick={close}>Delivery</Link>
        </nav>
        <div className="header-actions">
          <Link className="icon-button hide-small" href="/shop" aria-label="Search products" onClick={close}><Search/></Link>
          <Link className="icon-button badge-wrap" href="/wishlist" aria-label="Wishlist" onClick={close}><Heart/><b>{hydrated ? wishlist.length : 0}</b></Link>
          <Link className="icon-button badge-wrap" href="/cart" aria-label="Shopping bag" onClick={close}><ShoppingBag/><b>{hydrated ? cartCount : 0}</b></Link>
        </div>
      </div>
      <nav className="collection-menu" id="collection-menu" aria-label="All collections" hidden={!open}>
        <div className="container collection-menu-grid">
          {collections.map((group) => <Link href={group.id === "tailoring" ? "/tailoring" : collectionUrl(group.id)} key={group.id} onClick={close}>{group.name}<span lang="bn">{group.bn}</span></Link>)}
          <Link href="/shop" onClick={close}>Shop all<span lang="bn">সব পণ্য</span></Link>
          <Link href="/delivery" onClick={close}>Delivery<span lang="bn">ডেলিভারি</span></Link>
        </div>
      </nav>
    </header>
  </>;
}
