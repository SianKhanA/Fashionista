import Link from "next/link";
import { ArrowDown, ArrowRight, PackageCheck, Scissors, Truck } from "lucide-react";
import { collections, collectionUrl, quickEdits } from "@/lib/collections";

type Collection = (typeof collections)[number];

const collectionImages: Partial<Record<Collection["id"], string>> = {
  saree: "/products/saree-4.jpg",
  "three-piece": "/products/muslin-kameez.jpg",
  designer: "/products/party-kameez.jpg",
  bridal: "/products/saree-7.jpg",
};

const featuredCollections = collections.flatMap((collection) => {
  const image = collectionImages[collection.id];
  return image ? [{ collection, image }] : [];
});

function subcollections(group: Collection) {
  return group.sections.slice(0, 3).map((name) => (
    <Link key={name} href={group.id === "tailoring" ? "/tailoring" : collectionUrl(group.id, name)}>
      {name}
    </Link>
  ));
}

export default function Home() {
  return <main id="main-content">
    <section className="campaign">
      <img className="campaign-image" src="/images/hero-jamdani.webp" width={1800} height={852}
        alt="Burgundy Jamdani saree with woven gold motifs" fetchPriority="high"/>
      <div className="container campaign-content">
        <div className="campaign-copy">
          <span className="eyebrow">Heritage · Designer Wear · Tailoring</span>
          <h1 className="serif">Celebrate your heritage. <em>Define your style.</em></h1>
          <p>Bangladeshi handloom, occasionwear and custom tailoring for wherever you call home.</p>
          <div className="campaign-actions">
            <Link className="button button-primary" href="#collections">Explore collections <ArrowDown aria-hidden="true"/></Link>
            <Link className="text-link" href="/tailoring">Custom tailoring <ArrowRight aria-hidden="true"/></Link>
          </div>
        </div>
      </div>
    </section>
    <nav className="container quick-edit-strip" aria-label="Quick collections">
      {quickEdits.map((edit) => <Link key={edit.name} href={collectionUrl("special", edit.name)}>
        {edit.name}<span lang="bn">{edit.bn}</span>
      </Link>)}
    </nav>
    <section className="section collection-section" id="collections">
      <div className="container">
        <div className="section-head">
          <div><span className="eyebrow" lang="bn">কালেকশন</span><h2 className="serif">Find your collection</h2></div>
          <Link className="text-link" href="/shop">Shop all styles <ArrowRight aria-hidden="true"/></Link>
        </div>
        <div className="collection-feature-grid">
          {featuredCollections.map(({ collection: group, image }) => <article className="collection-feature" key={group.id}>
            <Link className="collection-feature-link" href={collectionUrl(group.id)}>
              <img src={image} alt="" loading="lazy" decoding="async"/>
              <div className="collection-feature-caption">
                <div><h3 className="serif">{group.name}</h3><p lang="bn">{group.bn}</p></div>
                <ArrowRight aria-hidden="true" size={18}/>
              </div>
            </Link>
            <div className="collection-subcategories">{subcollections(group)}</div>
          </article>)}
        </div>
        <div className="collection-directory">
          {collections.filter((group) => !collectionImages[group.id]).map((group) => <article key={group.id}>
            <Link className="collection-directory-link" href={group.id === "tailoring" ? "/tailoring" : collectionUrl(group.id)}>
              <div><h3 className="serif">{group.name}</h3><p lang="bn">{group.bn}</p></div>
              <ArrowRight aria-hidden="true" size={18}/>
            </Link>
            <div className="collection-subcategories">{subcollections(group)}</div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="soft-section section boutique-service-section"><div className="container boutique-services">
      <article><Scissors aria-hidden/><h2 className="serif">Tailoring by request</h2><p>Plan a custom blouse, kameez or bridal outfit with the boutique.</p><Link className="text-link" href="/tailoring">Tailoring services</Link></article>
      <article><Truck aria-hidden/><h2 className="serif">Send a piece of home</h2><p>Order for someone in Bangladesh or ask for a delivery quote for an overseas address.</p><Link className="text-link" href="/delivery">Delivery options</Link></article>
      <article><PackageCheck aria-hidden/><h2 className="serif">Already ordered?</h2><p>Check the status using your order number and the phone number used at checkout.</p><Link className="text-link" href="/track">Track your order</Link></article>
    </div></section>
  </main>;
}
