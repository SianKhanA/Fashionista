import { materials, occasions } from "./catalog";
import { findCollection } from "./collections";

export const shopSorts = [
  ["featured", "Featured"],
  ["price-low", "Price: low to high"],
  ["price-high", "Price: high to low"],
] as const;

export function readShopParams(params: Pick<URLSearchParams, "get">) {
  const raw = params.get("category");
  const oldNewArrivals = !raw && params.get("sort") === "newest";
  const group = findCollection(oldNewArrivals ? "special" : raw);
  const requestedSection = params.get("section") ?? (oldNewArrivals ? "New Arrivals" : raw?.toLowerCase() === "kurti" ? "Kurti" : "");
  const section = group?.sections.some((name) => name === requestedSection) ? requestedSection : "";
  const fabric = params.get("fabric") ?? "";
  const occasion = params.get("occasion") ?? "";
  const sort = shopSorts.find(([value]) => value === params.get("sort"))?.[0] ?? "featured";
  const page = Number(params.get("page"));
  return {
    category: group?.id ?? "",
    section,
    q: (params.get("q") ?? "").trim().slice(0, 80),
    fabric: materials.includes(fabric) ? fabric : "",
    occasion: occasions.includes(occasion) ? occasion : "",
    sort,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

type ShopParams = ReturnType<typeof readShopParams>;

export function shopUrl(filters: Partial<ShopParams> = {}) {
  const params = new URLSearchParams();
  for (const key of ["category", "section", "q", "fabric", "occasion", "sort"] as const) {
    const value = filters[key];
    if (value && (key !== "sort" || value !== "featured")) params.set(key, value);
  }
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.size ? "/shop?" + params : "/shop";
}

export function shopReturnUrl(value: string | null) {
  if (value === "/shop") return value;
  if (!value?.startsWith("/shop?") || value.length > 1200) return null;
  return shopUrl(readShopParams(new URLSearchParams(value.slice(6))));
}
