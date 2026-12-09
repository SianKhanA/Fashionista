import Link from "next/link";
import { PackageCheck, Scissors, Truck } from "lucide-react";
import { collections, collectionUrl, quickEdits } from "@/lib/collections";

const images: Record<string, string> = {
  saree: "/products/saree-4.jpg", "three-piece": "/products/muslin-kameez.jpg",
  designer: "/products/party-kameez.jpg", bridal: "/products/saree-7.jpg",
};

export default function Home() {
  return <main id="main-content">
    <section className="hero"><div className="container"><div className="hero-copy">
      <span className="eyebrow">Heritage · Designer Wear · Tailoring</span>
      <h1 className="serif">Celebrate your heritage.<br/><em>Define your style.</em></h1>
      <p>Bangladeshi handloom, occasionwear and custom tailoring for wherever you call home.</p>
      <div className="hero-actions"><Link className="button button-primary" href="#collections">Explore collections</Link><Link className="button button-light" href="/tailoring">Custom tailoring</Link></div>
    </div></div></section>
    <nav className="container edit-links home-edits" aria-label="Quick collections">{quickEdits.map((edit) =>
      <Link key={edit.name} href={collectionUrl("special", edit.name)}>{edit.name}<span lang="bn">{edit.bn}</span></Link>)}</nav>
    <section className="section collection-section" id="collections">
      <div className="container">
        <div className="section-head"><div><span className="eyebrow" lang="bn">কালেকশন</span><h2 className="serif">Find your collection</h2></div><Link className="text-link" href="/shop">Shop all styles</Link></div>
        <div className="boutique-grid">{collections.map((group) => {
          const href = group.id === "tailoring" ? "/tailoring" : collectionUrl(group.id);
          return <article className={images[group.id] ? "collection-card collection-image" : "collection-card"} key={group.id}>
            {images[group.id] && <Link href={href} tabIndex={-1} aria-hidden="true"><img src={images[group.id]} alt="" loading="lazy" decoding="async"/></Link>}
            <div><h3 className="serif"><Link href={href}>{group.name}</Link></h3><p lang="bn">{group.bn}</p>
              <div className="collection-sub">{group.sections.slice(0, 3).map((name) =>
                <Link key={name} href={group.id === "tailoring" ? "/tailoring" : collectionUrl(group.id, name)}>{name}</Link>)}</div>
            </div>
          </article>;
        })}</div>
      </div>
    </section>
    <section className="soft-section section"><div className="container boutique-services">
      <article><Scissors aria-hidden/><h2 className="serif">Tailoring by request</h2><p>Plan a custom blouse, kameez or bridal outfit with the boutique.</p><Link className="text-link" href="/tailoring">Tailoring services</Link></article>
      <article><Truck aria-hidden/><h2 className="serif">Send a piece of home</h2><p>Order for someone in Bangladesh or ask for a delivery quote for an overseas address.</p><Link className="text-link" href="/delivery">Delivery options</Link></article>
      <article><PackageCheck aria-hidden/><h2 className="serif">Already ordered?</h2><p>Check the status using your order number and the phone number used at checkout.</p><Link className="text-link" href="/track">Track your order</Link></article>
    </div></section>
  </main>;
}
