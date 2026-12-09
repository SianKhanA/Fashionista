import Link from "next/link";
import { boutiqueMessenger } from "@/lib/boutique";

export const metadata = { title: "Bangladesh & Worldwide Delivery" };

export default function DeliveryPage() {
  return <main id="main-content">
    <section className="page-hero"><div className="container"><span className="eyebrow" lang="bn">দেশে ও বিদেশে ডেলিভারি</span><h1 className="serif">Delivery in Bangladesh and abroad</h1><p>Choose where your order should arrive, wherever you are shopping from.</p></div></section>
    <section className="section"><div className="container boutique-services delivery-grid">
      <article><h2 className="serif">Deliver to Bangladesh</h2><p>Shopping from overseas for someone back home? Use the recipient’s Bangladesh address and local mobile number at checkout.</p><Link className="button button-primary" href="/shop">Shop the collections</Link></article>
      <article><h2 className="serif">Deliver outside Bangladesh</h2><p>Send the boutique your destination country, postal code and preferred styles. We’ll confirm delivery availability, cost and estimated timing before you pay.</p><a className="button button-light" href={boutiqueMessenger} target="_blank" rel="noopener noreferrer">Request an international quote</a></article>
    </div></section>
  </main>;
}
