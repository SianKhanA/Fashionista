import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { formatBDT, getProduct, products } from "@/lib/catalog";
import { ProductBreadcrumb, ProductBreadcrumbLinks } from "@/components/product-breadcrumb";

export function generateStaticParams() { return products.map((product) => ({ slug: product.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const { name: title, description, images } = product;
  return { title, description, openGraph: { title, description, images: [images[0]] }, twitter: { card: "summary_large_image", title, description, images: [images[0]] } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const related = products.filter((item) => item.category === product.category && item.id.replace(/-\d+$/, "") !== product.id.replace(/-\d+$/, "")).slice(0, 4);
  return <main>
    <Suspense fallback={<ProductBreadcrumb category={product.category}/>}><ProductBreadcrumbLinks category={product.category}/></Suspense>
    <div className="container product-detail">
      <ProductGallery key={product.id} product={product}/>
      <div className="product-copy">
        <p className="product-category">{product.category} · {product.colour}</p>
        <h1 className="serif">{product.name}</h1>
        <p className="detail-price">{formatBDT(product.price)} {product.compareAt && <del>{formatBDT(product.compareAt)}</del>}</p>
        <p className="detail-description">{product.description}</p>
        <ProductPurchase key={product.id} product={product}/>
        <div className="detail-panels">
          <details open><summary>Product details</summary><ul>{product.details.map((item) => <li key={item}>{item}</li>)}</ul></details>
          <details><summary>Size and fit</summary><p>Available sizes: {product.sizes.join(", ")}. <Link className="text-link" href="/tailoring">Ask about fit and tailoring</Link></p></details>
          <details><summary>Delivery and exchange</summary><p><Link className="text-link" href="/delivery">Bangladesh delivery and international quotes</Link></p><p><Link className="text-link" href="/policies#exchange">Exchange policy</Link></p></details>
        </div>
      </div>
    </div>
    {related.length > 0 && <section className="section soft-section"><div className="container">
      <div className="section-head"><h2 className="serif">More from this collection</h2></div>
      <div className="product-grid">{related.map((item) => <ProductCard product={item} key={item.id}/>)}</div>
    </div></section>}
  </main>;
}
