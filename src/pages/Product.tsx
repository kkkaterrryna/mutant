import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { COLLECTIONS, PRODUCTS, byId, catLabel, finishLabel, money, shadeOf, stockOf, type Product, type Shade } from "../data/catalog";
import { LOOKS } from "../data/looks";
import { useStore } from "../store";
import { Accordion, Badge, Breadcrumbs, IconArrow, Img, Qty, ShadePicker, StockNote, Swatch, WishButton, badgesOf, finishImage, swatchBg, useTitle } from "../ui";
import { Rail } from "./parts";

const SKIN = [
  { label: "Light", hex: "#eccfbb" },
  { label: "Medium", hex: "#b9825d" },
  { label: "Deep", hex: "#5b3726" },
];

function SwatchStudy({ p, sh }: { p: Product; sh: Shade }) {
  const tones = p.pans ? p.pans.map((x) => ({ name: x.name, hex: x.hex })) : [{ name: sh.name, hex: sh.hex }];
  return (
    <div className="absolute inset-0 flex flex-col bg-[#ebeae4] p-5 sm:p-8" aria-label={`Digital swatch of ${p.pans ? "all palette shades" : sh.name} on light, medium and deep skin`} role="img">
      <p className="label-sm text-ash">Digital swatch — {p.pans ? `${p.pans.length} shades` : sh.name}</p>
      <div className="mt-4 grid flex-1 grid-rows-3 gap-2">
        {SKIN.map((s) => (
          <div key={s.label} className="relative flex items-center overflow-hidden px-4" style={{ background: s.hex }}>
            <span className="label-sm absolute left-3 top-2" style={{ color: s.label === "Deep" ? "#f4f3ee" : "#161616", opacity: .75 }}>{s.label}</span>
            <div className="flex w-full items-center gap-[3%] pl-[16%]">
              {tones.slice(0, 9).map((t) => (
                <span key={t.name} className="h-[46%] min-h-6 flex-1 rounded-[40%_60%_55%_45%/60%_40%_60%_40%] shadow-[inset_0_1px_0_rgba(255,255,255,.35)]" style={{ background: swatchBg(t.hex), opacity: .95 }} title={t.name} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const p = byId(id ?? "");
  if (!p) return <Navigate to="/shop" replace />;
  return <PDP key={p.id} p={p} />;
}

function PDP({ p }: { p: Product }) {
  useTitle(`${p.name} — ${p.type}`);
  const [sp, setSp] = useSearchParams();
  const initial = p.shades.find((s) => s.id === sp.get("shade")) ?? p.shades.find((s) => (s.stock ?? "in") !== "out") ?? p.shades[0];
  const [shadeId, setShadeId] = useState(initial.id);
  const sh = shadeOf(p, shadeId);
  const stock = stockOf(p, sh);
  const [qty, setQty] = useState(1);
  const { add } = useStore();
  const [active, setActive] = useState(0);
  const gallery = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  const chooseShade = (sid: string) => { setShadeId(sid); const n = new URLSearchParams(sp); n.set("shade", sid); setSp(n, { replace: true, preventScrollReset: true }); };
  useEffect(() => {
    const el = buyRef.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);

  const media = useMemo(() => {
    const m: { k?: string; alt: string; swatch?: boolean; caption: string }[] = [
      { k: p.images[0], alt: `${p.name} ${p.type} — packshot`, caption: "Packshot" },
    ];
    if (p.images[1] && !p.images[1].startsWith("finish") && !p.images[1].startsWith("look")) m.push({ k: p.images[1], alt: `${p.name} — product detail`, caption: "Detail" });
    m.push({ swatch: true, alt: "", caption: "Swatch study" });
    const fin = p.finishes[0];
    if (fin) m.push({ k: finishImage(fin), alt: `${finishLabel(fin)} texture, macro`, caption: `${finishLabel(fin)} texture` });
    const look = p.images.find((x) => x.startsWith("look"));
    if (look) m.push({ k: look, alt: `${p.name} applied — editorial look`, caption: "Worn" });
    return m;
  }, [p]);

  const scrollTo = (i: number) => {
    setActive(i);
    const el = gallery.current?.children[i] as HTMLElement | undefined;
    if (!el) return;
    if (window.matchMedia("(min-width: 1024px)").matches) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
    else gallery.current!.scrollTo({ left: el.offsetLeft, behavior: "smooth" });
  };
  const onGalleryScroll = () => {
    const g = gallery.current; if (!g || window.matchMedia("(min-width: 1024px)").matches) return;
    setActive(Math.round(g.scrollLeft / g.clientWidth));
  };

  const looks = LOOKS.filter((l) => l.items.some((it) => it.id === p.id));
  const related = p.related.map((x) => byId(x)!).filter(Boolean);
  const similar = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id && !p.related.includes(x.id)).slice(0, 4);
  const multi = p.shades.length > 1;
  const doAdd = () => { if (add(p, sh.id, qty, { open: true })) setQty(1); };

  return (
    <>
      <div className="wrap pt-6"><Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: catLabel(p.category), to: `/shop/${p.category}` }, { label: p.name }]} /></div>
      <div className="wrap grid gap-8 pb-16 pt-6 lg:grid-cols-12 lg:gap-10 lg:pb-24">
        {/* gallery */}
        <div className="lg:col-span-7">
          <div className="lg:grid lg:grid-cols-[72px_1fr] lg:gap-4">
            <div className="hidden lg:block">
              <ul className="sticky top-28 space-y-2" aria-label="Product images">
                {media.map((m, i) => (
                  <li key={i}><button type="button" onClick={() => scrollTo(i)} aria-label={`Show ${m.caption.toLowerCase()}`} aria-current={active === i}
                    className={`block w-full border-[1.5px] p-0.5 ${active === i ? "border-carbon" : "border-transparent hover:border-carbon/30"}`}>
                    {m.swatch ? <span className="block aspect-[4/5]" style={{ background: swatchBg(sh.hex) }} /> : <Img k={m.k!} alt="" className="aspect-[4/5]" sizes="72px" />}
                  </button></li>
                ))}
              </ul>
            </div>
            <div>
              <div ref={gallery} onScroll={onGalleryScroll} className="no-scrollbar snap-x-m -mx-[clamp(16px,3vw,48px)] flex overflow-x-auto lg:mx-0 lg:block lg:space-y-4 lg:overflow-visible">
                {media.map((m, i) => (
                  <figure key={i} className="relative w-full shrink-0 lg:w-auto">
                    <div className="relative aspect-[4/5] w-full">
                      {m.swatch ? <SwatchStudy p={p} sh={sh} /> : <Img k={m.k!} alt={m.alt} className="absolute inset-0" eager={i === 0} sizes="(min-width:1024px) 52vw, 100vw" />}
                    </div>
                    <figcaption className="label-sm absolute bottom-3 left-3 bg-chalk/90 px-2 py-1">{m.caption}</figcaption>
                  </figure>
                ))}
              </div>
              <div className="mt-3 flex justify-center gap-1.5 lg:hidden" aria-hidden>
                {media.map((_, i) => <span key={i} className={`h-1 transition-all ${active === i ? "w-6 bg-carbon" : "w-2 bg-carbon/25"}`} />)}
              </div>
            </div>
          </div>
        </div>

        {/* purchase */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex flex-wrap gap-1.5">{badgesOf(p).map((b) => <Badge key={b.t} tone={b.tone === "chalk" ? "lav" : b.tone}>{b.t}</Badge>)}</div>
            <p className="label mt-4 text-ash">{p.type}</p>
            <h1 className="display mt-2 text-[clamp(42px,4.8vw,88px)]">{p.name}</h1>
            <p className="mt-3 text-[17px] font-semibold">{p.tagline}</p>
            <div className="mt-5 flex items-baseline justify-between border-b border-carbon/15 pb-5">
              <span className="tabular text-[26px] font-extrabold">{money(p.price)}</span>
              <span className="meta">{p.size}</span>
            </div>

            {multi && (
              <div className="border-b border-carbon/15 py-5">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[14px]"><span className="label-sm text-ash">Shade </span><strong className="ml-1">{sh.name}</strong>{sh.finish && <span className="text-ash"> · {finishLabel(sh.finish)}</span>}</p>
                  <StockNote stock={stock} />
                </div>
                <ShadePicker p={p} value={sh.id} onChange={chooseShade} size={34} />
                <p className="meta mt-3">{sh.note}</p>
              </div>
            )}

            {p.pans && (
              <div className="border-b border-carbon/15 py-5">
                <p className="label-sm mb-3 text-ash">{p.pans.length} shades inside — fixed in the palette, not sold separately</p>
                <ul className="grid grid-cols-3 gap-x-3 gap-y-3">
                  {p.pans.map((x) => (
                    <li key={x.name} className="flex items-center gap-2">
                      <span className="sw size-6 shrink-0 rounded-none" style={{ background: swatchBg(x.hex) }} aria-hidden />
                      <span className="min-w-0 text-[12px] leading-tight"><strong className="block truncate">{x.name}</strong><span className="text-ash">{finishLabel(x.finish)}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p.contains && (
              <div className="border-b border-carbon/15 py-5">
                <p className="label-sm mb-3 text-ash">What's inside</p>
                <ul className="space-y-2">
                  {p.contains.map((c, i) => { const q = byId(c.id)!; const s2 = shadeOf(q, c.shade); return (
                    <li key={i} className="flex items-center gap-3">
                      <Img k={q.images[0]} alt="" className="h-12 w-10 shrink-0" sizes="40px" />
                      <span className="min-w-0 flex-1 text-[14px]"><Link to={`/product/${q.id}${c.shade ? `?shade=${c.shade}` : ""}`} className="font-bold uppercase hover:underline">{q.name}</Link><span className="block text-[12px] text-ash">{q.shades.length > 1 ? `${s2.name} · ` : ""}{c.note ?? q.type}</span></span>
                      {q.shades.length > 1 && <Swatch shade={s2} size={16} />}
                    </li>
                  ); })}
                </ul>
              </div>
            )}

            {!multi && <div className="pt-5"><StockNote stock={stock} /></div>}

            <div ref={buyRef} className="mt-5 flex gap-2">
              <Qty value={qty} onChange={setQty} />
              <button type="button" className="btn btn-primary flex-1" onClick={doAdd} disabled={stock === "out"}>
                {stock === "out" ? "Sold out" : <>Add to bag — <span className="tabular">{money(p.price * qty)}</span></>}
              </button>
              <WishButton id={p.id} name={p.name} className="!size-[52px] border-[1.5px] border-carbon !bg-transparent hover:!bg-lime" />
            </div>
            {stock === "out" && <p className="meta mt-3">This shade is sold out. Choose another shade, or save {p.name} to your wishlist and we'll keep it for you.</p>}
            <ul className="mt-5 space-y-1.5 text-[13px]">
              <li className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 bg-carbon" aria-hidden />Free standard shipping on orders over $60</li>
              <li className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 bg-carbon" aria-hidden />Free returns within 30 days on unopened products</li>
              <li className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 bg-carbon" aria-hidden />Usually dispatched within 1 business day</li>
            </ul>

            <div className="mt-8">
              <Accordion defaultOpen={0} items={[
                { title: "Description", body: <><p>{p.description}</p>{p.collections.length > 0 && <p className="text-ash">Part of {p.collections.map((c, i) => { const col = COLLECTIONS.find((x) => x.id === c)!; return <span key={c}>{i ? " and " : ""}<Link to={`/collections/${c}`} className="underline underline-offset-2">{col.name}</Link></span>; })}.</p>}</> },
                { title: "Finish & texture", body: <><p><strong>{p.finishes.length ? p.finishes.map(finishLabel).join(", ") : "Clear medium"}.</strong> {p.texture}</p><p className="flex flex-wrap gap-2 pt-1">{p.finishes.map((f) => <Link key={f} to={`/shop?finish=${f}`} className="border border-carbon px-2 py-1 text-[12px] font-bold uppercase hover:bg-carbon hover:text-chalk">Shop {finishLabel(f)}</Link>)}</p></> },
                { title: "How to apply", body: <ol className="list-decimal space-y-1.5 pl-5 text-[15px] leading-relaxed">{p.howTo.map((h) => <li key={h}>{h}</li>)}</ol> },
                { title: "Ingredients", body: <><p className="text-[13px] leading-relaxed">{p.ingredients}</p><p className="text-[12px] text-ash">Ingredient lists can change. Please refer to the packaging of the product you receive for the most up-to-date list.</p></> },
                { title: "Shipping & returns", body: <><p>Standard shipping is $6, free on orders over $60 (3–5 business days). Express is $14 (1–2 business days).</p><p>Unopened products can be returned within 30 days. <Link to="/help/returns" className="underline underline-offset-2">Read the returns policy</Link>.</p></> },
              ]} />
            </div>
          </div>
        </div>
      </div>

      {looks.length > 0 && (
        <section className="on-dark bg-carbon py-14 text-chalk lg:py-20" aria-labelledby="worn-h">
          <div className="wrap">
            <p className="label mb-3 text-lime">Worn in</p>
            <h2 id="worn-h" className="display fs-m">{p.name} in the looks</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {looks.map((l) => { const it = l.items.find((x) => x.id === p.id)!; const s2 = shadeOf(p, it.shade); return (
                <Link key={l.id} to={`/looks#${l.id}`} className="zoom-hover group block">
                  <Img k={l.image} alt={`${l.name} look`} className="aspect-[3/4]" sizes="25vw" />
                  <p className="mt-3 flex items-baseline gap-2"><span className="label-sm text-chalk/60">{l.number}</span><span className="display-tight text-[22px] uppercase group-hover:text-lime">{l.name}</span></p>
                  <p className="mt-1 flex items-center gap-2 text-[13px] text-chalk/70">{p.shades.length > 1 && <Swatch shade={s2} size={12} />}{p.shades.length > 1 ? s2.name : p.name} — {it.how}</p>
                </Link>
              ); })}
            </div>
          </div>
        </section>
      )}

      <Rail kicker="Complete the mutation" title="Pairs with" items={related} />
      <Rail kicker={`More ${catLabel(p.category)}`} title="You may also like" items={similar} link={{ to: `/shop/${p.category}`, label: `Shop all ${catLabel(p.category).toLowerCase()}` }} />

      {/* sticky mobile / scrolled bar */}
      <div className={`fixed inset-x-0 bottom-0 z-30 border-t border-carbon/15 bg-chalk/95 backdrop-blur transition-transform duration-300 ${showBar ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!showBar}>
        <div className="wrap flex items-center gap-3 py-3">
          <Img k={p.images[0]} alt="" className="hidden h-12 w-10 shrink-0 sm:block" sizes="40px" />
          <div className="min-w-0 flex-1"><p className="truncate text-[14px] font-bold uppercase">{p.name}</p><p className="meta flex items-center gap-1.5 truncate">{multi && <Swatch shade={sh} size={12} />}{multi ? sh.name : p.type} · {money(p.price)}</p></div>
          <button type="button" tabIndex={showBar ? 0 : -1} className="btn btn-primary btn-sm" onClick={doAdd} disabled={stock === "out"}>{stock === "out" ? "Sold out" : "Add to bag"}</button>
          <button type="button" tabIndex={showBar ? 0 : -1} className="hidden sm:inline-flex btn btn-secondary btn-sm" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to product details"><IconArrow dir="up" size={16} /></button>
        </div>
      </div>
    </>
  );
}
