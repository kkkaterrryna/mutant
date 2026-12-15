import { useState } from "react";
import { Link } from "react-router";
import { COLLECTIONS, FINISHES, PRODUCTS, byId, money, shadeOf } from "../data/catalog";
import { LOOKS } from "../data/looks";
import { useStore } from "../store";
import { IconArrow, Img, ProductCard, Reveal, SectionHead, Swatch, useReveal, useTitle } from "../ui";
import { Newsletter } from "./parts";

export default function Home() {
  useTitle("");
  return (
    <>
      <Hero />
      <Launch />
      <Bestsellers />
      <FinishDiscovery />
      <Manifesto />
      <LookTeaser />
      <ChromeState />
      <Journal />
      <Newsletter />
    </>
  );
}

function Hero() {
  return (
    <section className="on-dark relative overflow-hidden bg-carbon text-chalk" aria-labelledby="hero-h">
      <div className="relative lg:min-h-[max(640px,calc(100svh-108px-53px))]">
        {/* image */}
        <div className="relative h-[64svh] min-h-[400px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[52%]">
          <Img k="hero" alt="Extreme close-up: a double wing of toxic lime liner over a mirror-chrome lid" className="absolute inset-0" eager sizes="(min-width:1024px) 52vw, 100vw" pos="50% 38%" />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/0 to-carbon/0 lg:bg-gradient-to-r lg:from-carbon lg:via-carbon/0 lg:to-carbon/0" aria-hidden />
          <p className="label-sm absolute right-4 top-4 bg-lime px-2 py-1 text-carbon lg:right-6 lg:top-6">Campaign 01 — Genesis</p>
        </div>
        {/* type */}
        <div className="wrap relative z-10 -mt-[22svh] flex flex-col pb-10 lg:mt-0 lg:min-h-[inherit] lg:justify-between lg:pb-12 lg:pt-14">
          <p className="label hidden whitespace-nowrap text-chalk/70 lg:block">Independent colour cosmetics<br />Multichrome · Chrome · Pigment</p>
          <div>
            <h1 id="hero-h" className="display fs-mega">
              <span className="block overflow-hidden pb-[0.04em]"><span className="rise block"><span style={{ animationDelay: "60ms" }}>Beauty</span></span></span>
              <span className="block overflow-hidden pb-[0.04em]"><span className="rise block"><span style={{ animationDelay: "160ms" }}>is a</span></span></span>
              <span className="block overflow-hidden pb-[0.04em] text-lime"><span className="rise block"><span style={{ animationDelay: "260ms" }}>mutation.</span></span></span>
            </h1>
            <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mt-10 lg:max-w-[46%]">
              <p className="lede max-w-[26rem] text-chalk/85">Experimental colour for faces that refuse a default setting. Multichrome, liquid chrome and pigment built for artistry — not correction.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link to="/shop" className="btn btn-lime">Shop all <IconArrow size={16} /></Link>
              <Link to="/finish" className="btn btn-ghost-light">Find your finish</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-chalk/15">
        <ul className="wrap grid grid-cols-2 text-[12px] font-semibold text-chalk/75 md:grid-cols-4">
          {["Multichrome · Duochrome · Chrome", "24 products, 60+ shades", "Free shipping over $60", "Free 30-day returns"].map((t, i) => (
            <li key={t} className={`py-4 ${i % 2 ? "pl-4" : ""} ${i > 0 ? "md:border-l md:border-chalk/15 md:pl-6" : ""} ${i > 1 ? "max-md:border-t max-md:border-chalk/15" : ""}`}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Launch() {
  const p = byId("genesis")!;
  const { add } = useStore();
  const [pan, setPan] = useState(0);
  const ref = useReveal<HTMLElement>();
  const pans = p.pans!;
  return (
    <section ref={ref} className="relative overflow-hidden py-20 lg:py-32" aria-labelledby="launch-h">
      <div className="wrap">
        <div className="grid-12 items-end">
          <p className="label col-span-12 mb-6 text-ash lg:col-span-3 lg:mb-0">New arrival<br /><span className="text-carbon">Multichrome Eyeshadow Palette</span></p>
          <h2 id="launch-h" className="display reveal col-span-12 text-[clamp(50px,10.4vw,190px)] leading-[.82] lg:col-span-9 lg:text-right">Genesis</h2>
        </div>
        <div className="grid-12 mt-10 gap-y-10 lg:mt-14">
          <div className="reveal-img relative col-span-12 aspect-[4/5] md:col-span-7 lg:col-span-6">
            <Img k="p-genesis-open" alt="Genesis palette open, nine multichrome pans" className="absolute inset-0" sizes="(min-width:1024px) 50vw, 100vw" />
          </div>
          <div className="col-span-12 flex flex-col md:col-span-5 lg:col-span-5 lg:col-start-8">
            <p className="display-tight fs-s max-w-[18ch] uppercase">Nine shades. Infinite versions.</p>
            <p className="lede mt-5 max-w-[44ch] text-ash">Acid green into liquid silver, ultraviolet into shifting teal and deep chromatic purple. Every pan changes as you move — no two angles show the same face.</p>
            <div className="mt-8 border-t-[1.5px] border-carbon pt-5">
              <p className="label mb-4">Inside the palette — hover or tap a pan</p>
              <div className="grid grid-cols-9 gap-1.5" role="list">
                {pans.map((x, i) => (
                  <button key={x.name} type="button" role="listitem" aria-label={`${x.name}, ${x.finish}`} onMouseEnter={() => setPan(i)} onFocus={() => setPan(i)} onClick={() => setPan(i)}
                    className={`aspect-square border-[1.5px] transition-transform duration-300 ${pan === i ? "-translate-y-1 border-carbon" : "border-transparent"}`} style={{ background: x.hex.length > 1 ? `linear-gradient(135deg, ${x.hex[0]}, ${x.hex[1]})` : x.hex[0] }} />
                ))}
              </div>
              <p className="mt-4 flex items-baseline justify-between gap-4" aria-live="polite"><span className="display-tight text-[22px] uppercase">{pans[pan].name}</span><span className="label-sm text-ash">{pans[pan].finish}</span></p>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
              <button type="button" className="btn btn-primary" onClick={() => add(p, undefined, 1, { open: true })}>Add to bag — {money(p.price)}</button>
              <Link to="/product/genesis" className="btn btn-secondary">Discover Genesis</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Bestsellers() {
  const items = PRODUCTS.filter((p) => p.bestseller).sort((a, b) => a.featured - b.featured).slice(0, 4);
  return (
    <section className="border-t border-carbon/15 py-16 lg:py-24" aria-labelledby="best-h">
      <div className="wrap">
        <SectionHead kicker="Most worn" title={<span id="best-h">Bestsellers</span>} link={{ to: "/shop/bestsellers", label: "Shop all bestsellers" }} />
        <div className="no-scrollbar snap-x-m -mx-[clamp(16px,3vw,48px)] mt-10 flex gap-4 overflow-x-auto px-[clamp(16px,3vw,48px)] md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0">
          {items.map((p) => <div key={p.id} className="w-[72vw] shrink-0 sm:w-[44vw] md:w-auto"><ProductCard p={p} /></div>)}
        </div>
      </div>
    </section>
  );
}

function FinishDiscovery() {
  const [i, setI] = useState(4);
  const f = FINISHES[i];
  return (
    <section className="on-dark bg-carbon py-16 text-chalk lg:py-28" aria-labelledby="finish-h">
      <div className="wrap">
        <div className="grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-5">
            <p className="label mb-4 text-lime">Shop by finish</p>
            <h2 id="finish-h" className="display fs-l">Choose how<br />light behaves.</h2>
            <p className="lede mt-6 max-w-[40ch] text-chalk/70">Every MUTANT product is classified by finish — so you can shop the effect, not just the colour.</p>
            <ul className="mt-10 border-t border-chalk/20" onMouseLeave={() => undefined}>
              {FINISHES.map((x, n) => (
                <li key={x.id} className="border-b border-chalk/20">
                  <Link to={`/shop?finish=${x.id}`} onMouseEnter={() => setI(n)} onFocus={() => setI(n)}
                    className={`group flex items-center justify-between gap-4 py-3 transition-colors ${n === i ? "text-lime" : "text-chalk"}`}>
                    <span className="display-tight whitespace-nowrap text-[clamp(24px,2.6vw,40px)] uppercase">{x.label}</span>
                    <span className="flex items-center gap-3 text-[13px] text-chalk/60"><span className="hidden xl:inline">{x.line}</span><IconArrow size={18} className={n === i ? "text-lime" : ""} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 hidden lg:col-span-6 lg:col-start-7 lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-square">
                {FINISHES.map((x, n) => <Img key={x.id} k={x.image} alt={`${x.label} texture macro`} className={`absolute inset-0 transition-opacity duration-500 ${n === i ? "opacity-100" : "opacity-0"}`} sizes="50vw" />)}
                <p className="label-sm absolute bottom-4 left-4 bg-carbon px-2 py-1 text-chalk">{String(i + 1).padStart(2, "0")} / {f.label}</p>
              </div>
              <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-chalk/75">{f.body}</p>
            </div>
          </div>
          <div className="no-scrollbar snap-x-m col-span-12 -mx-[clamp(16px,3vw,48px)] flex gap-3 overflow-x-auto px-[clamp(16px,3vw,48px)] lg:hidden">
            {FINISHES.map((x) => (
              <Link key={x.id} to={`/shop?finish=${x.id}`} className="w-[58vw] shrink-0 sm:w-[34vw]"><Img k={x.image} alt={`${x.label} texture`} className="aspect-square" sizes="60vw" /><p className="mt-2 text-[14px] font-bold uppercase">{x.label}</p><p className="text-[12px] text-chalk/60">{x.line}</p></Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Manifesto() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} className="grain relative overflow-hidden bg-lime py-20 lg:py-32" aria-labelledby="man-h">
      <div className="wrap relative">
        <p className="label mb-8">Manifesto</p>
        <h2 id="man-h" className="display reveal text-[clamp(40px,8vw,150px)]">Your face.<br /><span className="ml-[8vw] inline-block">Your rules.</span></h2>
        <div className="grid-12 mt-14 gap-y-8 lg:mt-20">
          <p className="reveal col-span-12 text-[clamp(20px,1.9vw,30px)] font-semibold leading-[1.25] tracking-[-0.01em] md:col-span-8 lg:col-span-6 lg:col-start-4">
            Makeup was never meant to fix you. It is a medium — like paint, like light, like clothing — and every face is a different canvas. We make colour that does not ask permission, finishes that change while you wear them, and tools for the versions of you that do not exist yet.
          </p>
          <div className="col-span-12 flex flex-wrap gap-3 md:col-span-4 lg:col-span-3 md:items-end md:justify-end">
            <Link to="/about" className="btn btn-primary">Read the manifesto</Link>
          </div>
        </div>
        <ul className="mt-16 grid grid-cols-2 gap-px border-t-[1.5px] border-carbon pt-6 text-[13px] font-bold uppercase tracking-[.08em] md:grid-cols-4">
          {["Create without permission", "Colour outside the lines", "Wear the unexpected", "Infinite versions of you"].map((t, i) => <li key={t} className="flex gap-3"><span className="text-carbon/50">0{i + 1}</span>{t}</li>)}
        </ul>
      </div>
    </section>
  );
}

function LookTeaser() {
  const [a, setA] = useState(0);
  const looks = LOOKS.slice(0, 3);
  const l = looks[a];
  const { addMany } = useStore();
  return (
    <section className="py-16 lg:py-28" aria-labelledby="look-h">
      <div className="wrap">
        <SectionHead kicker="Shop the look" title={<span id="look-h">Three faces.<br />Zero rules.</span>} link={{ to: "/looks", label: "All five looks" }} />
        <div className="mt-10 flex gap-2" role="tablist" aria-label="Looks">
          {looks.map((x, n) => (
            <button key={x.id} type="button" role="tab" aria-selected={n === a} aria-controls="look-panel" onClick={() => setA(n)}
              className={`border-[1.5px] border-carbon px-4 py-2.5 text-[12px] font-bold uppercase tracking-[.1em] ${n === a ? "bg-carbon text-chalk" : "hover:bg-paper"}`}>{x.number} {x.name}</button>
          ))}
        </div>
        <div id="look-panel" role="tabpanel" key={l.id} className="fade-in mt-6 grid-12 gap-y-8">
          <div className="relative col-span-12 aspect-[4/5] md:col-span-6 lg:col-span-5">
            <Img k={l.image} alt={`${l.name}: ${l.line}`} className="absolute inset-0" sizes="(min-width:768px) 45vw, 100vw" />
            <span className="label-sm absolute left-3 top-3 px-2 py-1" style={{ background: l.bg, color: l.ink }}>Look {l.number}</span>
          </div>
          <div className="col-span-12 flex flex-col md:col-span-6 lg:col-span-6 lg:col-start-7">
            <h3 className="display fs-m">{l.name}</h3>
            <p className="lede mt-4 max-w-[46ch] text-ash">{l.description}</p>
            <ul className="mt-8 divide-y divide-carbon/12 border-y border-carbon/12">
              {l.items.map((it) => { const p = byId(it.id)!; const sh = shadeOf(p, it.shade); return (
                <li key={it.id + it.shade} className="flex items-center gap-4 py-3">
                  <Img k={p.images[0]} alt={p.name} className="h-16 w-13 shrink-0" sizes="60px" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${p.id}${it.shade ? `?shade=${it.shade}` : ""}`} className="block text-[14px] font-bold uppercase hover:underline">{p.name}</Link>
                    <p className="meta flex items-center gap-1.5 truncate">{p.shades.length > 1 && <Swatch shade={sh} size={12} />}{p.shades.length > 1 ? sh.name : p.type} — {it.how}</p>
                  </div>
                  <span className="tabular text-[14px] font-bold">{money(p.price)}</span>
                </li>
              ); })}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => addMany(l.items)}>Add the look — {money(l.items.reduce((s, it) => s + byId(it.id)!.price, 0))}</button>
              <Link to={`/looks#${l.id}`} className="btn btn-secondary">Customise shades</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChromeState() {
  const c = COLLECTIONS.find((x) => x.id === "chrome-state")!;
  const items = PRODUCTS.filter((p) => p.collections.includes("chrome-state")).slice(0, 4);
  return (
    <section className="bg-chrome py-16 lg:py-28" aria-labelledby="chrome-h">
      <div className="wrap">
        <div className="grid-12 gap-y-8">
          <div className="relative col-span-12 aspect-[3/4] lg:col-span-4 lg:row-span-2">
            <Img k="look-chrome" alt="Chrome State: mirror-silver lids and liquid metal lips" className="absolute inset-0" sizes="(min-width:1024px) 33vw, 100vw" />
          </div>
          <div className="col-span-12 lg:col-span-8">
            <p className="label">{c.kicker} — Featured collection</p>
            <h2 id="chrome-h" className="display mt-4 text-[clamp(48px,8.2vw,150px)]">Chrome<br />State</h2>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
              <p className="lede max-w-[44ch]">{c.body}</p>
              <Link to="/collections/chrome-state" className="btn btn-primary">Shop Chrome State</Link>
            </div>
          </div>
          <div className="col-span-12 grid grid-cols-2 gap-4 md:grid-cols-4 lg:col-span-8 lg:gap-6">
            {items.map((p) => <ProductCard key={p.id} p={p} sizes="(min-width:1024px) 16vw, 45vw" />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function Journal() {
  const posts = [
    { k: "about-backstage", kicker: "Technique", t: "Pigment, pressed — not swept.", b: "Why loose colour looks strongest when you treat it like paint, and how Binder turns it into a liner.", to: "/product/alter-ego" },
    { k: "look-oilslick", kicker: "Look 05", t: "Teal turns violet turns teal.", b: "Building a duochrome eye that changes every time you move, from palette to flakes.", to: "/looks#oil-slick" },
    { k: "about-profile", kicker: "Line study", t: "Draw the line somewhere else.", b: "Floating liners, open lines and graphics that ignore the shape of the eye.", to: "/product/override" },
  ];
  return (
    <section className="py-16 lg:py-28" aria-labelledby="journal-h">
      <div className="wrap">
        <SectionHead kicker="Inspiration" title={<span id="journal-h">Mutation notes</span>} />
        <div className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-3">
          {posts.map((x, n) => (
            <Reveal key={x.t} delay={n * 90}>
              <Link to={x.to} className="zoom-hover group block">
                <Img k={x.k} alt="" className={n === 1 ? "aspect-[4/5] md:mt-16" : "aspect-[4/5]"} sizes="(min-width:768px) 33vw, 100vw" />
                <p className="label-sm mt-4 text-ash">{x.kicker}</p>
                <h3 className="display-tight mt-2 text-[26px] uppercase group-hover:underline decoration-2 underline-offset-4">{x.t}</h3>
                <p className="meta mt-2 max-w-[40ch] text-[14px]">{x.b}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
