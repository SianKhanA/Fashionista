import assert from "node:assert/strict";
import test from "node:test";
import { readShopParams, shopReturnUrl, shopUrl } from "../lib/shop-navigation";

test("legacy collection links and quick collections keep their meaning", () => {
  assert.equal(readShopParams(new URLSearchParams("category=Three+Piece")).category, "three-piece");
  assert.deepEqual(
    [readShopParams(new URLSearchParams("category=Kurti")).category, readShopParams(new URLSearchParams("category=Kurti")).section],
    ["kameez", "Kurti"],
  );
  assert.equal(readShopParams(new URLSearchParams("sort=newest")).section, "New Arrivals");
});

test("product return links retain shop state and reject external destinations", () => {
  const href = shopUrl({ category: "saree", section: "Jamdani Saree", q: "শাড়ি & cotton", page: 2, sort: "price-high" });
  assert.equal(shopReturnUrl(href), href);
  assert.equal(shopReturnUrl("//example.com/shop"), null);
  assert.equal(shopReturnUrl("https://example.com/shop"), null);
  assert.equal(shopReturnUrl("/shop?category=saree&section=Kaftan&page=-2&sort=bad"), "/shop?category=saree");
  assert.equal(shopReturnUrl("/shop?q=featured"), "/shop?q=featured");
});
