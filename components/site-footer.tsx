import Link from "next/link";
import { Facebook } from "lucide-react";
import { collectionUrl } from "@/lib/collections";
import { NewsletterForm } from "./newsletter-form";

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="newsletter"><div className="container newsletter-row"><div><span className="eyebrow">The FashionistA edit</span><h2 className="serif">A little beauty in your inbox</h2><p>New drops, styling notes and private offers—occasionally.</p></div><NewsletterForm/></div></div>
    <div className="container footer-grid">
      <div><Link className="brand boutique-brand footer-brand" href="/">FASHIONISTA <span lang="bn">ফ্যাশনিস্তা</span></Link><p>Contemporary deshi clothing, thoughtfully selected in Bangladesh.</p><div className="socials"><a href="https://www.facebook.com/fashionista.K" target="_blank" rel="noreferrer" aria-label="FashionistA on Facebook"><Facebook/></a></div></div>
      <nav aria-label="Shop collections"><h3>Shop</h3><Link href={collectionUrl("saree")}>Sarees</Link><Link href={collectionUrl("kameez")}>Kameez</Link><Link href={collectionUrl("three-piece")}>Three Piece</Link><Link href={collectionUrl("accessories")}>Accessories</Link></nav>
      <nav><h3>Help</h3><Link href="/track">Track order</Link><Link href="/delivery">Bangladesh & international delivery</Link><Link href="/tailoring">Custom tailoring</Link><Link href="/contact">Contact us</Link></nav>
      <nav><h3>Company</h3><Link href="/about">Our story</Link><Link href="/policies">Privacy & terms</Link><a href="https://www.facebook.com/fashionista.K" target="_blank" rel="noreferrer">Facebook</a></nav>
    </div>
    <div className="container footer-bottom">© {new Date().getFullYear()} FashionistA Bangladesh · Heritage · Designer Wear · Tailoring</div>
  </footer>;
}
