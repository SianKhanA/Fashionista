"use client";

import Link from "next/link";
import { ChevronDown, List, Menu, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { collections } from "@/lib/collections";
import { shopUrl } from "@/lib/shop-navigation";

export function CollectionSidebar({ category, section, service = false, variant = "shop" }: {
  category?: string;
  section?: string;
  service?: boolean;
  variant?: "shop" | "header";
}) {
  const id = useId();
  const drawer = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  const backdropPressed = useRef(false);
  const close = () => drawer.current?.close();

  return <div className={variant === "header" ? "header-collections" : "catalog-drawer-bar"}>
    <button ref={trigger} type="button" className={variant === "header" ? "header-drawer-trigger" : "catalog-drawer-trigger"} aria-label={variant === "header" ? "Open collections menu" : undefined} aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={() => {
      drawer.current?.showModal();
      setOpen(true);
    }}>
      {variant === "header" ? <><Menu aria-hidden="true" size={20}/><span>Collections</span></> : <><List aria-hidden="true" size={19}/> Browse collections</>}
    </button>
    <dialog ref={drawer} id={id} className="catalog-drawer" aria-labelledby={id + "-title"}
      onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}
      onPointerDown={(event) => { backdropPressed.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (backdropPressed.current && event.target === event.currentTarget) close(); backdropPressed.current = false; }}>
      <div className="catalog-drawer-panel">
        <header className="catalog-drawer-heading">
          <h2 id={id + "-title"} className="serif">Collections</h2>
          <button type="button" className="icon-button" aria-label="Close collections drawer" onClick={close}><X aria-hidden="true" size={21}/></button>
        </header>
        <nav className="catalog-collection-nav" aria-label="Shop collections">
          <ul>
            <li><Link href="/shop" aria-current={category === "" ? "page" : undefined} onNavigate={close}>All collections</Link></li>
            {collections.map((group) => {
              const active = group.id === category;
              const showSubcategories = expanded.includes(group.id);
              const subcategoryId = id + "-" + group.id;
              return <li key={group.id}>
                <div className={active ? "catalog-category-row catalog-current-group" : "catalog-category-row"}>
                  <Link href={group.id === "tailoring" ? "/tailoring" : shopUrl({ category: group.id })} aria-current={active && !section ? "page" : undefined} onNavigate={close}>
                    {group.name}<small lang="bn">{group.bn}</small>
                  </Link>
                  <button type="button" className="catalog-category-toggle"
                    aria-label={group.name + " subcategories"} aria-expanded={showSubcategories} aria-controls={subcategoryId}
                    onClick={() => setExpanded((previous) => previous.includes(group.id) ? previous.filter((value) => value !== group.id) : [...previous, group.id])}>
                    <ChevronDown size={19} aria-hidden="true"/>
                  </button>
                </div>
                <ul id={subcategoryId} className="catalog-subcollections" hidden={!showSubcategories}>
                  {group.sections.map((name) => <li key={name}>
                    <Link href={service && group.id === "tailoring" ? "#tailoring-enquiry" : shopUrl({ category: group.id, section: name })} aria-current={active && section === name ? "page" : undefined} onNavigate={close}>{name}</Link>
                  </li>)}
                </ul>
              </li>;
            })}
            {variant === "header" && <li><Link href="/delivery" onNavigate={close}>Delivery options</Link></li>}
          </ul>
        </nav>
      </div>
    </dialog>
  </div>;
}
