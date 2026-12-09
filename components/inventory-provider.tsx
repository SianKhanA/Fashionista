"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CatalogEntry } from "@/lib/collections";

const preview = { live: false, loading: true, demo: false, onlinePayments: false, items: {} as Record<string, CatalogEntry> };
const Inventory = createContext(preview);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(preview);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/inventory", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Inventory unavailable");
        const data = await response.json() as { live: boolean; demo?: boolean; onlinePayments?: boolean; items: CatalogEntry[] };
        setState({ live: data.live, loading: false, demo: Boolean(data.demo), onlinePayments: Boolean(data.onlinePayments), items: Object.fromEntries(data.items.map((item) => [item.productId, item])) });
      })
      .catch(() => { if (!controller.signal.aborted) setState({ ...preview, loading: false }); });
    return () => controller.abort();
  }, []);
  return <Inventory.Provider value={state}>{children}</Inventory.Provider>;
}

export const useInventory = () => useContext(Inventory);
