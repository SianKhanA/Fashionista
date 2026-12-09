import type { Product } from "./catalog";

export const collections = [
  { id: "saree", name: "Saree Collection", bn: "শাড়ি", sections: ["Jamdani Saree", "Muslin Saree", "Cotton Saree", "Silk Saree", "Handloom Saree", "Bridal Saree", "Exclusive Designer Saree"] },
  { id: "three-piece", name: "Three Piece Collection", bn: "থ্রি-পিস", sections: ["Cotton Three Piece", "Embroidered Three Piece", "Festive Three Piece", "Party Three Piece"] },
  { id: "designer", name: "Designer Dresses", bn: "ডিজাইনার পোশাক", sections: ["Casual Dress", "Party Wear", "Festive Wear", "Long Dress", "Kaftan", "Exclusive Designer Dress"] },
  { id: "bridal", name: "Bridal & Wedding", bn: "বিয়ে ও বিশেষ আয়োজন", sections: ["Bridal Saree", "Wedding Collection", "Bridal Blouse", "Saree Package", "Wedding Guest Outfit", "Custom Bridal Outfit"] },
  { id: "kameez", name: "Kameez & Kurtis", bn: "কামিজ ও কুর্তি", sections: ["Kameez", "Kurti", "Everyday Wear", "Embroidered Kameez"] },
  { id: "separates", name: "Blouses & Separates", bn: "ব্লাউজ ও আলাদা পোশাক", sections: ["Ready-made Blouse", "Custom Blouse", "Bottoms", "Dupatta"] },
  { id: "accessories", name: "Accessories", bn: "অনুষঙ্গ", sections: ["Hijab & Orna", "Scarves", "Handmade Jewellery", "Jute Bags", "Fashion Accessories"] },
  { id: "craft", name: "Deshi Craft & Lifestyle", bn: "দেশি পণ্য", sections: ["Khadi Products", "Gamcha Collection", "Jute Products", "Handmade Gifts", "Traditional Craft"] },
  { id: "tailoring", name: "Custom Tailoring", bn: "কাস্টম টেইলারিং", sections: ["Custom Blouse", "Custom Kameez", "Alterations", "Custom Bridal Outfit"] },
  { id: "special", name: "Special Collections", bn: "বিশেষ কালেকশন", sections: ["Eid Collection 2027", "New Arrivals", "Limited Edition", "Ready to Deliver", "Best Sellers", "Sale & Clearance"] },
] as const;

export const quickEdits = [
  { name: "Eid Collection 2027", bn: "ঈদ কালেকশন ২০২৭" },
  { name: "New Arrivals", bn: "নতুন এসেছে" },
  { name: "Ready to Deliver", bn: "ডেলিভারির জন্য প্রস্তুত" },
  { name: "Best Sellers", bn: "সর্বাধিক বিক্রীত" },
  { name: "Sale & Clearance", bn: "সেল ও ছাড়" },
] as const;

export const collectionUrl = (collection: string, section?: string) =>
  "/shop?" + new URLSearchParams({ category: collection, ...(section ? { section } : {}) });

const oldLinks: Record<string, string> = {
  saree: "saree", "three piece": "three-piece", kameez: "kameez", kurti: "kameez", accessories: "accessories",
};

export function findCollection(value: string | null) {
  const key = value?.toLowerCase() ?? "";
  const id = Object.hasOwn(oldLinks, key) ? oldLinks[key] : key;
  return collections.find((group) => group.id === id);
}

type Placements = Record<string, string[]>;
const placements: Record<string, Placements> = {
  "nokshi-jamdani": { saree: ["Jamdani Saree", "Handloom Saree", "Cotton Saree"] },
  "shonali-katan": { saree: ["Silk Saree"], bridal: ["Wedding Guest Outfit"] },
  "dhakai-muslin": { saree: ["Muslin Saree"] },
  "meghdoot-kameez": { kameez: ["Kameez", "Embroidered Kameez"], designer: ["Festive Wear"] },
  "nilanjona-kameez": { kameez: ["Kameez", "Embroidered Kameez"], designer: ["Festive Wear"] },
  "bokul-kameez": { kameez: ["Kameez", "Everyday Wear"] },
  "gulbahar-three-piece": { "three-piece": ["Embroidered Three Piece", "Festive Three Piece"], designer: ["Festive Wear"] },
  "chandni-three-piece": { "three-piece": ["Party Three Piece"], designer: ["Party Wear"] },
  "shiuli-three-piece": { "three-piece": ["Cotton Three Piece"] },
  "alpona-kurti": { kameez: ["Kurti", "Everyday Wear"] },
  "nodi-kurti": { kameez: ["Kurti", "Everyday Wear"] },
  "kantha-tote": { accessories: ["Fashion Accessories"] },
  "nakshi-jhumka": { accessories: ["Fashion Accessories"] },
  "reshmi-dupatta": { accessories: ["Hijab & Orna"], separates: ["Dupatta"] },
  "jamdani-scarf": { accessories: ["Scarves"] },
  "purnima-anarkali": { kameez: ["Kameez"], designer: ["Festive Wear", "Long Dress"], bridal: ["Wedding Collection", "Wedding Guest Outfit"] },
};

export type CatalogEntry = { productId: string; quantity: number; edits: string[]; stock?: Record<string, number> };

export function productSections(product: Product, entry?: CatalogEntry) {
  const groups = placements[product.id.replace(/-\d+$/, "")] ?? {};
  const previewEdits = product.badge === "New" ? ["New Arrivals"] : product.badge === "Limited" ? ["Limited Edition"] : [];
  const edits = (entry?.edits ?? previewEdits).filter((edit) => edit !== "Ready to Deliver" && edit !== "Sale & Clearance");
  if (entry && entry.quantity > 0) edits.push("Ready to Deliver");
  if (product.compareAt && product.compareAt > product.price) edits.push("Sale & Clearance");
  return { ...groups, special: edits } as Placements;
}
