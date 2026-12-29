"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError } from "./api";
import { useAuth } from "./auth-context";
import type { Cart } from "./types";

type NewItem = { productId: string; size: string; color: string; quantity: number };

type CartContextValue = {
  cart: Cart | null;
  // true until the current visitor's cart has been loaded (or failed to)
  loading: boolean;
  error: string;
  reload: () => void;
  // These throw an ApiError when the server refuses the change.
  addItem: (item: NewItem) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

type State = { key: string; cart: Cart | null; error: string };

// The cart lives on the server, for guests (by cookie) and for logged-in users. The
// server moves a guest's cart into the account on the first request after login.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State>({ key: "", cart: null, error: "" });
  // Whose cart it is. A different visitor never sees the previous one's items.
  const owner = user?._id ?? "guest";
  const key = `${owner}#${version}`;

  // Requests run one after another, so an older answer can't replace a newer one.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const currentKey = useRef(key);
  const send = useCallback((path: string, options?: Parameters<typeof api>[1]) => {
    const request = queue.current.then(() => api<{ cart: Cart }>(path, options));
    queue.current = request.catch(() => {});
    return request.then(({ data }) => data.cart);
  }, []);

  useEffect(() => {
    currentKey.current = key;
    if (authLoading) return;
    let active = true;
    send("/cart")
      .then((cart) => active && setState({ key, cart, error: "" }))
      .catch((err) => {
        const error = err instanceof ApiError ? err.message : "Could not load your cart";
        if (active) setState({ key, cart: null, error });
      });
    return () => {
      active = false;
    };
  }, [key, authLoading, send]);

  const actions = useMemo(() => {
    const change = async (path: string, options: Parameters<typeof api>[1]) => {
      const startedFor = currentKey.current;
      const cart = await send(path, options);
      if (startedFor === currentKey.current) setState({ key: startedFor, cart, error: "" });
    };
    return {
      reload: () => setVersion((v) => v + 1),
      addItem: (item: NewItem) => change("/cart/items", { method: "POST", json: item }),
      setQuantity: (itemId: string, quantity: number) =>
        change(`/cart/items/${itemId}`, { method: "PATCH", json: { quantity } }),
      removeItem: (itemId: string) => change(`/cart/items/${itemId}`, { method: "DELETE" }),
      clear: () => change("/cart", { method: "DELETE" }),
    };
  }, [send]);

  const value = useMemo(() => {
    const sameOwner = state.key.startsWith(`${owner}#`);
    return {
      cart: !authLoading && sameOwner ? state.cart : null,
      loading: authLoading || state.key !== key,
      error: sameOwner ? state.error : "",
      ...actions,
    };
  }, [state, owner, key, authLoading, actions]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
