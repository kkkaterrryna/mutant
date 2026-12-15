import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { byId, shadeOf, stockOf, type Product } from "./data/catalog";

/* ---------- persistence (guarded: storage can be unavailable) ---------- */
const KEY = "mutant:v1";
const load = <T,>(k: string, fallback: T): T => {
  try { const v = localStorage.getItem(`${KEY}:${k}`); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
};
const save = (k: string, v: unknown) => { try { localStorage.setItem(`${KEY}:${k}`, JSON.stringify(v)); } catch { /* ignore */ } };

/* ---------- types ---------- */
export interface Line { key: string; id: string; shade: string; qty: number }
export interface Address { id: string; label: string; first: string; last: string; line1: string; line2?: string; city: string; region?: string; zip: string; country: string; phone?: string }
export interface Order {
  id: string; date: string; email: string; lines: (Line & { name: string; type: string; shadeName: string; price: number; image: string })[];
  subtotal: number; discount: number; shipping: number; total: number; delivery: string; address: Address; payment: string; status: string;
}
export interface User { first: string; last: string; email: string }

interface State { bag: Line[]; wish: string[]; user: User | null; orders: Order[]; addresses: Address[]; promo: string | null }
type Action =
  | { t: "add"; id: string; shade: string; qty: number }
  | { t: "qty"; key: string; qty: number }
  | { t: "remove"; key: string }
  | { t: "clear" }
  | { t: "wish"; id: string }
  | { t: "login"; user: User }
  | { t: "logout" }
  | { t: "order"; order: Order }
  | { t: "address"; address: Address }
  | { t: "removeAddress"; id: string }
  | { t: "promo"; code: string | null };

export const MAX_QTY = 10;
const lineKey = (id: string, shade: string) => `${id}::${shade}`;

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case "add": {
      const key = lineKey(a.id, a.shade);
      const found = s.bag.find((l) => l.key === key);
      const bag = found
        ? s.bag.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + a.qty) } : l))
        : [...s.bag, { key, id: a.id, shade: a.shade, qty: Math.min(MAX_QTY, a.qty) }];
      return { ...s, bag };
    }
    case "qty": return { ...s, bag: s.bag.map((l) => (l.key === a.key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, a.qty)) } : l)) };
    case "remove": return { ...s, bag: s.bag.filter((l) => l.key !== a.key) };
    case "clear": return { ...s, bag: [], promo: null };
    case "wish": return { ...s, wish: s.wish.includes(a.id) ? s.wish.filter((x) => x !== a.id) : [a.id, ...s.wish] };
    case "login": return { ...s, user: a.user };
    case "logout": return { ...s, user: null };
    case "order": return { ...s, orders: [a.order, ...s.orders] };
    case "address": return { ...s, addresses: [a.address, ...s.addresses.filter((x) => x.id !== a.address.id)] };
    case "removeAddress": return { ...s, addresses: s.addresses.filter((x) => x.id !== a.id) };
    case "promo": return { ...s, promo: a.code };
  }
}

/* ---------- pricing ---------- */
export const FREE_SHIP = 60;
export const PROMOS: Record<string, { label: string; pct?: number; ship?: boolean }> = {
  MUTATE10: { label: "10% off your order", pct: 10 },
  FIRSTMUTATION: { label: "15% off your first order", pct: 15 },
  FREESHIP: { label: "Free standard shipping", ship: true },
};
export const DELIVERY = [
  { id: "standard", label: "Standard", eta: "3–5 business days", price: 6 },
  { id: "express", label: "Express", eta: "1–2 business days", price: 14 },
  { id: "pickup", label: "Collect from the MUTANT Lab, Brooklyn", eta: "Ready in 24 hours", price: 0 },
] as const;
export type DeliveryId = (typeof DELIVERY)[number]["id"];

export function totals(lines: Line[], promo: string | null, delivery: DeliveryId = "standard") {
  const subtotal = lines.reduce((sum, l) => sum + (byId(l.id)?.price ?? 0) * l.qty, 0);
  const p = promo ? PROMOS[promo] : undefined;
  const discount = p?.pct ? Math.round(subtotal * p.pct) / 100 : 0;
  const d = DELIVERY.find((x) => x.id === delivery)!;
  const freeStd = subtotal - discount >= FREE_SHIP || !!p?.ship;
  const shipping = lines.length === 0 ? 0 : delivery === "standard" && freeStd ? 0 : d.price;
  const total = Math.max(0, subtotal - discount + shipping);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return { subtotal, discount, shipping, total, count, freeStd, toFree: Math.max(0, FREE_SHIP - (subtotal - discount)) };
}

/* ---------- toasts ---------- */
export interface Toast { id: number; title: string; body?: string; image?: string; action?: { label: string; to?: string; onClick?: () => void } }

/* ---------- context ---------- */
interface Ctx {
  s: State;
  add: (p: Product, shade?: string, qty?: number, opts?: { quiet?: boolean; open?: boolean }) => boolean;
  addMany: (items: { id: string; shade?: string }[]) => number;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (id: string) => void;
  wished: (id: string) => boolean;
  login: (u: User) => void;
  logout: () => void;
  placeOrder: (o: Order) => void;
  saveAddress: (a: Address) => void;
  removeAddress: (id: string) => void;
  setPromo: (c: string | null) => void;
  bagOpen: boolean; setBagOpen: (v: boolean) => void;
  searchOpen: boolean; setSearchOpen: (v: boolean) => void;
  toasts: Toast[]; toast: (t: Omit<Toast, "id">) => void; dismiss: (id: number) => void;
  bumped: number;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, () => ({
    bag: load<Line[]>("bag", []).filter((l) => byId(l.id)),
    wish: load<string[]>("wish", []).filter((id) => byId(id)),
    user: load<User | null>("user", null),
    orders: load<Order[]>("orders", []),
    addresses: load<Address[]>("addresses", []),
    promo: load<string | null>("promo", null),
  }));
  useEffect(() => { save("bag", s.bag); save("promo", s.promo); }, [s.bag, s.promo]);
  useEffect(() => { save("wish", s.wish); }, [s.wish]);
  useEffect(() => { save("user", s.user); save("orders", s.orders); save("addresses", s.addresses); }, [s.user, s.orders, s.addresses]);

  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bumped, setBumped] = useState(0);
  const seq = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++seq.current;
    setToasts((all) => [...all.slice(-2), { ...t, id }]);
    window.setTimeout(() => dismiss(id), 4200);
  }, [dismiss]);

  const add: Ctx["add"] = useCallback((p, shade, qty = 1, opts = {}) => {
    const sh = shadeOf(p, shade);
    if (stockOf(p, sh) === "out") { toast({ title: `${sh.name} is sold out`, body: "Choose another shade, or save it to your wishlist." }); return false; }
    dispatch({ t: "add", id: p.id, shade: sh.id, qty });
    setBumped((n) => n + 1);
    if (!opts.quiet) {
      if (opts.open) setBagOpen(true);
      else toast({ title: "Added to bag", body: `${p.name} — ${p.shades.length > 1 ? sh.name : p.type}${qty > 1 ? ` × ${qty}` : ""}`, image: p.images[0], action: { label: "View bag", onClick: () => setBagOpen(true) } });
    }
    return true;
  }, [toast]);

  const addMany: Ctx["addMany"] = useCallback((items) => {
    let n = 0;
    for (const it of items) {
      const p = byId(it.id); if (!p) continue;
      const sh = shadeOf(p, it.shade);
      if (stockOf(p, sh) === "out") continue;
      dispatch({ t: "add", id: p.id, shade: sh.id, qty: 1 }); n++;
    }
    if (n) { setBumped((x) => x + 1); setBagOpen(true); }
    return n;
  }, []);

  const value = useMemo<Ctx>(() => ({
    s, add, addMany,
    setQty: (key, qty) => dispatch({ t: "qty", key, qty }),
    remove: (key) => dispatch({ t: "remove", key }),
    clear: () => dispatch({ t: "clear" }),
    toggleWish: (id) => {
      const on = !s.wish.includes(id);
      dispatch({ t: "wish", id });
      const p = byId(id);
      toast({ title: on ? "Saved to wishlist" : "Removed from wishlist", body: p ? `${p.name} — ${p.type}` : undefined, image: p?.images[0], action: on ? { label: "View wishlist", to: "/wishlist" } : undefined });
    },
    wished: (id) => s.wish.includes(id),
    login: (user) => dispatch({ t: "login", user }),
    logout: () => dispatch({ t: "logout" }),
    placeOrder: (order) => dispatch({ t: "order", order }),
    saveAddress: (address) => dispatch({ t: "address", address }),
    removeAddress: (id) => dispatch({ t: "removeAddress", id }),
    setPromo: (code) => dispatch({ t: "promo", code }),
    bagOpen, setBagOpen, searchOpen, setSearchOpen, toasts, toast, dismiss, bumped,
  }), [s, add, addMany, bagOpen, searchOpen, toasts, toast, dismiss, bumped]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
}
