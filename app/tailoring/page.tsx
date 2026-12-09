import { boutiqueMessenger } from "@/lib/boutique";

export const metadata = { title: "Custom Tailoring" };

export default function TailoringPage() {
  return <main id="main-content">
    <section className="page-hero"><div className="container"><span className="eyebrow" lang="bn">কাস্টম টেইলারিং</span><h1 className="serif">Made to fit you</h1><p>Talk to the boutique about custom blouses, kameez, alterations and bridal outfits.</p></div></section>
    <section className="section"><div className="container narrow-page service-copy">
      <h2 className="serif">Start with your design and occasion</h2>
      <p>Include the garment you want, your event date and delivery city. The boutique can confirm fabric options, price, timing and how to share your measurements privately.</p>
      <a className="button button-primary" href={boutiqueMessenger} target="_blank" rel="noopener noreferrer">Ask about tailoring on Messenger</a>
    </div></section>
  </main>;
}
