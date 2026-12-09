import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./storefront.css";
import { StoreProvider } from "@/components/store-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { InventoryProvider } from "@/components/inventory-provider";
import { siteUrl } from "@/lib/site-url";

const title = "FashionistA | Bangladeshi Heritage, Designer Wear & Tailoring";
const description = "Explore Bangladeshi sarees, designer wear, bridal collections and custom tailoring. Bangladesh delivery and international shipping enquiries.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | FashionistA" },
  description,
  metadataBase: new URL(siteUrl()),
  openGraph: { type:"website", siteName:"FashionistA", locale:"en_BD", title, description, images:[{ url:"/og.png", width:1200, height:630, alt:"FashionistA Bangladesh" }] },
  twitter: { card:"summary_large_image", title, description, images:["/og.png"] },
  robots: { index:true, follow:true },
};
export const viewport: Viewport = { themeColor: "#702d43", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><a className="skip-link" href="#store-content">Skip to content</a><InventoryProvider><StoreProvider><SiteHeader/><div id="store-content" tabIndex={-1}>{children}</div><SiteFooter/></StoreProvider></InventoryProvider></body></html>;
}
