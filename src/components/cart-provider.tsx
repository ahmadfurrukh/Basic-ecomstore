"use client";

import {
  getCart,
  getPublicProduct,
  setCartItem,
  updateCart,
  type CartOut,
  type PublicImage,
  type UpdateCartRequest,
} from "@commerce/sdk";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import { cartToken, ensureCart, forgetCart, problem, type ApiProblem } from "@/lib/browser";

type Result = { cart: CartOut | null; problem: ApiProblem | null };

type CartState = {
  cart: CartOut | null;
  /** False until the saved cart (if any) has loaded, so pages don't flash "empty". */
  ready: boolean;
  count: number;
  images: Record<string, PublicImage | null>;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  add: (variantId: string, quantity: number) => Promise<Result>;
  setQuantity: (variantId: string, quantity: number) => Promise<Result>;
  /** Discount code, city, phone and payment method: the API re-quotes delivery, COD fee and discounts. */
  update: (details: UpdateCartRequest) => Promise<Result>;
  refresh: () => Promise<void>;
  /** After checkout: the cart is spent, so start a new one next time. */
  reset: () => void;
  toast: string;
  notify: (message: string) => void;
};

const CartContext = createContext<CartState | null>(null);

export function useCart(): CartState {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}

const IMAGES_KEY = "cart-images";

function readImages(): Record<string, PublicImage | null> {
  try {
    return JSON.parse(window.sessionStorage.getItem(IMAGES_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function isMissingCart(p: ApiProblem): boolean {
  return p.code === "not_found";
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartOut | null>(null);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [images, setImages] = useState<Record<string, PublicImage | null>>({});
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetching = useRef(new Set<string>());

  const refresh = useCallback(async () => {
    const token = cartToken();
    if (!token) {
      setCart(null);
      setReady(true);
      return;
    }
    const { data, error } = await getCart({ headers: { "X-Cart-Token": token } });
    if (data) setCart(data);
    else if (isMissingCart(problem(error))) {
      // Checked out in another tab, or expired: start fresh next time something is added.
      forgetCart();
      setCart(null);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    setImages(readImages());
    // Loading the saved cart when the page opens is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  // Cart lines carry the product's slug but no picture, so look each product up once and remember it.
  useEffect(() => {
    if (!cart) return;
    const missing = cart.lines.filter((line) => !(line.variant_id in images) && !fetching.current.has(line.variant_id));
    if (missing.length === 0) return;
    const slugs = [...new Set(missing.map((line) => line.product_slug))];
    missing.forEach((line) => fetching.current.add(line.variant_id));
    void Promise.all(slugs.map((slug) => getPublicProduct({ path: { slug } }))).then((results) => {
      const found: Record<string, PublicImage | null> = {};
      for (const { data } of results) {
        if (!data) continue;
        for (const variant of data.variants) {
          const own = data.images.find((image) => image.id === variant.image_media_id);
          found[variant.id] = own ?? data.images[0] ?? null;
        }
      }
      for (const line of missing) if (!(line.variant_id in found)) found[line.variant_id] = null;
      setImages((current) => {
        const next = { ...current, ...found };
        try {
          window.sessionStorage.setItem(IMAGES_KEY, JSON.stringify(next));
        } catch {
          // Private mode: pictures are just fetched again next time.
        }
        return next;
      });
    });
  }, [cart, images]);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const setQuantity = useCallback(async (variantId: string, quantity: number, retried = false): Promise<Result> => {
    let token: string;
    try {
      token = await ensureCart();
    } catch {
      return { cart: null, problem: problem(undefined) };
    }
    const { data, error } = await setCartItem({
      headers: { "X-Cart-Token": token },
      body: { variant_id: variantId, quantity: Math.max(0, quantity) },
    });
    if (data) {
      setCart(data);
      return { cart: data, problem: null };
    }
    const p = problem(error);
    if (isMissingCart(p) && !retried) {
      forgetCart();
      return setQuantity(variantId, quantity, true);
    }
    return { cart: null, problem: p };
  }, []);

  const add = useCallback(
    async (variantId: string, quantity: number) => {
      const current = cart?.lines.find((line) => line.variant_id === variantId)?.quantity ?? 0;
      return setQuantity(variantId, current + quantity);
    },
    [cart, setQuantity],
  );

  const update = useCallback(async (details: UpdateCartRequest): Promise<Result> => {
    const token = cartToken();
    if (!token) return { cart: null, problem: null };
    const { data, error } = await updateCart({ headers: { "X-Cart-Token": token }, body: details });
    if (data) {
      setCart(data);
      return { cart: data, problem: null };
    }
    return { cart: null, problem: problem(error) };
  }, []);

  const reset = useCallback(() => {
    forgetCart();
    setCart(null);
  }, []);

  const value = useMemo<CartState>(
    () => ({
      cart,
      ready,
      count: cart?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0,
      images,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      add,
      setQuantity: (variantId, quantity) => setQuantity(variantId, quantity),
      update,
      refresh,
      reset,
      toast,
      notify,
    }),
    [cart, ready, images, drawerOpen, add, setQuantity, update, refresh, reset, toast, notify],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}
