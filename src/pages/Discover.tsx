import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { COLLECTIONS, FINISHES, PRODUCTS, byId, money, shadeOf, stockOf } from "../data/catalog";
import { LOOKS, type Look } from "../data/looks";
import { useStore } from "../store";
import { Breadcrumbs, IconArrow, IconCheck, Img, ProductCard, Reveal, ShadePicker, StockNote, Swatch, useTitle } from "../ui";
import { Newsletter } from "./parts";

/* ---------------- Collections overview ---------------- */
export function Collections() {
  useTitle("Collections");
  return (
    <>
      <header className="wrap pb-10 pt-8 lg:pb-16">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Collections" }]} />
        <h1 className="display fs-xl mt-8">Four<br />mutations.</h1>
        <p className="lede mt-6 max-w-[52ch] text-ash">Each collection is a different idea about colour and light — multidimensional, metallic, nocturnal and acid. Same DNA, different expression.</p>
      </header>
      <div>
        {COLLECTIONS.map((c, i) => {
          const items = PRODUCTS.filter((p) => p.collections.includes(c.id));
          const dark = c.ink === "#F4F3EE";
          return (
            <section key={c.id} className={`${dark ? "on-dark" : ""} py-14 lg:py-20`} style={{ background: c.accent, color: c.ink }} aria-labelledby={`c-${c.id}`}>
              <div className="wrap grid-12 items-center gap-y-8">
                <div className={`relative col-span-12 aspect-[4/3] md:col-span-7 ${i % 2 ? "md:order-2 md:col-start-6" : ""}`}>
                  <Img k={c.still} alt={`${c.name} collection still life`} className="absolute inset-0" sizes="(min-width:768px) 58vw, 100vw" />
                </div>
                <div className={`col-span-12 md:col-span-5 ${i % 2 ? "md:order-1" : "md:pl-6"}`}>
                  <p className="label opacity-70">{c.kicker} · {items.length} products</p>
                  <h2 id={`c-${c.id}`} className="display mt-3 text-[clamp(44px,5vw,96px)]">{c.name}</h2>
                  <p className="display-tight mt-3 text-[22px] uppercase">{c.headline}</p>
                  <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed opacity-85">{c.body}</p>
                  <div className="mt-6 flex -space-x-3" aria-hidden>
                    {items.slice(0, 5).map((p) => <Img key={p.id} k={p.images[0]} alt="" className="size-16 rounded-full border-2" sizes="64px" />)}
                  </div>
                  <Link to={`/collections/${c.id}`} className={`btn mt-7 ${dark ? "btn-lime" : "btn-primary"}`}>Shop {c.name} <IconArrow size={16} /></Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <Newsletter />
    </>
  );
}

/* ---------------- Shop by finish ---------------- */
export function Finishes() {
  useTitle("Shop by Finish");
  const [sel, setSel] = useState<string | null>(null);
  return (
    <>
      <header className="on-dark bg-carbon text-chalk">
        <div className="wrap pb-12 pt-8 lg:pb-20">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop by Finish" }]} />
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <h1 className="display fs-xl lg:col-span-8">Shop the<br /><span className="text-lime">effect.</span></h1>
            <div className="lg:col-span-4 lg:self-end">
              <p className="lede text-chalk/75">Colour is only half of it. Finish decides how a shade meets light — flat, foiled, mirrored, shifting or wet. Choose the effect first; we'll show you everything that does it.</p>
            </div>
          </div>
          <nav aria-label="Jump to finish" className="no-scrollbar mt-10 flex gap-2 overflow-x-auto">
            {FINISHES.map((f) => <a key={f.id} href={`#f-${f.id}`} className="shrink-0 border border-chalk/40 px-3 py-2 text-[12px] font-bold uppercase tracking-[.08em] hover:border-lime hover:text-lime">{f.label}</a>)}
          </nav>
        </div>
      </header>
      <div className="wrap py-12 lg:py-20">
        <ol className="space-y-20 lg:space-y-28">
          {FINISHES.map((f, i) => {
            const items = PRODUCTS.filter((p) => p.finishes.includes(f.id) || p.shades.some((s) => s.finish === f.id));
            const open = sel === f.id;
            return (
              <li key={f.id} id={`f-${f.id}`} className="scroll-mt-28">
                <Reveal className="grid-12 gap-y-6">
                  <div className={`col-span-12 md:col-span-6 lg:col-span-5 ${i % 2 ? "md:order-2 md:col-start-7 lg:col-start-8" : ""}`}>
                    <Img k={f.image} alt={`${f.label} finish — macro texture`} className="aspect-square" sizes="(min-width:768px) 45vw, 100vw" />
                  </div>
                  <div className={`col-span-12 flex flex-col md:col-span-6 lg:col-span-6 ${i % 2 ? "md:order-1" : "lg:col-start-7"}`}>
                    <p className="label text-ash">{String(i + 1).padStart(2, "0")} / 08</p>
                    <h2 className="display mt-3 text-[clamp(44px,6vw,110px)]">{f.label}</h2>
                    <p className="display-tight mt-2 text-[24px] uppercase">{f.line}</p>
                    <p className="lede mt-4 max-w-[46ch] text-ash">{f.body}</p>
                    <div className="mt-6 flex flex-wrap gap-2">
                      <Link to={`/shop?finish=${f.id}`} className="btn btn-primary">Shop {items.length} {f.label.toLowerCase()} products <IconArrow size={16} /></Link>
                      <button type="button" className="btn btn-secondary" aria-expanded={open} aria-controls={`fp-${f.id}`} onClick={() => setSel(open ? null : f.id)}>{open ? "Hide" : "Preview"} products</button>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-1.5" aria-label={`${f.label} shades`}>
                      {items.flatMap((p) => p.shades.filter((s) => !s.finish || s.finish === f.id).slice(0, 3)).slice(0, 14).map((s, n) => <Swatch key={n} shade={s} size={20} />)}
                    </div>
                  </div>
                </Reveal>
                {open && (
                  <div id={`fp-${f.id}`} className="fade-in mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
                    {items.slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <Newsletter />
    </>
  );
}

/* ---------------- Shop the look ---------------- */
export function Looks() {
  useTitle("Shop the Look");
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return () => clearTimeout(t);
  }, [hash]);
  return (
    <>
      <header className="wrap pb-10 pt-8 lg:pb-14">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop the Look" }]} />
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <h1 className="display fs-xl lg:col-span-8">Shop<br />the look.</h1>
          <div className="lg:col-span-4 lg:self-end">
            <p className="lede text-ash">Five editorial looks, broken down into the exact products and shades. Swap any shade, add one product or the whole face.</p>
          </div>
        </div>
        <nav aria-label="Looks" className="mt-8 flex flex-wrap gap-2">
          {LOOKS.map((l) => <a key={l.id} href={`#${l.id}`} className="border-[1.5px] border-carbon px-3 py-2 text-[12px] font-bold uppercase tracking-[.08em] hover:bg-carbon hover:text-chalk">{l.number} {l.name}</a>)}
        </nav>
      </header>
      {LOOKS.map((l, i) => <LookBlock key={l.id} l={l} flip={i % 2 === 1} />)}
      <Newsletter />
    </>
  );
}

function LookBlock({ l, flip }: { l: Look; flip: boolean }) {
  const { add, addMany } = useStore();
  const [shades, setShades] = useState<Record<string, string>>(() => Object.fromEntries(l.items.map((it) => [it.id, shadeOf(byId(it.id)!, it.shade).id])));
  const [chosen, setChosen] = useState<Record<string, boolean>>(() => Object.fromEntries(l.items.map((it) => [it.id, true])));
  const [added, setAdded] = useState(0);
  const items = l.items.map((it) => ({ it, p: byId(it.id)!, shade: shades[it.id] }));
  const picked = items.filter((x) => chosen[x.it.id] && stockOf(x.p, shadeOf(x.p, x.shade)) !== "out");
  const total = picked.reduce((s, x) => s + x.p.price, 0);
  const dark = l.ink === "#F4F3EE";
  return (
    <section id={l.id} className="scroll-mt-24 border-t border-carbon/15" aria-labelledby={`lh-${l.id}`}>
      <div className="grid lg:grid-cols-2">
        <div className={`relative min-h-[70svh] lg:min-h-[100svh] ${flip ? "lg:order-2" : ""}`} style={{ background: l.bg }}>
          <div className="lg:sticky lg:top-[72px] lg:h-[calc(100svh-72px)]">
            <Img k={l.image} alt={`${l.name}: ${l.line}`} className="absolute inset-0 lg:relative lg:h-full" sizes="(min-width:1024px) 50vw, 100vw" />
            <div className={`absolute left-0 top-0 p-4 lg:p-6 ${dark ? "text-chalk" : ""}`}>
              <span className="label-sm px-2 py-1" style={{ background: l.bg, color: l.ink }}>Look {l.number}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col px-[clamp(16px,3vw,48px)] py-10 lg:py-16">
          <p className="label text-ash">Look {l.number} · {l.items.length} products</p>
          <h2 id={`lh-${l.id}`} className="display mt-3 text-[clamp(44px,6vw,112px)]">{l.name}</h2>
          <p className="display-tight mt-3 max-w-[26ch] text-[22px] uppercase">{l.line}</p>
          <p className="lede mt-4 max-w-[48ch] text-ash">{l.description}</p>

          <ul className="mt-8 border-t-[1.5px] border-carbon">
            {items.map(({ it, p, shade }) => {
              const sh = shadeOf(p, shade); const st = stockOf(p, sh); const on = chosen[it.id];
              return (
                <li key={it.id} className="border-b border-carbon/15 py-5">
                  <div className="flex gap-4">
                    <label className="flex shrink-0 items-start pt-1">
                      <input type="checkbox" className="check" checked={on && st !== "out"} disabled={st === "out"} onChange={(e) => setChosen((c) => ({ ...c, [it.id]: e.target.checked }))} aria-label={`Include ${p.name} in the look`} />
                    </label>
                    <Link to={`/product/${p.id}?shade=${sh.id}`} className="shrink-0"><Img k={p.images[0]} alt={p.name} className="h-[104px] w-[84px]" sizes="84px" /></Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><Link to={`/product/${p.id}?shade=${sh.id}`} className="display-tight block text-[15px] uppercase hover:underline sm:text-[19px]">{p.name}</Link><p className="meta">{p.type}</p></div>
                        <span className="tabular text-[15px] font-bold">{money(p.price)}</span>
                      </div>
                      <p className="mt-1 text-[13px]"><span className="text-ash">Used for:</span> {it.how}</p>
                      {p.shades.length > 1 ? (
                        <div className="mt-3">
                          <p className="mb-1.5 text-[13px]"><span className="text-ash">Shade:</span> <strong>{sh.name}</strong>{sh.id === it.shade && <span className="label-sm ml-2 bg-paper px-1.5 py-0.5">As worn</span>}</p>
                          <ShadePicker p={p} value={sh.id} onChange={(v) => setShades((s) => ({ ...s, [it.id]: v }))} size={24} />
                        </div>
                      ) : <p className="mt-3 text-[13px] text-ash">{p.pans ? `${p.pans.length} fixed shades` : "One shade"}</p>}
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <StockNote stock={st} />
                        <button type="button" className="btn btn-secondary btn-sm" disabled={st === "out"} onClick={() => add(p, sh.id)}>{st === "out" ? "Sold out" : "Add"}</button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[14px]"><strong className="tabular">{picked.length}</strong> of {items.length} selected · <strong className="tabular">{money(total)}</strong></p>
            <button type="button" className="btn btn-primary" disabled={!picked.length} onClick={() => { const n = addMany(picked.map((x) => ({ id: x.p.id, shade: x.shade }))); setAdded(n); }}>
              {added ? <><IconCheck size={16} /> Added — add again</> : `Add ${picked.length === items.length ? "the full look" : "selected"} — ${money(total)}`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
