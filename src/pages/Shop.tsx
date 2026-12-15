import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { CATEGORIES, COLLECTIONS, FAMILIES, FINISHES, PRODUCTS, families, productStock, type Product } from "../data/catalog";
import { LOOKS } from "../data/looks";
import { Breadcrumbs, Empty, IconArrow, IconClose, IconFilter, Img, ProductCard, useTitle } from "../ui";
import { Newsletter } from "./parts";

const PRICES = [
  { id: "u20", label: "Under $20", test: (n: number) => n < 20 },
  { id: "20-30", label: "$20 – $30", test: (n: number) => n >= 20 && n <= 30 },
  { id: "30-50", label: "$31 – $50", test: (n: number) => n > 30 && n <= 50 },
  { id: "o50", label: "Over $50", test: (n: number) => n > 50 },
];
const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
];
type Group = "category" | "finish" | "colour" | "price" | "collection" | "stock";
const GROUPS: { id: Group; label: string; options: { id: string; label: string; hex?: string }[] }[] = [
  { id: "category", label: "Category", options: CATEGORIES.map((c) => ({ id: c.id, label: c.label })) },
  { id: "finish", label: "Finish", options: FINISHES.map((f) => ({ id: f.id, label: f.label })) },
  { id: "colour", label: "Colour family", options: FAMILIES.map((f) => ({ id: f.id, label: f.label, hex: f.hex })) },
  { id: "price", label: "Price", options: PRICES.map((p) => ({ id: p.id, label: p.label })) },
  { id: "collection", label: "Collection", options: COLLECTIONS.map((c) => ({ id: c.id, label: c.name })) },
  { id: "stock", label: "Availability", options: [{ id: "in", label: "In stock only" }] },
];

const match = (p: Product, g: Group, vals: string[]) => {
  if (!vals.length) return true;
  switch (g) {
    case "category": return vals.includes(p.category);
    case "finish": return vals.some((v) => p.finishes.includes(v as never));
    case "colour": return vals.some((v) => families(p).includes(v as never));
    case "price": return vals.some((v) => PRICES.find((x) => x.id === v)?.test(p.price));
    case "collection": return vals.some((v) => p.collections.includes(v as never));
    case "stock": return productStock(p) !== "out";
  }
};

interface Scope { title: string; kicker: string; blurb: string; base: (p: Product) => boolean; hide: Group[]; image?: string; crumbs: { label: string; to?: string }[]; bg?: string; ink?: string; still?: string }

function useScope(): Scope {
  const { cat, id } = useParams();
  if (id) {
    const c = COLLECTIONS.find((x) => x.id === id);
    if (c) return { title: c.name, kicker: `${c.kicker} — ${c.headline}`, blurb: c.body, base: (p) => p.collections.includes(c.id), hide: ["collection"], image: c.image, still: c.still, bg: c.accent, ink: c.ink, crumbs: [{ label: "Home", to: "/" }, { label: "Collections", to: "/collections" }, { label: c.name }] };
  }
  if (cat === "new") return { title: "New Arrivals", kicker: "Just mutated", blurb: "The latest launches — from the Genesis palette to Liquid Metal chrome lips.", base: (p) => !!p.isNew, hide: [], image: "look-oilslick", crumbs: [{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: "New Arrivals" }] };
  if (cat === "bestsellers") return { title: "Bestsellers", kicker: "Most worn", blurb: "The products our community keeps coming back to.", base: (p) => !!p.bestseller, hide: [], image: "look-acid", crumbs: [{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: "Bestsellers" }] };
  const c = CATEGORIES.find((x) => x.id === cat);
  if (c) {
    const img = { eyes: "hero", lips: "look-sideeffect", face: "look-chrome", pigments: "about-backstage", sets: "p-lineup_2" }[c.id];
    return { title: c.label, kicker: "Shop", blurb: c.blurb, base: (p) => p.category === c.id, hide: ["category"], image: img, crumbs: [{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: c.label }] };
  }
  return { title: "All Products", kicker: "Shop", blurb: "Every palette, liner, lacquer and pigment we make — filter by finish, colour or collection.", base: () => true, hide: [], image: "p-lineup", crumbs: [{ label: "Home", to: "/" }, { label: "Shop" }] };
}

export default function Shop() {
  const scope = useScope();
  useTitle(scope.title);
  const [sp, setSp] = useSearchParams();
  const sel = (g: Group) => (sp.get(g)?.split(",").filter(Boolean) ?? []);
  const sort = sp.get("sort") ?? "featured";
  const [drawer, setDrawer] = useState(false);
  const groups = GROUPS.filter((g) => !scope.hide.includes(g.id));
  const active = groups.flatMap((g) => sel(g.id).map((v) => ({ g: g.id, v, label: g.options.find((o) => o.id === v)?.label ?? v })));

  const pool = useMemo(() => PRODUCTS.filter(scope.base), [scope]);
  const results = useMemo(() => {
    const r = pool.filter((p) => groups.every((g) => match(p, g.id, sel(g.id))));
    const by = {
      featured: (a: Product, b: Product) => a.featured - b.featured,
      newest: (a: Product, b: Product) => b.added - a.added,
      "price-asc": (a: Product, b: Product) => a.price - b.price || a.featured - b.featured,
      "price-desc": (a: Product, b: Product) => b.price - a.price || a.featured - b.featured,
    }[sort] ?? ((a: Product, b: Product) => a.featured - b.featured);
    return [...r].sort(by);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, sp]);

  const count = (g: Group, v: string) => pool.filter((p) => groups.every((x) => (x.id === g ? match(p, g, [v]) : match(p, x.id, sel(x.id))))).length;
  const toggle = (g: Group, v: string) => {
    const cur = sel(g); const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    const n = new URLSearchParams(sp); next.length ? n.set(g, next.join(",")) : n.delete(g); setSp(n, { replace: true, preventScrollReset: true });
  };
  const clear = () => { const n = new URLSearchParams(); if (sort !== "featured") n.set("sort", sort); setSp(n, { replace: true, preventScrollReset: true }); };
  const setSort = (v: string) => { const n = new URLSearchParams(sp); v === "featured" ? n.delete("sort") : n.set("sort", v); setSp(n, { replace: true, preventScrollReset: true }); };

  const filters = (
    <div className="space-y-8">
      {groups.map((g) => (
        <fieldset key={g.id}>
          <legend className="label mb-3">{g.label}</legend>
          <div className={g.id === "colour" ? "grid grid-cols-1 gap-1" : "space-y-1"}>
            {g.options.map((o) => {
              const on = sel(g.id).includes(o.id); const n = count(g.id, o.id);
              return (
                <label key={o.id} className={`flex cursor-pointer items-center gap-3 py-1 text-[14px] ${!n && !on ? "opacity-40" : ""}`}>
                  <input type="checkbox" className="check" checked={on} onChange={() => toggle(g.id, o.id)} disabled={!n && !on} />
                  {o.hex && <span className="sw size-4" style={{ background: o.hex }} aria-hidden />}
                  <span className="flex-1">{o.label}</span>
                  <span className="tabular text-[12px] text-ash">{n}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );

  const showEditorial = active.length === 0 && results.length >= 7 && !!scope.image;
  return (
    <>
      <header className="border-b border-carbon/15" style={scope.bg ? { background: scope.bg, color: scope.ink } : undefined}>
        <div className={`wrap grid gap-8 pb-10 pt-8 lg:grid-cols-12 lg:pb-14 lg:pt-10 ${scope.ink === "#F4F3EE" ? "on-dark" : ""}`}>
          <div className="lg:col-span-7">
            <Breadcrumbs items={scope.crumbs} />
            <p className="label mt-8 opacity-70">{scope.kicker}</p>
            <h1 className="display fs-xl mt-3">{scope.title}</h1>
            <p className="lede mt-5 max-w-[48ch] opacity-80">{scope.blurb}</p>
          </div>
          {(scope.still || scope.image) && (
            <div className="hidden gap-3 lg:col-span-5 lg:grid lg:grid-cols-2">
              <Img k={scope.image!} alt="" className="aspect-[3/4]" sizes="20vw" eager />
              <Img k={scope.still ?? (scope.title === "All Products" ? "finish-multichrome" : "p-lineup_3")} alt="" className="aspect-[3/4] translate-y-8" sizes="20vw" eager />
            </div>
          )}
        </div>
      </header>

      <div className="wrap py-8 lg:py-12">
        {/* toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-carbon/15 pb-4">
          <p className="text-[14px]" aria-live="polite"><strong className="tabular">{results.length}</strong> {results.length === 1 ? "product" : "products"}</p>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setDrawer(true)} aria-haspopup="dialog"><IconFilter size={16} /> Filter{active.length ? ` (${active.length})` : ""}</button>
            <label htmlFor="sort" className="label-sm hidden text-ash sm:block">Sort by</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field !h-10 w-auto min-w-[190px] text-[14px]">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        </div>
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 py-4" aria-label="Applied filters">
            {active.map((a) => (
              <button key={a.g + a.v} type="button" onClick={() => toggle(a.g, a.v)} className="inline-flex items-center gap-2 bg-carbon py-1.5 pl-3 pr-2 text-[12px] font-bold text-chalk hover:bg-lime hover:text-carbon" aria-label={`Remove filter ${a.label}`}>
                {a.label}<IconClose size={14} />
              </button>
            ))}
            <button type="button" onClick={clear} className="ml-2 text-[13px] font-semibold underline underline-offset-4">Clear all</button>
          </div>
        )}

        <div className="mt-6 grid gap-10 lg:grid-cols-[230px_1fr] xl:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block" aria-label="Filters"><div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-6 pr-2 no-scrollbar">{filters}</div></aside>
          <div>
            {results.length === 0 ? (
              <Empty title="No mutations match." body="Nothing fits that exact combination of filters. Remove one, or start again with everything.">
                <button type="button" onClick={clear} className="btn btn-primary">Clear all filters</button>
                <Link to="/shop" className="btn btn-secondary">Shop all products</Link>
              </Empty>
            ) : (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:gap-x-6 2xl:grid-cols-4">
                {results.map((p, i) => (
                  <Frag key={p.id}>
                    {showEditorial && i === 5 && (
                      <li className="col-span-2 md:col-span-1 md:row-span-1 2xl:col-span-2" aria-hidden={false}>
                        <EditorialTile />
                      </li>
                    )}
                    <li><ProductCard p={p} priority={i < 4} /></li>
                  </Frag>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {drawer && <FilterDrawer onClose={() => setDrawer(false)} count={results.length} clear={clear} active={active.length}>{filters}</FilterDrawer>}
      <Newsletter />
    </>
  );
}

const Frag = ({ children }: { children: ReactNode }) => <>{children}</>;

function EditorialTile() {
  const l = LOOKS[Math.floor(Date.now() / 86400000) % LOOKS.length];
  return (
    <Link to={`/looks#${l.id}`} className="zoom-hover group relative block h-full min-h-[360px] overflow-hidden" style={{ background: l.bg, color: l.ink }}>
      <Img k={l.image} alt={`${l.name} look`} className="absolute inset-0" sizes="(min-width:1536px) 40vw, 50vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-carbon/80 via-transparent to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-5 text-chalk">
        <p className="label-sm">Shop the look — {l.number}</p>
        <p className="display mt-2 text-[40px]">{l.name}</p>
        <p className="mt-2 flex items-center gap-2 text-[13px] font-semibold">{l.items.length} products <IconArrow size={16} /></p>
      </div>
    </Link>
  );
}

function FilterDrawer({ children, onClose, count, clear, active }: { children: ReactNode; onClose: () => void; count: number; clear: () => void; active: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k); const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = o; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 bg-carbon/45 fade-in" onClick={onClose} aria-hidden />
      <div ref={ref} className="slide-in-l absolute inset-y-0 left-0 flex w-[min(100%,420px)] flex-col bg-chalk">
        <div className="flex h-16 items-center justify-between border-b border-carbon/15 px-5">
          <p className="label text-[12px]">Filter{active ? ` (${active})` : ""}</p>
          <button type="button" className="grid size-11 place-items-center -mr-2" aria-label="Close filters" onClick={onClose}><IconClose /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>
        <div className="grid grid-cols-2 gap-2 border-t border-carbon/15 p-4">
          <button type="button" className="btn btn-secondary btn-sm" onClick={clear}>Clear all</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>Show {count} {count === 1 ? "result" : "results"}</button>
        </div>
      </div>
    </div>
  );
}
