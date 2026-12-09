"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { readShopParams, shopReturnUrl, shopUrl } from "@/lib/shop-navigation";
import { findCollection } from "@/lib/collections";

export function ProductBreadcrumbLinks({ category }: { category: string }) {
  const params = useSearchParams();
  const from = shopReturnUrl(params.get("shop"));
  const group = from ? findCollection(readShopParams(new URLSearchParams(from.split("?")[1])).category) : findCollection(category);
  return <ProductBreadcrumb category={group?.id ?? ""} returnTo={from ?? undefined}/>;
}

export function ProductBreadcrumb({ category, returnTo }: { category: string; returnTo?: string }) {
  const group = findCollection(category);
  return <nav className="container store-breadcrumb product-breadcrumb" aria-label="Breadcrumb">
    <Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/shop">Shop</Link>
    {group && <><span aria-hidden="true">/</span><Link href={shopUrl({ category: group.id })}>{group.name}</Link></>}
    {returnTo && <Link className="product-return" href={returnTo + "#shop-results"}>Back to results</Link>}
  </nav>;
}
