"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "reptile-cart";

export interface CartItem {
  type: "REPTILE" | "EQUIPMENT";
  productId: string;
  quantity: number;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  return (
    "type" in value &&
    (value.type === "REPTILE" || value.type === "EQUIPMENT") &&
    "productId" in value &&
    typeof value.productId === "string" &&
    "quantity" in value &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    "slug" in value &&
    typeof value.slug === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "imageUrl" in value &&
    typeof value.imageUrl === "string" &&
    "price" in value &&
    typeof value.price === "number" &&
    Number.isInteger(value.price) &&
    value.price >= 0
  );
}

export function useCartStore() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function syncCart() {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        const parsed: unknown = saved ? JSON.parse(saved) : [];
        if (!Array.isArray(parsed)) {
          window.localStorage.removeItem(STORAGE_KEY);
          setItems([]);
          return;
        }
        const validItems = parsed.filter(isCartItem);
        if (validItems.length !== parsed.length) {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(validItems));
        }
        setItems(validItems);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
        setItems([]);
      }
    }

    try {
      syncCart();
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }

    window.addEventListener("reptile-cart-change", syncCart);
    window.addEventListener("storage", syncCart);
    return () => {
      window.removeEventListener("reptile-cart-change", syncCart);
      window.removeEventListener("storage", syncCart);
    };
  }, []);

  function add(item: CartItem) {
    const existing = items.find(
      (saved) => saved.type === item.type && saved.productId === item.productId
    );
    const next = existing
      ? items.map((saved) =>
          saved.type === item.type && saved.productId === item.productId
            ? {
                ...saved,
                quantity: item.type === "EQUIPMENT"
                  ? Math.min(saved.quantity + item.quantity, 20)
                  : 1
              }
            : saved
        )
      : [...items, { ...item, quantity: item.type === "REPTILE" ? 1 : item.quantity }];
    persist(next);
  }

  function remove(type: CartItem["type"], productId: string) {
    persist(items.filter((item) => item.type !== type || item.productId !== productId));
  }

  function removeMany(removedItems: Pick<CartItem, "type" | "productId">[]) {
    const removedKeys = new Set(
      removedItems.map((item) => `${item.type}:${item.productId}`)
    );
    persist(
      items.filter((item) => !removedKeys.has(`${item.type}:${item.productId}`))
    );
  }

  function clear() {
    persist([]);
  }

  function persist(nextItems: CartItem[]) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    setItems(nextItems);
    window.dispatchEvent(new Event("reptile-cart-change"));
  }

  return { items, ready, add, remove, removeMany, clear };
}
