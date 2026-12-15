import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { PRODUCTS, byId, hasShadeChoice, money, money2, productStock, shadeOf, stockOf } from "../data/catalog";
import { POPULAR, search } from "../data/search";
import { BagLines, ShipBar } from "../layout";
import { DELIVERY, PROMOS, totals, useStore, type Address, type DeliveryId, type Order } from "../store";
import { Breadcrumbs, Empty, IconArrow, IconCheck, IconClose, IconSearch, Img, Mark, ProductCard, StockNote, Swatch, useTitle } from "../ui";
import { Rail } from "./parts";

/* ---------------- Search ---------------- */
export function SearchPage() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "";
  const [draft, setDraft] = useState(q);
  useTitle(q ? `Search: ${q}` : "Search");
  const res = useMemo(() => search(q), [q]);
  const alt = PRODUCTS.filter((p) => p.bestseller).slice(0, 4);
  return (
    <div className="wrap pb-20 pt-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Search" }]} />
      <form role="search" className="mt-8 flex items-center gap-3 border-b-[1.5px] border-carbon pb-3" onSubmit={(e) => { e.preventDefault(); setSp(draft.trim() ? { q: draft.trim() } : {}); }}>
        <IconSearch size={28} />
        <label htmlFor="sq" className="sr-only">Search</label>
        <input id="sq" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search products, shades, finishes" className="display-tight w-full bg-transparent text-[30px] uppercase outline-none placeholder:text-carbon/30 sm:text-[52px]" />
        {draft && <button type="button" className="grid size-11 shrink-0 place-items-center" aria-label="Clear search" onClick={() => { setDraft(""); setSp({}); }}><IconClose /></button>}
        <button className="btn btn-primary btn-sm hidden sm:inline-flex">Search</button>
      </form>
      {!q ? (
        <div className="py-10"><p className="label mb-4 text-ash">Popular searches</p><div className="flex flex-wrap gap-2">{POPULAR.map((t) => <button key={t} type="button" onClick={() => { setDraft(t); setSp({ q: t }); }} className="border-[1.5px] border-carbon px-3 py-2 text-[13px] font-semibold hover:bg-carbon hover:text-chalk">{t}</button>)}</div></div>
      ) : res.length ? (
        <>
          <p className="py-6 text-[15px]" aria-live="polite"><strong className="tabular">{res.length}</strong> {res.length === 1 ? "result" : "results"} for <strong>"{q}"</strong></p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">{res.map((p, i) => <li key={p.id}><ProductCard p={p} priority={i < 4} /></li>)}</ul>
        </>
      ) : (
        <>
          <Empty title={`Nothing for “${q}”.`} body="Try a shade name (Mercury, Lavender Haze), a finish (chrome, multichrome) or a product type (liner, palette, blush).">
            {POPULAR.slice(0, 4).map((t) => <button key={t} type="button" className="btn btn-secondary btn-sm" onClick={() => { setDraft(t); setSp({ q: t }); }}>{t}</button>)}
          </Empty>
          <Rail kicker="Try these instead" title="Bestsellers" items={alt} />
        </>
      )}
    </div>
  );
}

/* ---------------- Wishlist ---------------- */
export function Wishlist() {
  useTitle("Wishlist");
  const { s, toggleWish, add } = useStore();
  const items = s.wish.map((id) => byId(id)!).filter(Boolean);
  return (
    <div className="wrap pb-20 pt-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display fs-xl">Wishlist</h1>
        <p className="text-[15px]"><strong className="tabular">{items.length}</strong> saved</p>
      </div>
      {!s.user && items.length > 0 && <p className="meta mt-4">Saved on this device. <Link to="/account" className="underline underline-offset-2">Sign in</Link> to keep your wishlist with your account.</p>}
      {items.length === 0 ? (
        <div className="mt-10"><Empty title="Nothing saved yet." body="Tap the heart on any product to keep it here for later — shades, restocks and all.">
          <Link to="/shop/bestsellers" className="btn btn-primary">Shop bestsellers</Link><Link to="/looks" className="btn btn-secondary">Shop the look</Link>
        </Empty></div>
      ) : (
        <ul className="mt-10 divide-y divide-carbon/15 border-y border-carbon/15">
          {items.map((p) => {
            const st = productStock(p); const multi = hasShadeChoice(p);
            const first = p.shades.find((x) => (x.stock ?? "in") !== "out") ?? p.shades[0];
            return (
              <li key={p.id} className="grid grid-cols-[96px_1fr] gap-4 py-5 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-6">
                <Link to={`/product/${p.id}`}><Img k={p.images[0]} alt={p.name} className="aspect-[4/5]" sizes="120px" /></Link>
                <div className="min-w-0">
                  <Link to={`/product/${p.id}`} className="display-tight text-[22px] uppercase hover:underline">{p.name}</Link>
                  <p className="meta">{p.type} · <span className="tabular font-bold text-carbon">{money(p.price)}</span></p>
                  {multi && <div className="mt-2 flex items-center gap-1">{p.shades.map((x) => <Swatch key={x.id} shade={x} size={14} />)}<span className="meta ml-1 text-[12px]">{p.shades.length} shades</span></div>}
                  <div className="mt-2"><StockNote stock={st} /></div>
                </div>
                <div className="col-span-2 flex flex-wrap gap-2 sm:col-span-1 sm:justify-end">
                  {multi
                    ? <Link to={`/product/${p.id}`} className="btn btn-primary btn-sm">Choose shade</Link>
                    : <button type="button" className="btn btn-primary btn-sm" disabled={st === "out"} onClick={() => add(p, first.id)}>{st === "out" ? "Sold out" : "Add to bag"}</button>}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleWish(p.id)} aria-label={`Remove ${p.name} from wishlist`}>Remove</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Bag page ---------------- */
export function PromoField() {
  const { s, setPromo } = useStore();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  if (s.promo) return (
    <div className="flex items-center justify-between bg-paper px-3 py-2.5 text-[13px]">
      <span className="flex items-center gap-2"><IconCheck size={16} className="text-ok" /><strong>{s.promo}</strong> — {PROMOS[s.promo]?.label}</span>
      <button type="button" className="underline underline-offset-2" onClick={() => setPromo(null)}>Remove</button>
    </div>
  );
  const apply = () => { const c = code.trim().toUpperCase(); if (!c) { setErr("Enter a promo code."); return; } if (PROMOS[c]) { setPromo(c); setCode(""); setErr(""); } else setErr(`“${c}” isn't a valid code. Check the spelling and try again.`); };
  return (
    <div role="group" aria-labelledby="promo-l">
      <label id="promo-l" htmlFor="promo" className="label-sm mb-2 block">Promo code</label>
      <div className="flex"><input id="promo" value={code} onChange={(e) => { setCode(e.target.value); setErr(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }} className="field !h-11 flex-1 uppercase" aria-invalid={!!err} aria-describedby={err ? "promo-err" : "promo-hint"} autoComplete="off" />
        <button type="button" onClick={apply} className="btn btn-secondary btn-sm !h-11">Apply</button></div>
      {err ? <p id="promo-err" className="mt-1.5 text-[12px] font-semibold text-err">{err}</p> : <p id="promo-hint" className="meta mt-1.5 text-[12px]">New here? Try FIRSTMUTATION.</p>}
    </div>
  );
}

export function Summary({ delivery = "standard", children, showLines }: { delivery?: DeliveryId; children?: ReactNode; showLines?: boolean }) {
  const { s } = useStore();
  const t = totals(s.bag, s.promo, delivery);
  return (
    <div className="bg-paper p-5 lg:p-6">
      <h2 className="label mb-4 text-[12px]">Order summary</h2>
      {showLines && (
        <ul className="mb-5 space-y-3 border-b border-carbon/15 pb-5">
          {s.bag.map((l) => { const p = byId(l.id)!; const sh = shadeOf(p, l.shade); return (
            <li key={l.key} className="flex items-center gap-3">
              <div className="relative shrink-0"><Img k={p.images[0]} alt="" className="h-16 w-13" sizes="52px" /><span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center bg-carbon text-[10px] font-bold text-chalk tabular">{l.qty}</span></div>
              <div className="min-w-0 flex-1 text-[13px]"><p className="truncate font-bold uppercase">{p.name}</p><p className="truncate text-ash">{p.shades.length > 1 ? sh.name : p.type}</p></div>
              <span className="tabular text-[13px] font-bold">{money2(p.price * l.qty)}</span>
            </li>
          ); })}
        </ul>
      )}
      <dl className="space-y-2 text-[14px]">
        <div className="flex justify-between"><dt>Subtotal <span className="text-ash">({t.count} {t.count === 1 ? "item" : "items"})</span></dt><dd className="tabular">{money2(t.subtotal)}</dd></div>
        {t.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount ({s.promo})</dt><dd className="tabular">−{money2(t.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Shipping <span className="text-ash">({DELIVERY.find((d) => d.id === delivery)!.label})</span></dt><dd className="tabular">{t.shipping ? money2(t.shipping) : "Free"}</dd></div>
        <div className="flex justify-between border-t border-carbon/20 pt-3 text-[17px] font-extrabold"><dt>Total</dt><dd className="tabular">{money2(t.total)}</dd></div>
        <p className="text-[12px] text-ash">Prices include applicable taxes. USD.</p>
      </dl>
      {children && <div className="mt-5 space-y-4">{children}</div>}
    </div>
  );
}

export function Bag() {
  useTitle("Shopping bag");
  const { s } = useStore();
  const nav = useNavigate();
  const inBag = new Set(s.bag.map((l) => l.id));
  const recs = [...new Set(s.bag.flatMap((l) => byId(l.id)!.related))].filter((id) => !inBag.has(id)).map((id) => byId(id)!);
  return (
    <div className="pb-10">
      <div className="wrap pt-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shopping bag" }]} />
        <h1 className="display fs-xl mt-8">Your bag</h1>
      </div>
      {s.bag.length === 0 ? (
        <div className="wrap mt-10"><Empty title="Your bag is empty." body="Nothing mutated yet. Start with the Genesis palette, a chrome liner — or let the looks decide for you.">
          <Link to="/shop" className="btn btn-primary">Shop all</Link><Link to="/looks" className="btn btn-secondary">Shop the look</Link><Link to="/wishlist" className="btn btn-secondary">View wishlist</Link>
        </Empty></div>
      ) : (
        <div className="wrap mt-8 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="border-y border-carbon/15 py-4"><ShipBar /></div>
            <BagLines />
            <Link to="/shop" className="label link mt-6 inline-flex items-center gap-2"><IconArrow dir="left" size={16} /> Continue shopping</Link>
          </div>
          <div className="lg:col-span-5"><div className="lg:sticky lg:top-24">
            <Summary>
              <PromoField />
              <button type="button" className="btn btn-primary btn-block" onClick={() => nav("/checkout")}>Checkout securely <IconArrow size={16} /></button>
              <ul className="space-y-1 text-[12px] text-ash"><li>Free standard shipping over $60 · Express available</li><li>Free returns within 30 days on unopened products</li></ul>
            </Summary>
          </div></div>
        </div>
      )}
      <Rail kicker="Complete the mutation" title="Pairs well with" items={recs.length ? recs : PRODUCTS.filter((p) => p.bestseller)} />
    </div>
  );
}

/* ---------------- Checkout ---------------- */
type F = Record<string, string>;
const COUNTRIES = ["United States", "United Kingdom", "Germany", "France", "Netherlands", "Sweden", "Norway", "Spain", "Italy"];

function Field({ id, label, f, set, err, type = "text", auto, half, optional, children, hint }: { id: string; label: string; f: F; set: (k: string, v: string) => void; err: F; type?: string; auto?: string; half?: boolean; optional?: boolean; children?: ReactNode; hint?: string }) {
  return (
    <div className={half ? "col-span-2 sm:col-span-1" : "col-span-2"}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">{label}{optional ? <span className="font-normal text-ash"> (optional)</span> : ""}</label>
      {children ?? <input id={id} name={id} type={type} autoComplete={auto} value={f[id] ?? ""} onChange={(e) => set(id, e.target.value)} className="field" aria-invalid={!!err[id]} aria-describedby={err[id] ? `${id}-e` : hint ? `${id}-h` : undefined} />}
      {err[id] ? <p id={`${id}-e`} className="mt-1.5 text-[12px] font-semibold text-err">{err[id]}</p> : hint ? <p id={`${id}-h`} className="meta mt-1.5 text-[12px]">{hint}</p> : null}
    </div>
  );
}

export function Checkout() {
  useTitle("Checkout");
  const { s, placeOrder, clear, saveAddress, setPromo } = useStore();
  const nav = useNavigate();
  const saved = s.addresses[0];
  const [f, setF] = useState<F>(() => ({
    email: s.user?.email ?? "", first: saved?.first ?? s.user?.first ?? "", last: saved?.last ?? s.user?.last ?? "",
    line1: saved?.line1 ?? "", line2: saved?.line2 ?? "", city: saved?.city ?? "", region: saved?.region ?? "", zip: saved?.zip ?? "", country: saved?.country ?? "United States", phone: saved?.phone ?? "",
  }));
  const [delivery, setDelivery] = useState<DeliveryId>("standard");
  const [pay, setPay] = useState("card");
  const [billingSame, setBillingSame] = useState(true);
  const [b, setB] = useState<F>({ bfirst: "", blast: "", bline1: "", bcity: "", bzip: "" });
  const [news, setNews] = useState(false);
  const [save, setSave] = useState(!!s.user);
  const [err, setErr] = useState<F>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => { setF((x) => ({ ...x, [k]: v })); if (err[k]) setErr((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const setb = (k: string, v: string) => { setB((x) => ({ ...x, [k]: v })); if (err[k]) setErr((e) => { const n = { ...e }; delete n[k]; return n; }); };
  if (s.bag.length === 0 && !busy) return <Navigate to="/bag" replace />;
  const t = totals(s.bag, s.promo, delivery);
  const outOfStock = s.bag.filter((l) => { const p = byId(l.id)!; return stockOf(p, shadeOf(p, l.shade)) === "out"; });

  const validate = () => {
    const e: F = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email address, like name@example.com.";
    if (!f.first.trim()) e.first = "Enter your first name.";
    if (!f.last.trim()) e.last = "Enter your last name.";
    if (delivery !== "pickup") {
      if (!f.line1.trim()) e.line1 = "Enter your street address.";
      if (!f.city.trim()) e.city = "Enter your city.";
      if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(f.zip.trim())) e.zip = "Enter a valid postal code.";
    }
    if (f.phone.trim() && !/^[+()\d\s-]{7,20}$/.test(f.phone.trim())) e.phone = "Enter a valid phone number, or leave it empty.";
    if (!billingSame) {
      if (!b.bfirst.trim()) e.bfirst = "Enter the first name on the billing address.";
      if (!b.blast.trim()) e.blast = "Enter the last name on the billing address.";
      if (!b.bline1.trim()) e.bline1 = "Enter the billing street address.";
      if (!b.bcity.trim()) e.bcity = "Enter the billing city.";
      if (!b.bzip.trim()) e.bzip = "Enter the billing postal code.";
    }
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate(); setErr(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.getElementById(Object.keys(e)[0])?.focus());
      return;
    }
    if (outOfStock.length) return;
    setBusy(true);
    const address: Address = { id: `a${Date.now()}`, label: "Home", first: f.first.trim(), last: f.last.trim(), line1: f.line1.trim(), line2: f.line2.trim(), city: f.city.trim(), region: f.region.trim(), zip: f.zip.trim(), country: f.country, phone: f.phone.trim() };
    const order: Order = {
      id: `MT-${String(Math.floor(100000 + Math.random() * 900000))}`, date: new Date().toISOString(), email: f.email.trim(),
      lines: s.bag.map((l) => { const p = byId(l.id)!; const sh = shadeOf(p, l.shade); return { ...l, name: p.name, type: p.type, shadeName: p.shades.length > 1 ? sh.name : "", price: p.price, image: p.images[0] }; }),
      subtotal: t.subtotal, discount: t.discount, shipping: t.shipping, total: t.total,
      delivery: DELIVERY.find((d) => d.id === delivery)!.label, address, payment: { card: "Card", paypal: "PayPal", applepay: "Apple Pay" }[pay]!, status: "Processing",
    };
    window.setTimeout(() => {
      placeOrder(order);
      if (save && s.user && delivery !== "pickup") saveAddress(address);
      clear(); setPromo(null);
      nav(`/order/${order.id}`, { replace: true });
    }, 1100);
  };

  const Step = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
    <fieldset className="border-t-[1.5px] border-carbon pt-5">
      <legend className="sr-only">{title}</legend>
      <p className="mb-5 flex items-center gap-3"><span className="grid size-7 place-items-center bg-carbon text-[12px] font-bold text-chalk">{n}</span><span className="label text-[12px]">{title}</span></p>
      {children}
    </fieldset>
  );

  return (
    <div className="wrap pb-20 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs items={[{ label: "Bag", to: "/bag" }, { label: "Checkout" }]} />
        {!s.user && <p className="text-[13px]">Have an account? <Link to="/account?next=/checkout" className="font-semibold underline underline-offset-2">Sign in</Link> — or continue as a guest.</p>}
      </div>
      <h1 className="display mt-6 text-[clamp(44px,6vw,96px)]">Checkout</h1>
      {Object.keys(err).length > 0 && (
        <div role="alert" className="mt-6 border-l-4 border-err bg-[#fbe9e7] px-4 py-3 text-[14px]"><strong>Please check {Object.keys(err).length} {Object.keys(err).length === 1 ? "field" : "fields"}.</strong> We've highlighted what needs fixing below.</div>
      )}
      <form noValidate onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          <Step n={1} title="Contact">
            <div className="grid grid-cols-2 gap-4">
              <Field id="email" label="Email" type="email" auto="email" f={f} set={set} err={err} hint="For your order confirmation and delivery updates." />
              <label className="col-span-2 flex items-center gap-3 text-[14px]"><input type="checkbox" className="check" checked={news} onChange={(e) => setNews(e.target.checked)} />Email me about launches and restocks</label>
            </div>
          </Step>
          <Step n={2} title="Delivery">
            <div role="radiogroup" aria-label="Delivery method" className="space-y-2">
              {DELIVERY.map((d) => {
                const price = d.id === "standard" && t.freeStd ? 0 : d.price;
                return (
                  <label key={d.id} className={`flex cursor-pointer items-center gap-4 border-[1.5px] p-4 ${delivery === d.id ? "border-carbon bg-white" : "border-carbon/20 hover:border-carbon/50"}`}>
                    <input type="radio" name="delivery" className="radio" checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                    <span className="flex-1"><span className="block text-[14px] font-bold">{d.label}</span><span className="meta">{d.eta}</span></span>
                    <span className="tabular text-[14px] font-bold">{price ? money2(price) : "Free"}</span>
                  </label>
                );
              })}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <Field id="first" label="First name" auto="given-name" half f={f} set={set} err={err} />
              <Field id="last" label="Last name" auto="family-name" half f={f} set={set} err={err} />
              {delivery !== "pickup" && <>
                <Field id="line1" label="Address" auto="address-line1" f={f} set={set} err={err} />
                <Field id="line2" label="Apartment, suite, etc." auto="address-line2" optional f={f} set={set} err={err} />
                <Field id="city" label="City" auto="address-level2" half f={f} set={set} err={err} />
                <Field id="region" label="State / region" auto="address-level1" half optional f={f} set={set} err={err} />
                <Field id="zip" label="Postal code" auto="postal-code" half f={f} set={set} err={err} />
                <Field id="country" label="Country" half f={f} set={set} err={err}>
                  <select id="country" value={f.country} onChange={(e) => set("country", e.target.value)} className="field" autoComplete="country-name">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select>
                </Field>
              </>}
              <Field id="phone" label="Phone" type="tel" auto="tel" optional f={f} set={set} err={err} hint="Only used if the courier needs to reach you." />
              {s.user && delivery !== "pickup" && <label className="col-span-2 flex items-center gap-3 text-[14px]"><input type="checkbox" className="check" checked={save} onChange={(e) => setSave(e.target.checked)} />Save this address to my account</label>}
            </div>
          </Step>
          <Step n={3} title="Payment">
            <div role="radiogroup" aria-label="Payment method" className="grid gap-2 sm:grid-cols-3">
              {[["card", "Card"], ["paypal", "PayPal"], ["applepay", "Apple Pay"]].map(([id, label]) => (
                <label key={id} className={`flex cursor-pointer items-center gap-3 border-[1.5px] p-4 text-[14px] font-bold ${pay === id ? "border-carbon bg-white" : "border-carbon/20 hover:border-carbon/50"}`}>
                  <input type="radio" name="pay" className="radio" checked={pay === id} onChange={() => setPay(id)} />{label}
                </label>
              ))}
            </div>
            <div className="mt-4 flex gap-3 border border-dashed border-carbon/40 bg-white p-4 text-[13px] leading-relaxed">
              <Mark className="size-6 shrink-0" />
              <p>{pay === "card" ? "Card details are entered in a secure payment window after you place your order." : `You'll confirm with ${pay === "paypal" ? "PayPal" : "Apple Pay"} after you place your order.`} <strong>This store runs in preview mode: no payment is taken and no card details are requested or stored.</strong></p>
            </div>
            <label className="mt-6 flex items-center gap-3 text-[14px]"><input type="checkbox" className="check" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} />Billing address is the same as delivery</label>
            {!billingSame && (
              <div className="fade-in mt-4 grid grid-cols-2 gap-4">
                <Field id="bfirst" label="First name" half f={b} set={setb} err={err} auto="billing given-name" />
                <Field id="blast" label="Last name" half f={b} set={setb} err={err} auto="billing family-name" />
                <Field id="bline1" label="Address" f={b} set={setb} err={err} auto="billing address-line1" />
                <Field id="bcity" label="City" half f={b} set={setb} err={err} auto="billing address-level2" />
                <Field id="bzip" label="Postal code" half f={b} set={setb} err={err} auto="billing postal-code" />
              </div>
            )}
          </Step>
        </div>
        <div className="lg:col-span-5"><div className="lg:sticky lg:top-24">
          <Summary delivery={delivery} showLines>
            <PromoField />
            {outOfStock.length > 0 && <p role="alert" className="text-[13px] font-semibold text-err">Some items in your bag are now sold out. <Link to="/bag" className="underline">Update your bag</Link> to continue.</p>}
            <button className="btn btn-primary btn-block" disabled={busy || outOfStock.length > 0} aria-busy={busy}>
              {busy ? <><span className="size-4 animate-spin rounded-full border-2 border-chalk border-t-transparent" aria-hidden /> Placing order…</> : <>Place order — <span className="tabular">{money2(t.total)}</span></>}
            </button>
            <p className="text-[12px] text-ash">By placing your order you agree to our <Link to="/help/terms" className="underline">terms</Link> and <Link to="/help/privacy" className="underline">privacy policy</Link>.</p>
          </Summary>
        </div></div>
      </form>
    </div>
  );
}

/* ---------------- Order confirmation & detail ---------------- */
export function OrderView({ standalone = true }: { standalone?: boolean }) {
  const { id } = useParams();
  const { s } = useStore();
  const o = s.orders.find((x) => x.id === id);
  useTitle(o ? `Order ${o.id}` : "Order");
  if (!o) return (
    <div className="wrap py-16"><Empty title="Order not found." body="We couldn't find that order on this device. Orders are kept in your browser in this preview store."><Link to="/account" className="btn btn-primary">Go to account</Link></Empty></div>
  );
  const fresh = standalone && Date.now() - new Date(o.date).getTime() < 1000 * 60 * 30;
  const d = new Date(o.date);
  return (
    <div className={standalone ? "pb-16" : ""}>
      {standalone && (
        <section className="bg-lime">
          <div className="wrap py-12 lg:py-20">
            <p className="label">{fresh ? "Order confirmed" : "Order"} · {o.id}</p>
            <h1 className="display mt-4 text-[clamp(40px,8.4vw,156px)]">{fresh ? <>Mutation<br />confirmed.</> : <>Order<br />{o.id}</>}</h1>
            <p className="lede mt-6 max-w-[52ch]">{fresh ? <>Thank you, {o.address.first}. A confirmation is on its way to <strong>{o.email}</strong>. We'll email you again when your order ships.</> : <>Placed on {d.toLocaleDateString("en-US", { dateStyle: "long" })}.</>}</p>
          </div>
        </section>
      )}
      <div className={standalone ? "wrap mt-10 grid gap-10 lg:grid-cols-12" : "grid gap-8 lg:grid-cols-12"}>
        <div className="lg:col-span-7">
          <ol className="mb-8 grid grid-cols-3 border-y border-carbon/15 py-4 text-[12px] font-bold uppercase tracking-[.08em]">
            {["Confirmed", "Shipped", "Delivered"].map((x, i) => <li key={x} className={`flex items-center gap-2 ${i === 0 ? "" : "text-ash"}`}><span className={`size-2.5 ${i === 0 ? "bg-carbon" : "border border-carbon/40"}`} aria-hidden />{x}{i === 0 && <span className="sr-only"> (current)</span>}</li>)}
          </ol>
          <ul className="divide-y divide-carbon/15">
            {o.lines.map((l) => (
              <li key={l.key} className="flex items-center gap-4 py-4">
                <Img k={l.image} alt="" className="h-24 w-20 shrink-0" sizes="80px" />
                <div className="min-w-0 flex-1"><Link to={`/product/${l.id}`} className="display-tight text-[18px] uppercase hover:underline">{l.name}</Link><p className="meta">{l.type}{l.shadeName ? ` · ${l.shadeName}` : ""} · Qty {l.qty}</p></div>
                <span className="tabular font-bold">{money2(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-6 lg:col-span-5">
          <div className="bg-paper p-5">
            <dl className="space-y-2 text-[14px]">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular">{money2(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount</dt><dd className="tabular">−{money2(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Shipping ({o.delivery})</dt><dd className="tabular">{o.shipping ? money2(o.shipping) : "Free"}</dd></div>
              <div className="flex justify-between border-t border-carbon/20 pt-3 text-[17px] font-extrabold"><dt>Total</dt><dd className="tabular">{money2(o.total)}</dd></div>
            </dl>
          </div>
          <div className="grid grid-cols-2 gap-6 text-[14px]">
            <div><p className="label-sm mb-2 text-ash">{o.delivery.startsWith("Collect") ? "Collection" : "Delivering to"}</p>{o.delivery.startsWith("Collect") ? <p>MUTANT Lab<br />Brooklyn, NY</p> : <p>{o.address.first} {o.address.last}<br />{o.address.line1}{o.address.line2 ? <>, {o.address.line2}</> : null}<br />{o.address.city} {o.address.zip}<br />{o.address.country}</p>}</div>
            <div><p className="label-sm mb-2 text-ash">Payment</p><p>{o.payment}<br /><span className="text-ash">Preview — no charge made</span></p><p className="label-sm mb-2 mt-4 text-ash">Order date</p><p>{d.toLocaleDateString("en-US", { dateStyle: "medium" })}</p></div>
          </div>
          {standalone && <div className="flex flex-wrap gap-2"><Link to="/shop" className="btn btn-primary">Continue shopping</Link><Link to="/account" className="btn btn-secondary">View my orders</Link></div>}
        </div>
      </div>
    </div>
  );
}
