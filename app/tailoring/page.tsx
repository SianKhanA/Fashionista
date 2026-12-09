import { boutiqueMessenger } from "@/lib/boutique";
import { CollectionSidebar } from "@/components/collection-sidebar";
import Link from "next/link";

export const metadata = { title: "Custom Tailoring" };

export default function TailoringPage() {
  return <main id="main-content">
    <div className="container catalog-layout">
      <CollectionSidebar category="tailoring" section="" service/>
      <section className="catalog-results tailoring-content" aria-labelledby="tailoring-title">
        <nav className="store-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/shop">Shop</Link><span aria-hidden="true">/</span><span aria-current="page">Custom Tailoring</span></nav>
        <div className="catalog-heading"><span lang="bn">কাস্টম টেইলারিং</span><h1 id="tailoring-title" className="serif">Made to fit you</h1></div>
        <p>Talk to the boutique about custom blouses, kameez, alterations and bridal outfits.</p>
        <div className="form-card" id="tailoring-enquiry">
          <h2 className="serif">Start with your design and occasion</h2>
          <p>Include the garment you want, your event date and delivery city. The boutique can confirm fabric options, price, timing and how to share your measurements privately.</p>
          <a className="button button-primary" href={boutiqueMessenger} target="_blank" rel="noopener noreferrer">Ask about tailoring on Messenger</a>
        </div>
      </section>
    </div>
  </main>;
}
