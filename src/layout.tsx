import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { CATEGORIES, COLLECTIONS, FINISHES, PRODUCTS, byId, money, money2, shadeOf } from "./data/catalog";
import { LOOKS } from "./data/looks";
import { POPULAR, search } from "./data/search";
import { FREE_SHIP, MAX_QTY, totals, useStore } from "./store";
import { IconArrow, IconBag, IconClose, IconHeart, IconMenu, IconSearch, IconUser, Img, Mark, ProductCard, Qty, Swatch, Wordmark } from "./ui";

/* ---------- a11y helpers ---------- */
function useTrap(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const focusables = () => [...(el?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])') ?? [])].filter((n) => n.offsetParent !== null);
    requestAnimationFrame(() => (el?.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0])?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key === "Tab") {
        const f = focusables(); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = o; prev?.focus?.(); };
  }, [open, onClose]);
  return ref;
}

/* ---------- announcement ---------- */
const NOTES = ["Free standard shipping on orders over $60", "Free returns within 30 days", "New: Genesis multichrome palette — nine shades, infinite versions"];
function Announcement() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % NOTES.length), 5000); return () => clearInterval(t);
  }, []);
  return (
    <div className="bg-carbon text-chalk on-dark">
      <div className="wrap flex h-9 items-center justify-center gap-6 text-[12px] font-semibold tracking-[.04em]">
        <p key={i} className="fade-in truncate md:hidden" aria-live="off">{NOTES[i]}</p>
        <p className="hidden md:block">{NOTES[0]}</p>
        <span className="hidden size-1 bg-lime md:block" aria-hidden />
        <p className="hidden md:block">{NOTES[1]}</p>
        <span className="hidden size-1 bg-lime lg:block" aria-hidden />
        <p className="hidden lg:block"><Link to="/product/genesis" className="link-rev">{NOTES[2]}</Link></p>
      </div>
    </div>
  );
}

/* ---------- mega menu ---------- */
type MenuId = "shop" | "collections" | "finish" | "looks" | null;
const NAV: { id: Exclude<MenuId, null> | "about"; label: string; to: string }[] = [
  { id: "shop", label: "Shop", to: "/shop" },
  { id: "collections", label: "Collections", to: "/collections" },
  { id: "finish", label: "Shop by Finish", to: "/finish" },
  { id: "looks", label: "Shop the Look", to: "/looks" },
  { id: "about", label: "About", to: "/about" },
];

function MegaPanel({ id, close }: { id: Exclude<MenuId, null>; close: () => void }) {
  const L = ({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) => <Link to={to} onClick={close} className={`link-rev ${className}`}>{children}</Link>;
  if (id === "shop") return (
    <div className="wrap grid grid-cols-12 gap-6 py-10">
      <div className="col-span-3">
        <p className="label mb-5 text-ash">Category</p>
        <ul className="space-y-2">{CATEGORIES.map((c) => <li key={c.id}><L to={`/shop/${c.id}`} className="display-tight text-[32px] uppercase">{c.label}</L></li>)}</ul>
      </div>
      <div className="col-span-3">
        <p className="label mb-5 text-ash">Discover</p>
        <ul className="space-y-3 text-[15px] font-semibold">
          <li><L to="/shop/new">New Arrivals</L></li>
          <li><L to="/shop/bestsellers">Bestsellers</L></li>
          <li><L to="/shop">All Products</L></li>
          <li><L to="/looks">Shop the Look</L></li>
          <li><L to="/finish">Shop by Finish</L></li>
        </ul>
        <p className="label mb-4 mt-9 text-ash">Colour</p>
        <div className="flex flex-wrap gap-2">
          {[["green", "#c4f32c"], ["violet", "#8b6df0"], ["silver", "#c8ccd2"], ["blue", "#1f8e9b"], ["pink", "#ee7fb8"], ["red", "#ff5a43"], ["black", "#161616"]].map(([f, c]) => (
            <Link key={f} to={`/shop?colour=${f}`} onClick={close} aria-label={`Shop ${f} shades`} className="sw-btn"><span className="sw block size-6" style={{ background: c }} /></Link>
          ))}
        </div>
      </div>
      <Link to="/product/genesis" onClick={close} className="group col-span-3 block">
        <Img k="p-genesis-open" alt="Genesis multichrome eyeshadow palette" className="aspect-[4/5]" sizes="25vw" />
        <p className="label mt-3">New — Genesis palette</p>
        <p className="meta">Nine multichrome shades. $48.</p>
      </Link>
      <Link to="/product/mutation-kit" onClick={close} className="group col-span-3 block">
        <Img k="p-kit" alt="The Mutation Kit limited edition set" className="aspect-[4/5]" sizes="25vw" />
        <p className="label mt-3">Limited — The Mutation Kit</p>
        <p className="meta">Four full sizes in one box. $95.</p>
      </Link>
    </div>
  );
  if (id === "collections") return (
    <div className="wrap grid grid-cols-4 gap-6 py-10">
      {COLLECTIONS.map((c) => (
        <Link key={c.id} to={`/collections/${c.id}`} onClick={close} className="group block">
          <Img k={c.still} alt={`${c.name} collection`} className="aspect-[4/3]" sizes="25vw" />
          <div className="mt-3 flex items-baseline justify-between"><span className="display-tight text-[24px] uppercase">{c.name}</span><span className="label-sm text-ash">{c.kicker}</span></div>
          <p className="meta">{c.headline}</p>
        </Link>
      ))}
    </div>
  );
  if (id === "finish") return (
    <div className="wrap py-10">
      <div className="grid grid-cols-8 gap-4">
        {FINISHES.map((f) => (
          <Link key={f.id} to={`/shop?finish=${f.id}`} onClick={close} className="group block">
            <Img k={f.image} alt={`${f.label} finish texture`} className="aspect-square" sizes="12vw" />
            <p className="mt-2 text-[14px] font-bold uppercase tracking-[.06em]">{f.label}</p>
            <p className="meta text-[12px]">{f.line}</p>
          </Link>
        ))}
      </div>
      <Link to="/finish" onClick={close} className="label link mt-8 inline-flex items-center gap-2">Explore every finish <IconArrow size={16} /></Link>
    </div>
  );
  return (
    <div className="wrap grid grid-cols-5 gap-5 py-10">
      {LOOKS.map((l) => (
        <Link key={l.id} to={`/looks#${l.id}`} onClick={close} className="group block">
          <Img k={l.image} alt={`${l.name} makeup look`} className="aspect-[3/4]" sizes="20vw" />
          <p className="mt-3 flex items-baseline gap-2"><span className="label-sm text-ash">{l.number}</span><span className="display-tight text-[20px] uppercase">{l.name}</span></p>
          <p className="meta">{l.items.length} products</p>
        </Link>
      ))}
    </div>
  );
}

/* ---------- header ---------- */
export function Header() {
  const { s, setBagOpen, setSearchOpen, bumped } = useStore();
  const [menu, setMenu] = useState<MenuId>(null);
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();
  const timer = useRef<number | undefined>(undefined);
  const count = totals(s.bag, s.promo).count;
  useEffect(() => { setMenu(null); setMobile(false); }, [loc.pathname, loc.search, loc.hash]);
  useEffect(() => {
    if (!menu) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [menu]);
  const openSoon = (id: MenuId) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMenu(id), menu ? 0 : 120); };
  const closeSoon = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMenu(null), 160); };

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Announcement />
      <header className="sticky top-0 z-40 border-b border-carbon/15 bg-chalk/95 backdrop-blur-[6px]" onMouseLeave={closeSoon}>
        <div className="wrap relative flex h-16 items-center justify-between lg:h-[72px]">
          <div className="flex items-center gap-1 lg:hidden">
            <button type="button" className="grid size-11 place-items-center -ml-2" aria-label="Open menu" aria-expanded={mobile} onClick={() => setMobile(true)}><IconMenu size={24} /></button>
            <button type="button" className="grid size-11 place-items-center" aria-label="Search" onClick={() => setSearchOpen(true)}><IconSearch /></button>
          </div>
          <Link to="/" aria-label="MUTANT home" className="hidden lg:block" onMouseEnter={closeSoon}><Wordmark className="text-[28px] xl:text-[30px]" /></Link>
          <nav aria-label="Primary" className="hidden lg:ml-8 lg:mr-auto lg:block xl:ml-12">
            <ul className="flex items-center gap-5 xl:gap-8">
              {NAV.map((n) => (
                <li key={n.id} className={`whitespace-nowrap ${n.id === "about" ? "hidden xl:flex xl:items-center" : ""}`} onMouseEnter={() => (n.id === "about" ? closeSoon() : openSoon(n.id as MenuId))}>
                  {n.id === "about" ? (
                    <NavLink to={n.to} className="label link-rev inline-block py-2 align-middle text-[12px]">{n.label}</NavLink>
                  ) : (
                    <div className="flex items-center">
                      <NavLink to={n.to} className={({ isActive }) => `label link-rev py-2 text-[12px] ${menu === n.id ? "!bg-[length:100%_1.5px]" : ""}`} aria-current={loc.pathname.startsWith(n.to) ? "page" : undefined}>{n.label}</NavLink>
                      <button type="button" className="ml-0.5 grid size-6 place-items-center opacity-60 hover:opacity-100" aria-expanded={menu === n.id} aria-label={`${n.label} menu`}
                        onClick={() => setMenu(menu === n.id ? null : (n.id as MenuId))}>
                        <svg width="9" height="6" viewBox="0 0 10 6" aria-hidden className={`transition-transform ${menu === n.id ? "rotate-180" : ""}`}><path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" /></svg>
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <Link to="/" aria-label="MUTANT home" className="absolute left-1/2 -translate-x-1/2 lg:hidden"><Wordmark className="text-[24px] sm:text-[26px]" /></Link>
          <div className="flex items-center gap-0.5 lg:gap-1.5" onMouseEnter={closeSoon}>
            <button type="button" className="hidden size-11 place-items-center lg:grid" aria-label="Search" onClick={() => setSearchOpen(true)}><IconSearch /></button>
            <Link to="/account" className="hidden size-11 place-items-center sm:grid" aria-label={s.user ? `Account — ${s.user.first}` : "Sign in"}><IconUser /></Link>
            <Link to="/wishlist" className="relative grid size-11 place-items-center" aria-label={`Wishlist, ${s.wish.length} items`}>
              <IconHeart />{s.wish.length > 0 && <span className="absolute right-1 top-1.5 grid h-4 min-w-4 place-items-center bg-lav px-1 text-[10px] font-extrabold tabular">{s.wish.length}</span>}
            </Link>
            <button type="button" className="relative grid size-11 place-items-center -mr-2" aria-label={`Shopping bag, ${count} items`} onClick={() => setBagOpen(true)}>
              <IconBag />
              <span key={bumped} className={`absolute right-1 top-1.5 grid h-4 min-w-4 place-items-center px-1 text-[10px] font-extrabold tabular ${count ? "bg-lime" : "bg-transparent"} ${bumped ? "pulse-lime" : ""}`}>{count || ""}</span>
            </button>
          </div>
        </div>
        {menu && (
          <div className="drop absolute inset-x-0 top-full hidden border-b border-carbon/15 bg-chalk shadow-[0_30px_60px_-40px_rgba(0,0,0,.4)] lg:block" onMouseEnter={() => window.clearTimeout(timer.current)}>
            <MegaPanel id={menu} close={() => setMenu(null)} />
          </div>
        )}
      </header>
      {menu && <div className="fixed inset-0 z-30 hidden bg-carbon/25 fade-in lg:block" onMouseEnter={closeSoon} onClick={() => setMenu(null)} aria-hidden />}
      <MobileMenu open={mobile} onClose={() => setMobile(false)} />
    </>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useTrap(open, onClose);
  const { s } = useStore();
  const [sub, setSub] = useState<string | null>(null);
  useEffect(() => { if (!open) setSub(null); }, [open]);
  if (!open) return null;
  const Row = ({ to, children }: { to: string; children: ReactNode }) => <Link to={to} className="flex items-center justify-between py-3.5 text-[15px] font-semibold">{children}<IconArrow size={16} /></Link>;
  const groups: Record<string, ReactNode> = {
    Shop: <>{CATEGORIES.map((c) => <Row key={c.id} to={`/shop/${c.id}`}>{c.label}</Row>)}<Row to="/shop/new">New Arrivals</Row><Row to="/shop/bestsellers">Bestsellers</Row><Row to="/shop">All Products</Row></>,
    Collections: <>{COLLECTIONS.map((c) => <Row key={c.id} to={`/collections/${c.id}`}>{c.name}</Row>)}<Row to="/collections">All collections</Row></>,
    "Shop by Finish": <>{FINISHES.map((f) => <Row key={f.id} to={`/shop?finish=${f.id}`}>{f.label}</Row>)}<Row to="/finish">Explore finishes</Row></>,
    "Shop the Look": <>{LOOKS.map((l) => <Row key={l.id} to={`/looks#${l.id}`}>{l.number} {l.name}</Row>)}<Row to="/looks">All looks</Row></>,
  };
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-carbon/40 fade-in" onClick={onClose} aria-hidden />
      <div ref={ref} className="slide-in-l absolute inset-y-0 left-0 flex w-[min(100%,420px)] flex-col bg-chalk">
        <div className="flex h-16 items-center justify-between border-b border-carbon/15 px-4">
          {sub ? <button type="button" className="label flex items-center gap-2" onClick={() => setSub(null)}><IconArrow dir="left" size={16} /> Back</button> : <Wordmark className="text-[24px]" />}
          <button type="button" data-autofocus className="grid size-11 place-items-center -mr-2" aria-label="Close menu" onClick={onClose}><IconClose /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-8">
          {sub ? (
            <div className="fade-in pt-4"><p className="display mb-4 text-[40px]">{sub}</p><div className="divide-y divide-carbon/10">{groups[sub]}</div></div>
          ) : (
            <>
              <ul className="pt-3">
                {Object.keys(groups).map((g) => (
                  <li key={g} className="border-b border-carbon/10">
                    <button type="button" className="display flex w-full items-center justify-between py-4 text-left text-[28px]" onClick={() => setSub(g)}>{g}<IconArrow size={22} /></button>
                  </li>
                ))}
                <li className="border-b border-carbon/10"><Link to="/about" className="display block py-4 text-[28px]">About</Link></li>
              </ul>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <Link to="/account" className="btn btn-secondary btn-sm">{s.user ? "My account" : "Sign in"}</Link>
                <Link to="/wishlist" className="btn btn-secondary btn-sm">Wishlist ({s.wish.length})</Link>
              </div>
              <div className="mt-8 space-y-2 text-[14px]">
                <Link to="/help/shipping" className="block link-rev">Shipping & delivery</Link>
                <Link to="/help/returns" className="block link-rev">Returns</Link>
                <Link to="/help/contact" className="block link-rev">Contact</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- bag drawer ---------- */
export function BagLines({ compact }: { compact?: boolean }) {
  const { s, setQty, remove, setBagOpen } = useStore();
  return (
    <ul className="divide-y divide-carbon/12">
      {s.bag.map((l) => {
        const p = byId(l.id)!; const sh = shadeOf(p, l.shade);
        return (
          <li key={l.key} className="flex gap-4 py-5">
            <Link to={`/product/${p.id}?shade=${sh.id}`} onClick={() => setBagOpen(false)} className="shrink-0"><Img k={p.images[0]} alt={p.name} className={compact ? "h-[110px] w-[88px]" : "h-[150px] w-[120px]"} sizes="120px" /></Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link to={`/product/${p.id}?shade=${sh.id}`} onClick={() => setBagOpen(false)} className="display-tight block text-[18px] uppercase hover:underline">{p.name}</Link>
                  <p className="meta">{p.type}</p>
                </div>
                <span className="tabular text-[15px] font-bold">{money2(p.price * l.qty)}</span>
              </div>
              {p.shades.length > 1 && <p className="mt-2 flex items-center gap-2 text-[13px]"><Swatch shade={sh} size={14} /> Shade: <strong>{sh.name}</strong></p>}
              {l.qty > 1 && <p className="meta mt-1 tabular">{money2(p.price)} each</p>}
              <div className="mt-auto flex items-center justify-between pt-3">
                <Qty small value={l.qty} max={MAX_QTY} onChange={(n) => setQty(l.key, n)} label={`Quantity of ${p.name}`} />
                <button type="button" className="text-[13px] font-semibold underline underline-offset-4 hover:text-err" onClick={() => remove(l.key)} aria-label={`Remove ${p.name}${p.shades.length > 1 ? ` in ${sh.name}` : ""} from bag`}>Remove</button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ShipBar() {
  const { s } = useStore();
  const t = totals(s.bag, s.promo);
  const pct = Math.min(100, ((t.subtotal - t.discount) / FREE_SHIP) * 100);
  return (
    <div>
      <p className="text-[13px] font-semibold" aria-live="polite">{t.freeStd ? "You've unlocked free standard shipping." : <>You're <span className="tabular">{money2(t.toFree)}</span> away from free standard shipping.</>}</p>
      <div className="mt-2 h-1 bg-carbon/10" aria-hidden><div className="h-full bg-carbon transition-[width] duration-500" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export function BagDrawer() {
  const { s, bagOpen, setBagOpen, add } = useStore();
  const close = () => setBagOpen(false);
  const ref = useTrap(bagOpen, close);
  const nav = useNavigate();
  if (!bagOpen) return null;
  const t = totals(s.bag, s.promo);
  const inBag = new Set(s.bag.map((l) => l.id));
  const recs = [...new Set(s.bag.flatMap((l) => byId(l.id)!.related))].filter((id) => !inBag.has(id)).map((id) => byId(id)!).filter((p) => p.shades.length === 1 || true).slice(0, 2);
  const fallback = ["genesis", "chromosome", "afterglow"].map((id) => byId(id)!);
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="bag-title">
      <div className="absolute inset-0 bg-carbon/45 fade-in" onClick={close} aria-hidden />
      <div ref={ref} className="slide-in-r absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col bg-chalk">
        <div className="flex h-16 items-center justify-between border-b border-carbon/15 px-5">
          <h2 id="bag-title" className="label text-[12px]">Your bag <span className="tabular text-ash">({t.count})</span></h2>
          <button type="button" data-autofocus className="grid size-11 place-items-center -mr-2" aria-label="Close bag" onClick={close}><IconClose /></button>
        </div>
        {s.bag.length === 0 ? (
          <div className="flex-1 overflow-y-auto px-5 py-8">
            <p className="display text-[44px]">Nothing<br />mutated<br />yet.</p>
            <p className="meta mt-4 max-w-[34ch] text-[15px]">Your bag is empty. Start with a bestseller, or find your finish.</p>
            <div className="mt-6 flex gap-2"><Link to="/shop/bestsellers" onClick={close} className="btn btn-primary btn-sm">Shop bestsellers</Link><Link to="/finish" onClick={close} className="btn btn-secondary btn-sm">Shop by finish</Link></div>
            <div className="mt-10 grid grid-cols-2 gap-4">{fallback.slice(0, 2).map((p) => <ProductCard key={p.id} p={p} sizes="200px" />)}</div>
          </div>
        ) : (
          <>
            <div className="border-b border-carbon/15 px-5 py-4"><ShipBar /></div>
            <div className="flex-1 overflow-y-auto px-5">
              <BagLines compact />
              {recs.length > 0 && (
                <div className="border-t border-carbon/15 py-6">
                  <p className="label mb-4">Complete the look</p>
                  <ul className="space-y-3">
                    {recs.map((p) => (
                      <li key={p.id} className="flex items-center gap-3">
                        <Img k={p.images[0]} alt={p.name} className="h-16 w-13 shrink-0" sizes="60px" />
                        <div className="min-w-0 flex-1"><Link to={`/product/${p.id}`} onClick={close} className="block truncate text-[14px] font-bold uppercase hover:underline">{p.name}</Link><p className="meta truncate">{p.type} · {money(p.price)}</p></div>
                        {p.shades.length > 1
                          ? <Link to={`/product/${p.id}`} onClick={close} className="btn btn-secondary btn-sm">Choose</Link>
                          : <button type="button" className="btn btn-secondary btn-sm" onClick={() => add(p, undefined, 1, { quiet: true })}>Add</button>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="border-t border-carbon/15 px-5 pb-5 pt-4">
              <dl className="space-y-1.5 text-[14px]">
                <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular font-bold">{money2(t.subtotal)}</dd></div>
                {t.discount > 0 && <div className="flex justify-between text-ok"><dt>Promo ({s.promo})</dt><dd className="tabular">−{money2(t.discount)}</dd></div>}
                <div className="flex justify-between text-ash"><dt>Shipping</dt><dd>{t.freeStd ? "Free" : "Calculated at checkout"}</dd></div>
              </dl>
              <button type="button" className="btn btn-primary btn-block mt-4" onClick={() => { close(); nav("/checkout"); }}>Checkout — <span className="tabular">{money2(t.subtotal - t.discount)}</span></button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/bag" onClick={close} className="btn btn-secondary btn-sm">View bag</Link>
                <button type="button" onClick={close} className="btn btn-secondary btn-sm">Continue shopping</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- search overlay ---------- */
export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const close = () => setSearchOpen(false);
  const ref = useTrap(searchOpen, close);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  useEffect(() => { if (!searchOpen) setQ(""); }, [searchOpen]);
  if (!searchOpen) return null;
  const res = search(q).slice(0, 6);
  const go = (term: string) => { close(); nav(`/search?q=${encodeURIComponent(term)}`); };
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 bg-carbon/45 fade-in" onClick={close} aria-hidden />
      <div ref={ref} className="drop absolute inset-x-0 top-0 max-h-[100dvh] overflow-y-auto bg-chalk">
        <div className="wrap py-5 lg:py-8">
          <form role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q.trim()); }} className="flex items-center gap-3 border-b-[1.5px] border-carbon pb-3">
            <IconSearch size={26} />
            <label htmlFor="q" className="sr-only">Search products, shades, finishes</label>
            <input id="q" data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, shades, finishes"
              autoComplete="off" className="display-tight w-full bg-transparent text-[28px] uppercase outline-none placeholder:text-carbon/30 sm:text-[44px]" />
            <button type="button" className="grid size-11 shrink-0 place-items-center" aria-label="Close search" onClick={close}><IconClose /></button>
          </form>
          {!q.trim() ? (
            <div className="grid gap-8 py-8 md:grid-cols-[1fr_2fr]">
              <div>
                <p className="label mb-4 text-ash">Popular searches</p>
                <div className="flex flex-wrap gap-2">{POPULAR.map((t) => <button key={t} type="button" onClick={() => go(t)} className="border-[1.5px] border-carbon px-3 py-2 text-[13px] font-semibold hover:bg-carbon hover:text-chalk">{t}</button>)}</div>
              </div>
              <div>
                <p className="label mb-4 text-ash">Trending now</p>
                <div className="grid grid-cols-3 gap-4">{["genesis", "chromosome", "side-effect"].map((id) => { const p = byId(id)!; return (
                  <Link key={id} to={`/product/${id}`} onClick={close} className="group"><Img k={p.images[0]} alt={p.name} className="aspect-[4/5]" sizes="20vw" /><p className="mt-2 text-[14px] font-bold uppercase">{p.name}</p><p className="meta">{p.type}</p></Link>
                ); })}</div>
              </div>
            </div>
          ) : (
            <div className="py-6" aria-live="polite">
              {res.length ? (
                <>
                  <p className="label mb-4 text-ash">{search(q).length} results for "{q.trim()}"</p>
                  <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                    {res.map((p) => (
                      <li key={p.id}><Link to={`/product/${p.id}`} onClick={close} className="flex items-center gap-4 p-1 hover:bg-paper">
                        <Img k={p.images[0]} alt={p.name} className="h-20 w-16 shrink-0" sizes="64px" />
                        <span className="min-w-0"><span className="block text-[15px] font-bold uppercase">{p.name}</span><span className="meta block truncate">{p.type} · {money(p.price)}</span></span>
                      </Link></li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => go(q.trim())} className="btn btn-primary mt-6">See all results <IconArrow size={16} /></button>
                </>
              ) : (
                <div>
                  <p className="display-tight text-[28px] uppercase">No match for "{q.trim()}".</p>
                  <p className="meta mt-2 text-[15px]">Try a shade (lavender, mercury), a finish (chrome, matte) or a product type (liner, palette).</p>
                  <div className="mt-4 flex flex-wrap gap-2">{POPULAR.slice(0, 5).map((t) => <button key={t} type="button" onClick={() => setQ(t)} className="border-[1.5px] border-carbon px-3 py-2 text-[13px] font-semibold hover:bg-carbon hover:text-chalk">{t}</button>)}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- toasts ---------- */
export function Toasts() {
  const { toasts, dismiss } = useStore();
  const nav = useNavigate();
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-[60] flex flex-col items-start gap-2 sm:right-auto" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast-in pointer-events-auto flex w-full items-center gap-3 bg-carbon p-3 pr-2 text-chalk shadow-xl sm:w-[380px] on-dark">
          {t.image ? <Img k={t.image} alt="" className="h-14 w-11 shrink-0" sizes="44px" /> : <Mark className="size-8 shrink-0" />}
          <div className="min-w-0 flex-1"><p className="text-[13px] font-bold">{t.title}</p>{t.body && <p className="truncate text-[12px] text-chalk/70">{t.body}</p>}</div>
          {t.action && <button type="button" className="label-sm shrink-0 px-2 py-2 text-lime hover:underline" onClick={() => { dismiss(t.id); if (t.action?.to) nav(t.action.to); t.action?.onClick?.(); }}>{t.action.label}</button>}
          <button type="button" className="grid size-9 shrink-0 place-items-center text-chalk/70 hover:text-chalk" aria-label="Dismiss" onClick={() => dismiss(t.id)}><IconClose size={16} /></button>
        </div>
      ))}
    </div>
  );
}

/* ---------- footer ---------- */
export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Shop", [["Eyes", "/shop/eyes"], ["Lips", "/shop/lips"], ["Face", "/shop/face"], ["Pigments", "/shop/pigments"], ["Sets", "/shop/sets"], ["New Arrivals", "/shop/new"], ["Bestsellers", "/shop/bestsellers"]]],
    ["Discover", [["Collections", "/collections"], ["Shop by Finish", "/finish"], ["Shop the Look", "/looks"], ["About MUTANT", "/about"], ["Search", "/search"]]],
    ["Help", [["Contact", "/help/contact"], ["FAQ", "/help/faq"], ["Shipping & delivery", "/help/shipping"], ["Returns", "/help/returns"], ["My account", "/account"], ["Wishlist", "/wishlist"]]],
    ["Legal", [["Privacy policy", "/help/privacy"], ["Terms & conditions", "/help/terms"]]],
  ];
  return (
    <footer className="on-dark mt-auto bg-carbon text-chalk">
      <div className="wrap pt-16 lg:pt-24">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Mark className="size-12" />
            <p className="display mt-6 text-[34px] lg:text-[44px]">There is no<br />default version<br />of you.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
            {cols.map(([h, links]) => (
              <nav key={h} aria-label={h}>
                <p className="label mb-4 text-lime">{h}</p>
                <ul className="space-y-2.5 text-[14px]">{links.map(([l, to]) => <li key={to}><Link to={to} className="link-rev text-chalk/85 hover:text-chalk">{l}</Link></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-16 overflow-hidden border-t border-chalk/15 pt-6" aria-hidden>
          <Wordmark className="text-[12.9vw] leading-[.8] text-chalk min-[1680px]:text-[218px]" reg={false} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-chalk/15 py-6 text-[12px] text-chalk/60">
          <p>© {new Date().getFullYear()} MUTANT Cosmetics. Beauty is a mutation.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1"><span>Ships to the US, UK & EU</span><span>Prices in USD</span><Link to="/help/privacy" className="link-rev">Cookie preferences</Link></p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- fit oversized display type to its box ---------- */
export function useFitDisplay(dep: unknown) {
  useEffect(() => {
    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.querySelectorAll<HTMLElement>("main .display, main .display-tight, footer .display").forEach((el) => {
          if (el.dataset.nofit !== undefined || getComputedStyle(el).display.startsWith("inline")) return;
          el.style.fontSize = "";
          const par = el.parentElement;
          let avail = el.clientWidth;
          if (par) { const cs = getComputedStyle(par); avail = Math.min(avail, par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); }
          if (el.scrollWidth - avail > 1 && avail > 0) {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            el.style.fontSize = `${Math.floor(fs * (avail / el.scrollWidth) * 0.985)}px`;
          }
        });
      });
    };
    fit();
    const t = window.setTimeout(fit, 300);
    document.fonts?.ready.then(fit);
    let w = window.innerWidth;
    const onR = () => { if (window.innerWidth !== w) { w = window.innerWidth; fit(); } };
    window.addEventListener("resize", onR);
    const mo = new MutationObserver(() => fit());
    const main = document.getElementById("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => { window.removeEventListener("resize", onR); window.clearTimeout(t); mo.disconnect(); cancelAnimationFrame(raf); };
  }, [dep]);
}
