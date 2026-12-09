"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type FormEvent } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { CollectionSidebar } from "@/components/collection-sidebar";
import { ProductCard } from "@/components/product-card";
import { useInventory } from "@/components/inventory-provider";
import { materials, occasions, products } from "@/lib/catalog";
import { collections, findCollection, productSections, quickEdits } from "@/lib/collections";
import { readShopParams, shopSorts, shopUrl } from "@/lib/shop-navigation";

const pageSize = 16;

type CatalogQuery = Pick<ReturnType<typeof readShopParams>, "category" | "section" | "q" | "fabric" | "occasion" | "sort">;

function matchCatalog({ category, section, q, fabric, occasion, sort }: CatalogQuery, inventory: ReturnType<typeof useInventory>) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const entry = inventory.items[product.id];
    const groups = productSections(product, inventory.live ? (entry ?? { productId: product.id, quantity: 0, edits: [] }) : undefined);
    if (category && !groups[category]?.length) return false;
    if (section && !groups[category]?.includes(section)) return false;
    if (fabric && fabric !== product.material) return false;
    if (occasion && occasion !== product.occasion) return false;
    const labels = collections.filter((group) => groups[group.id]?.length).flatMap((group) => [group.name, group.bn]);
    const text = [product.name, product.colour, product.material, product.occasion, ...labels, ...Object.values(groups).flat()].join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : Number(Boolean(b.badge)) - Number(Boolean(a.badge)));
}

function ShopContent() {
  const router = useRouter();
  const params = useSearchParams();
  const filters = readShopParams(params);
  const { category, section, q, fabric, occasion, sort, page } = filters;
  const inventory = useInventory();
  const active = findCollection(category);
  const results = matchCatalog(filters, inventory);

  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * pageSize, current * pageSize);
  const searchFilters = { category, section, q, fabric, occasion, sort };
  const hasFilters = Boolean(q || fabric || occasion);
  const clearFilters = shopUrl({ category, section, sort });
  const returnTo = shopUrl(filters);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim().slice(0, 80);
    router.push(shopUrl({ ...searchFilters, q: query }), { scroll: false });
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    router.push(shopUrl({ ...searchFilters, fabric: String(data.get("fabric") ?? ""), occasion: String(data.get("occasion") ?? "") }), { scroll: false });
    event.currentTarget.closest("details")?.removeAttribute("open");
    document.getElementById("shop-filter-toggle")?.focus();
  }

  return <main id="main-content" className="catalog-page">
    <div className="container catalog-layout">
      <CollectionSidebar category={category} section={section}/>
      <section className="catalog-results" aria-labelledby="catalog-title">
        <nav className="store-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          {category ? <Link href="/shop">Shop</Link> : <span aria-current="page">Shop</span>}
          {active && <><span aria-hidden="true">/</span>{section ? <Link href={shopUrl({ category })}>{active.name}</Link> : <span aria-current="page">{active.name}</span>}</>}
          {section && <><span aria-hidden="true">/</span><span aria-current="page">{section}</span></>}
        </nav>
        <div className="catalog-heading">
          <h1 id="catalog-title" className="serif">{section || active?.name || "Shop the collections"}</h1>
          {active && !section && <p lang="bn">{active.bn}</p>}
        </div>
        <nav className="catalog-quick-links" aria-label="Quick collections">
          {quickEdits.map((edit) => <Link href={shopUrl({ category: "special", section: edit.name })} key={edit.name}
            aria-current={category === "special" && section === edit.name ? "page" : undefined}>{edit.name}</Link>)}
        </nav>
        <div className="catalog-tools">
          <form className="catalog-search" role="search" onSubmit={search}>
            <label className="sr-only" htmlFor="catalog-query">Search this collection</label>
            <input id="catalog-query" name="q" type="search" maxLength={80} defaultValue={q} key={q} placeholder={category ? "Search this collection" : "Search all collections"}/>
            <button type="submit" aria-label="Search"><Search size={19} aria-hidden="true"/></button>
          </form>
          <details className="catalog-filters">
            <summary id="shop-filter-toggle"><SlidersHorizontal size={17} aria-hidden="true"/> Filters{fabric || occasion ? ` (${Number(Boolean(fabric)) + Number(Boolean(occasion))})` : ""}</summary>
            <form key={`${category}:${section}:${fabric}:${occasion}`} onSubmit={applyFilters}>
              <label htmlFor="catalog-fabric">Fabric</label>
              <select name="fabric" id="catalog-fabric" defaultValue={fabric}><option value="">All fabrics</option>{materials.map((name) => <option key={name}>{name}</option>)}</select>
              <label htmlFor="catalog-occasion">Occasion</label>
              <select name="occasion" id="catalog-occasion" defaultValue={occasion}><option value="">All occasions</option>{occasions.map((name) => <option key={name}>{name}</option>)}</select>
              <button className="button button-primary" type="submit">Apply filters</button>
            </form>
          </details>
          <div className="catalog-sort">
            <label htmlFor="catalog-sort">Sort by</label>
            <select id="catalog-sort" value={sort} onChange={(event) => {
              const next = shopSorts.find(([value]) => value === event.target.value)?.[0];
              router.push(shopUrl({ ...searchFilters, sort: next }), { scroll: false });
            }}>{shopSorts.map(([value, name]) => <option value={value} key={value}>{name}</option>)}</select>
            <ChevronDown size={15} aria-hidden="true"/>
          </div>
        </div>
        {hasFilters && <div className="catalog-selected-filters" aria-label="Active filters">
          {[q && `“${q}”`, fabric, occasion].filter(Boolean).map((value, i) => <span key={i}>{value}</span>)}
          <Link href={clearFilters} scroll={false}>Clear filters</Link>
        </div>}
        <div className="catalog-result-line" id="shop-results" tabIndex={-1}>
          <p role="status">{results.length === 1 ? "1 style" : `${results.length} styles`}{pages > 1 ? ` · Page ${current} of ${pages}` : ""}</p>
          {!inventory.live && <p>Sample catalog · Confirm availability</p>}
        </div>
        {visible.length > 0 ? <div className="product-grid shop-grid">{visible.map((product) => <ProductCard key={product.id} product={product} returnTo={returnTo}/>)}</div> :
          <div className="empty-state catalog-empty">
            <h2 className="serif">{hasFilters ? "No styles match your filters" : active?.id === "tailoring" ? "Made for your measurements" : "No styles in this collection yet"}</h2>
            <p>{hasFilters ? "Try a different search or remove your filters." : active?.id === "tailoring" ? "Tell us about the piece you would like made." : "Browse another collection or ask the boutique about availability."}</p>
            <div className="catalog-empty-actions">
              {hasFilters ? <Link className="button button-primary" href={clearFilters} scroll={false}>Clear filters</Link>
                : section ? <Link className="button button-primary" href={shopUrl({ category })}>View {active?.name}</Link>
                : category ? <Link className="button button-primary" href="/shop">Browse all styles</Link> : null}
              <Link className="button button-light" href={active?.id === "tailoring" ? "/tailoring" : "/contact"}>{active?.id === "tailoring" ? "Explore tailoring" : "Contact the boutique"}</Link>
            </div>
          </div>}
        {pages > 1 && <nav className="pagination catalog-pagination" aria-label="Product pages">
          {current > 1 && <Link href={shopUrl({ ...filters, page: current - 1 }) + "#shop-results"}>Previous</Link>}
          <span>Page {current} of {pages}</span>
          {current < pages && <Link href={shopUrl({ ...filters, page: current + 1 }) + "#shop-results"}>Next</Link>}
        </nav>}
      </section>
    </div>
  </main>;
}

export default function ShopPage() {
  return <Suspense fallback={<main className="container loading-state">Loading the collection…</main>}><ShopContent/></Suspense>;
}
