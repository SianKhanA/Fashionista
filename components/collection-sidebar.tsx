"use client";

import Link from "next/link";
import { ChevronDown, List } from "lucide-react";
import { useId, useRef, useState } from "react";
import { collections } from "@/lib/collections";
import { shopUrl } from "@/lib/shop-navigation";

export function CollectionSidebar({ category, section, service = false }: { category: string; section: string; service?: boolean }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  function close() {
    if (expanded && trigger.current?.getClientRects().length) trigger.current.focus();
    setExpanded(false);
  }

  return <aside className="catalog-sidebar" onKeyDown={(event) => {
    if (event.key === "Escape" && expanded) {
      close();
    }
  }}>
    <button ref={trigger} type="button" className="catalog-mobile-toggle" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
      <List aria-hidden="true" size={19}/> Browse collections <ChevronDown aria-hidden="true" size={18}/>
    </button>
    <nav id={id} className="catalog-collection-nav" aria-label="Shop collections" data-expanded={expanded}>
      <h2 className="serif">Collections</h2>
      <ul>
        <li><Link href="/shop" aria-current={!category ? "page" : undefined} onClick={close}>All collections</Link></li>
        {collections.map((group) => {
          const active = group.id === category;
          return <li key={group.id} className={active ? "catalog-current-group" : undefined}>
            <Link href={group.id === "tailoring" ? "/tailoring" : shopUrl({ category: group.id })} aria-current={active && !section ? "page" : undefined} onClick={close}>
              {group.name}<small lang="bn">{group.bn}</small>
            </Link>
            {active && <ul className="catalog-subcollections">
              {group.sections.map((name) => <li key={name}>
                <Link href={service && group.id === "tailoring" ? "#tailoring-enquiry" : shopUrl({ category: group.id, section: name })} aria-current={section === name ? "page" : undefined} onClick={close}>{name}</Link>
              </li>)}
            </ul>}
          </li>;
        })}
      </ul>
    </nav>
  </aside>;
}
