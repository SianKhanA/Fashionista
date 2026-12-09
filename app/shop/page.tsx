"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { useInventory } from "@/components/inventory-provider";
import { materials, occasions, products } from "@/lib/catalog";
import { collections, collectionUrl, findCollection, productSections, quickEdits } from "@/lib/collections";

const pageSize = 16;

function ShopContent({ initialCategory, initialSection }: { initialCategory: string; initialSection: string }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [section, setSection] = useState(initialSection);
  const [material, setMaterial] = useState("");
  const [occasion, setOccasion] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const inventory = useInventory();
  const active = findCollection(category);
  const results = useMemo(() => {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return products.filter((product) => {
      const entry = inventory.items[product.id];
      const groups = productSections(product, inventory.live ? (entry ?? { productId: product.id, quantity: 0, edits: [] }) : undefined);
      if (category && (!Object.hasOwn(groups, category) || (category === "special" && !groups.special.length))) return false;
      if (section && !groups[category]?.includes(section)) return false;
      const labels = collections.filter((group) => Object.hasOwn(groups, group.id)).flatMap((group) => [group.name, group.bn]);
      const text = [product.name, product.colour, product.material, product.occasion, ...labels, ...Object.values(groups).flat()].join(" ").toLowerCase();
      return terms.every((term) => text.includes(term)) && (!material || material === product.material) && (!occasion || occasion === product.occasion);
    }).sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
  }, [query, category, section, material, occasion, sort, inventory]);
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * pageSize, current * pageSize);
  function reset() {
    setQuery(""); setCategory(""); setSection(""); setMaterial(""); setOccasion(""); setSort("featured"); setPage(1);
  }
  return <main id="main-content">
    <section className="page-hero compact"><div className="container">
      <span className="eyebrow">The boutique <span lang="bn">· বুটিক</span></span>
      <h1 className="serif">{active?.name ?? "Shop the collections"}</h1>
      {active && <p lang="bn">{active.bn}</p>}
      {active && active.id !== "special" && <nav className="edit-links" aria-label={active.name + " subcategories"}>
        {active.sections.map((name) => <Link key={name} href={collectionUrl(active.id, name)} aria-current={section === name ? "page" : undefined}>{name}</Link>)}
      </nav>}
      <nav className="edit-links" aria-label="Quick collections">{quickEdits.map((edit) =>
        <Link href={collectionUrl("special", edit.name)} key={edit.name} aria-current={category === "special" && section === edit.name ? "page" : undefined}>{edit.name}</Link>)}</nav>
    </div></section>
    <div className="container shop-shell">
      <aside className="filters" aria-label="Catalog filters">
        <h2 className="serif">Find your style</h2>
        <label>Search <span className="search-field"><Search aria-hidden/><input type="search" maxLength={80} value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Jamdani, শাড়ি, cotton…"/></span></label>
        <label>Collection<select value={category} onChange={(e) => { setCategory(e.target.value); setSection(""); setPage(1); }}><option value="">All collections</option>{collections.map((group) => <option key={group.id} value={group.id}>{group.name} · {group.bn}</option>)}</select></label>
        {active && <label>Subcategory<select value={section} onChange={(e) => { setSection(e.target.value); setPage(1); }}><option value="">All subcategories</option>{active.sections.map((name) => <option key={name}>{name}</option>)}</select></label>}
        <label>Fabric<select value={material} onChange={(e) => { setMaterial(e.target.value); setPage(1); }}><option value="">All fabrics</option>{materials.map((name) => <option key={name}>{name}</option>)}</select></label>
        <label>Occasion<select value={occasion} onChange={(e) => { setOccasion(e.target.value); setPage(1); }}><option value="">All occasions</option>{occasions.map((name) => <option key={name}>{name}</option>)}</select></label>
        <button className="text-button" onClick={reset}>Clear filters</button>
      </aside>
      <section className="shop-results" aria-label="Product results">
        {!inventory.live && <p className="catalog-note">Sample collection · Confirm current stock with the boutique.</p>}
        <div className="shop-toolbar"><p aria-live="polite"><strong>{results.length}</strong> styles{section ? ` · ${section}` : ""}</p>
          <label>Sort <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
        </div>
        {visible.length ? <div className="product-grid shop-grid">{visible.map((product) => <ProductCard key={product.id} product={product}/>)}</div> :
          <div className="empty-state"><h2 className="serif">{active?.id === "tailoring" ? "Made for your measurements" : "No styles to show here yet"}</h2>
            <p>{active?.id === "tailoring" ? "Tell us about the piece you would like made." : "Try another filter, or ask the boutique about availability."}</p>
            <Link className="button button-light" href={active?.id === "tailoring" ? "/tailoring" : "/contact"}>{active?.id === "tailoring" ? "Explore tailoring" : "Contact the boutique"}</Link>
          </div>}
        {pages > 1 && <nav className="pagination" aria-label="Product pages"><button disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button><span>Page {current} of {pages}</span><button disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></nav>}
      </section>
    </div>
  </main>;
}

function ShopFromUrl() {
  const params = useSearchParams();
  const raw = params.get("category");
  const group = findCollection(raw);
  const requestedSection = params.get("section") ?? (raw?.toLowerCase() === "kurti" ? "Kurti" : params.get("sort") === "newest" ? "New Arrivals" : "");
  const selected = group ?? (requestedSection === "New Arrivals" ? findCollection("special") : undefined);
  const section = selected?.sections.some((name) => name === requestedSection) ? requestedSection : "";
  return <ShopContent key={`${selected?.id ?? ""}:${section}`} initialCategory={selected?.id ?? ""} initialSection={section}/>;
}

export default function ShopPage() {
  return <Suspense fallback={<main className="container loading-state">Loading the collection…</main>}><ShopFromUrl/></Suspense>;
}
