import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, NavLink, useNavigate, useParams, useSearchParams } from "react-router";
import { byId, money2 } from "../data/catalog";
import { useStore, type Address } from "../store";
import { Accordion, Breadcrumbs, Empty, IconArrow, Img, Mark, Reveal, Wordmark, useTitle } from "../ui";
import { OrderView } from "./Commerce";
import { Newsletter } from "./parts";

/* ---------------- Account ---------------- */
export function Account() {
  const { s } = useStore();
  useTitle(s.user ? "My account" : "Sign in");
  return s.user ? <AccountHome /> : <Auth />;
}

function Auth() {
  const { login, toast } = useStore();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [f, setF] = useState({ first: "", last: "", email: "", pw: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) x.email = "Enter a valid email address.";
    if (f.pw.length < 8) x.pw = "Password must be at least 8 characters.";
    if (mode === "up" && !f.first.trim()) x.first = "Enter your first name.";
    setErr(x);
    if (Object.keys(x).length) { requestAnimationFrame(() => document.getElementById(Object.keys(x)[0])?.focus()); return; }
    const first = mode === "up" ? f.first.trim() : f.email.split("@")[0].replace(/[^a-z]/gi, " ").trim().split(" ")[0].replace(/^./, (c) => c.toUpperCase()) || "There";
    login({ first, last: f.last.trim(), email: f.email.trim() });
    toast({ title: mode === "up" ? `Welcome to MUTANT, ${first}.` : `Welcome back, ${first}.` });
    nav(sp.get("next") ?? "/account", { replace: true });
  };
  const inp = (id: keyof typeof f, label: string, type = "text", auto?: string, hint?: string) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">{label}</label>
      <input id={id} type={type} autoComplete={auto} value={f[id]} onChange={(e) => { setF({ ...f, [id]: e.target.value }); setErr((x) => ({ ...x, [id]: "" })); }} className="field" aria-invalid={!!err[id]} aria-describedby={err[id] ? `${id}-e` : hint ? `${id}-h` : undefined} />
      {err[id] ? <p id={`${id}-e`} className="mt-1.5 text-[12px] font-semibold text-err">{err[id]}</p> : hint ? <p id={`${id}-h`} className="meta mt-1.5 text-[12px]">{hint}</p> : null}
    </div>
  );
  return (
    <div className="grid min-h-[80vh] lg:grid-cols-2">
      <div className="relative hidden lg:block"><Img k="about-profile" alt="" className="absolute inset-0" sizes="50vw" /><div className="absolute bottom-0 left-0 p-10 text-chalk"><Wordmark className="text-[64px]" /><p className="mt-3 max-w-[30ch] text-[15px]">Order history, saved addresses and your wishlist — in one place.</p></div></div>
      <div className="wrap flex flex-col justify-center py-14 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <div className="flex border-b-[1.5px] border-carbon" role="tablist" aria-label="Account">
            {(["in", "up"] as const).map((m) => <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setErr({}); }} className={`label flex-1 py-3 text-[12px] ${mode === m ? "bg-carbon text-chalk" : "hover:bg-paper"}`}>{m === "in" ? "Sign in" : "Create account"}</button>)}
          </div>
          <h1 className="display mt-8 text-[48px]">{mode === "in" ? "Welcome back." : "Join MUTANT."}</h1>
          <p className="meta mt-2 text-[14px]">{mode === "in" ? "Sign in to see your orders and saved addresses." : "Save addresses, track orders and keep your wishlist across visits."}</p>
          <form noValidate onSubmit={submit} className="mt-8 space-y-4">
            {mode === "up" && <div className="grid grid-cols-2 gap-3">{inp("first", "First name", "text", "given-name")}{inp("last", "Last name", "text", "family-name")}</div>}
            {inp("email", "Email", "email", "email")}
            {inp("pw", "Password", "password", mode === "in" ? "current-password" : "new-password", mode === "up" ? "At least 8 characters." : undefined)}
            <button className="btn btn-primary btn-block">{mode === "in" ? "Sign in" : "Create account"}</button>
            <p className="text-[12px] text-ash">Preview account: details stay in this browser only and are never sent anywhere.</p>
          </form>
          <div className="mt-8 border-t border-carbon/15 pt-6"><p className="text-[14px]">Just want to buy something?</p><Link to="/checkout" className="label link mt-2 inline-flex items-center gap-2">Checkout as a guest <IconArrow size={16} /></Link></div>
        </div>
      </div>
    </div>
  );
}

function AccountHome() {
  const { s, logout, saveAddress, removeAddress } = useStore();
  const { tab = "overview", order } = useParams();
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  const [a, setA] = useState<Partial<Address>>({ country: "United States", label: "Home" });
  const [aerr, setAerr] = useState("");
  if (order) return (
    <div className="wrap pb-20 pt-8">
      <Breadcrumbs items={[{ label: "Account", to: "/account" }, { label: "Orders", to: "/account/orders" }, { label: order }]} />
      <h1 className="display mt-8 text-[clamp(40px,6vw,88px)]">Order {order}</h1>
      <div className="mt-8"><OrderView standalone={false} /></div>
    </div>
  );
  const tabs = [["overview", "Overview"], ["orders", "Orders"], ["addresses", "Addresses"], ["wishlist", "Wishlist"]];
  if (tab === "wishlist") return <Navigate to="/wishlist" replace />;
  const Orders = ({ limit }: { limit?: number }) => s.orders.length === 0
    ? <Empty title="No orders yet." body="When you place an order it will appear here, with its status and details."><Link to="/shop" className="btn btn-primary">Start shopping</Link></Empty>
    : (
      <ul className="divide-y divide-carbon/15 border-y border-carbon/15">
        {s.orders.slice(0, limit).map((o) => (
          <li key={o.id}><Link to={`/account/orders/${o.id}`} className="flex flex-wrap items-center gap-4 py-4 hover:bg-paper sm:flex-nowrap">
            <div className="flex -space-x-4">{o.lines.slice(0, 3).map((l) => <Img key={l.key} k={l.image} alt="" className="h-16 w-13 border-2 border-chalk" sizes="52px" />)}</div>
            <div className="min-w-0 flex-1"><p className="font-bold">{o.id}</p><p className="meta">{new Date(o.date).toLocaleDateString("en-US", { dateStyle: "medium" })} · {o.lines.reduce((n, l) => n + l.qty, 0)} items</p></div>
            <span className="label-sm bg-lime px-2 py-1">{o.status}</span>
            <span className="tabular w-20 text-right font-bold">{money2(o.total)}</span>
            <IconArrow size={18} />
          </Link></li>
        ))}
      </ul>
    );
  const submitAddr = (e: FormEvent) => {
    e.preventDefault();
    if (!a.first?.trim() || !a.last?.trim() || !a.line1?.trim() || !a.city?.trim() || !a.zip?.trim()) { setAerr("Fill in name, street, city and postal code."); return; }
    saveAddress({ id: `a${Date.now()}`, label: a.label || "Home", first: a.first!, last: a.last!, line1: a.line1!, line2: a.line2, city: a.city!, region: a.region, zip: a.zip!, country: a.country || "United States" });
    setAdding(false); setA({ country: "United States", label: "Home" }); setAerr("");
  };
  const fi = (k: keyof Address, label: string, auto?: string, half?: boolean) => (
    <div className={half ? "" : "col-span-2"}><label htmlFor={`a-${k}`} className="mb-1.5 block text-[13px] font-semibold">{label}</label><input id={`a-${k}`} autoComplete={auto} className="field" value={(a[k] as string) ?? ""} onChange={(e) => setA({ ...a, [k]: e.target.value })} /></div>
  );
  return (
    <div className="wrap pb-20 pt-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Account" }]} />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display fs-xl">Hi, {s.user!.first}.</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => { logout(); nav("/"); }}>Sign out</button>
      </div>
      <nav aria-label="Account" className="mt-8 flex gap-1 overflow-x-auto border-b-[1.5px] border-carbon no-scrollbar">
        {tabs.map(([id, label]) => <NavLink key={id} end to={id === "overview" ? "/account" : `/account/${id}`} className={() => `label shrink-0 px-4 py-3 text-[12px] ${tab === id ? "bg-carbon text-chalk" : "hover:bg-paper"}`}>{label}{id === "orders" ? ` (${s.orders.length})` : id === "wishlist" ? ` (${s.wish.length})` : ""}</NavLink>)}
      </nav>
      <div className="mt-10">
        {tab === "overview" && (
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8"><h2 className="label mb-4 text-[12px]">Recent orders</h2><Orders limit={3} /></div>
            <div className="space-y-4 lg:col-span-4">
              <div className="bg-paper p-5"><p className="label-sm text-ash">Profile</p><p className="mt-2 text-[16px] font-bold">{s.user!.first} {s.user!.last}</p><p className="meta">{s.user!.email}</p></div>
              <Link to="/wishlist" className="flex items-center justify-between bg-lav p-5"><span><span className="label-sm block">Wishlist</span><span className="display-tight text-[28px]">{s.wish.length} saved</span></span><IconArrow /></Link>
              <Link to="/account/addresses" className="flex items-center justify-between bg-paper p-5"><span><span className="label-sm block text-ash">Addresses</span><span className="display-tight text-[28px]">{s.addresses.length} saved</span></span><IconArrow /></Link>
            </div>
          </div>
        )}
        {tab === "orders" && <Orders />}
        {tab === "addresses" && (
          <div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {s.addresses.map((x) => (
                <div key={x.id} className="border-[1.5px] border-carbon p-5 text-[14px]">
                  <p className="label-sm mb-2">{x.label}</p><p>{x.first} {x.last}<br />{x.line1}{x.line2 ? `, ${x.line2}` : ""}<br />{x.city}{x.region ? `, ${x.region}` : ""} {x.zip}<br />{x.country}</p>
                  <button type="button" className="mt-4 text-[13px] font-semibold underline underline-offset-2 hover:text-err" onClick={() => removeAddress(x.id)}>Remove</button>
                </div>
              ))}
              {!adding && <button type="button" onClick={() => setAdding(true)} className="grid min-h-40 place-items-center border-[1.5px] border-dashed border-carbon/40 p-5 text-[14px] font-bold hover:border-carbon">+ Add an address</button>}
            </div>
            {adding && (
              <form noValidate onSubmit={submitAddr} className="fade-in mt-8 max-w-[640px] border-t-[1.5px] border-carbon pt-6">
                <div className="grid grid-cols-2 gap-4">
                  {fi("label", "Label (e.g. Home, Studio)", undefined, true)}<div />
                  {fi("first", "First name", "given-name", true)}{fi("last", "Last name", "family-name", true)}
                  {fi("line1", "Address", "address-line1")}{fi("city", "City", "address-level2", true)}{fi("zip", "Postal code", "postal-code", true)}
                </div>
                {aerr && <p role="alert" className="mt-3 text-[13px] font-semibold text-err">{aerr}</p>}
                <div className="mt-5 flex gap-2"><button className="btn btn-primary btn-sm">Save address</button><button type="button" className="btn btn-secondary btn-sm" onClick={() => setAdding(false)}>Cancel</button></div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- About ---------------- */
export function About() {
  useTitle("About");
  return (
    <>
      <section className="on-dark relative overflow-hidden bg-carbon text-chalk">
        <div className="wrap pb-16 pt-10 lg:pb-24">
          <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About" }]} />
          <h1 className="display mt-10 text-[clamp(52px,12vw,220px)]">No<br /><span className="text-lime">default</span><br />face.</h1>
          <div className="grid-12 mt-12 gap-y-8">
            <p className="lede col-span-12 text-chalk/80 md:col-span-6 lg:col-span-5">MUTANT is an independent colour cosmetics brand for people who treat makeup as a medium — for artistry, transformation and identity, not correction.</p>
            <div className="relative col-span-12 aspect-[3/4] md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9 lg:-mt-64">
              <Img k="about-profile" alt="Profile portrait with a single lavender graphic line from eye to ear" className="absolute inset-0" sizes="33vw" eager />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="wrap grid-12 gap-y-10">
          <p className="label col-span-12 lg:col-span-3">01 — Philosophy</p>
          <Reveal className="col-span-12 lg:col-span-9">
            <p className="display-tight text-[clamp(30px,4vw,64px)] uppercase">Makeup was never meant to fix you. <span className="text-ash">It was meant to change you — for an hour, a night, or as long as you decide.</span></p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-carbon/15 py-16 lg:py-24">
        <div className="wrap grid-12 gap-y-10">
          <div className="relative col-span-12 aspect-[4/5] md:col-span-6 lg:col-span-5"><Img k="about-backstage" alt="A makeup artist pressing acid lime pigment onto a lid with a fingertip" className="absolute inset-0" sizes="45vw" /></div>
          <div className="col-span-12 md:col-span-6 lg:col-span-6 lg:col-start-7">
            <p className="label">02 — Colour as experiment</p>
            <h2 className="display fs-m mt-4">Colour outside<br />the lines.</h2>
            <div className="prose-m mt-6 max-w-[52ch] text-[16px]">
              <p>We start with effects, not trends. A multichrome that moves through three colours. A liner that dries to a mirror. A blush intense enough to be worn across the nose. Every formula is developed to behave in a specific, visible way — and then given a shade range that pushes past the expected.</p>
              <p>That is why we classify every product by finish. Matte, metallic, chrome, shimmer, multichrome, duochrome, wet look and iridescent are not marketing words to us; they are the way you choose how light will meet your face.</p>
            </div>
            <Link to="/finish" className="btn btn-primary mt-8">Explore the finishes</Link>
          </div>
        </div>
      </section>

      <section className="bg-lav py-16 lg:py-24">
        <div className="wrap">
          <p className="label">03 — What we refuse</p>
          <ul className="mt-8 divide-y-[1.5px] divide-carbon border-y-[1.5px] border-carbon">
            {[["Correction", "We don't sell the idea that your face is a problem."], ["Default shades", "No “universal” nude, no one-size version of beauty."], ["Permission", "No rules about where blush goes, or who wears lime."], ["Sameness", "If it looks like everything else, we don't make it."]].map(([t, b], i) => (
              <li key={t} className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline">
                <span className="label-sm md:col-span-1">0{i + 1}</span>
                <span className="display md:col-span-5 text-[clamp(32px,4.4vw,72px)] line-through decoration-[0.06em]">{t}</span>
                <span className="text-[16px] md:col-span-6">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 lg:py-28">
        <div className="wrap">
          <p className="label">04 — The universe</p>
          <h2 className="display fs-l mt-4">Different textures.<br />Infinite versions of you.</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            {["look-acid", "look-chrome", "look-afterhours", "look-sideeffect"].map((k, i) => <Img key={k} k={k} alt="" className={`aspect-[3/4] ${i % 2 ? "md:translate-y-10" : ""}`} sizes="25vw" />)}
          </div>
          <div className="mt-20 grid gap-8 border-t-[1.5px] border-carbon pt-8 md:grid-cols-3">
            {[["Independent", "Founded and run by makeup artists and designers. No parent company deciding what colour you should wear."], ["Made to be used", "Formulas are developed for high pigment, real wear and layering — tested by artists backstage before they reach you."], ["Designed as objects", "Carbon black, chrome and a single acid label. Packaging made to be kept on display, not hidden in a drawer."]].map(([t, b]) => (
              <div key={t}><Mark className="size-8" /><p className="mt-4 text-[18px] font-extrabold uppercase">{t}</p><p className="mt-2 text-[15px] leading-relaxed text-ash">{b}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="on-dark bg-carbon py-16 text-chalk lg:py-24">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <p className="display text-[clamp(36px,7vw,124px)]">Create without<br /><span className="text-lime">permission.</span></p>
          <div className="flex flex-wrap gap-2"><Link to="/shop" className="btn btn-lime">Shop all</Link><Link to="/looks" className="btn btn-ghost-light">Shop the look</Link></div>
        </div>
      </section>
      <Newsletter />
    </>
  );
}

/* ---------------- Help pages ---------------- */
const HELP: Record<string, { title: string; body: ReactNode }> = {
  contact: { title: "Contact", body: <ContactBody /> },
  faq: {
    title: "FAQ", body: (
      <Accordion items={[
        { title: "Is MUTANT suitable for sensitive eyes?", body: <p>Our eye products are formulated for use around the eyes, but everyone's skin is different. Check the ingredient list on each product page, patch test new products and stop using anything that causes irritation.</p> },
        { title: "Can I use loose pigments on the lips?", body: <p>Not all pigments are suitable for lips. Each product page lists where a product is intended to be used — follow that guidance, and use our lip products for the mouth.</p> },
        { title: "How do I get the strongest multichrome shift?", body: <p>Press the shade on with a fingertip or a damp flat brush over a primer or tacky base. Sweeping with a dry fluffy brush diffuses the pearls and softens the shift.</p> },
        { title: "How do I remove chrome liner and flakes?", body: <p>Use an oil-based cleanser or micellar oil. Hold a soaked pad on the area for a few seconds before wiping gently.</p> },
        { title: "Can I change or cancel my order?", body: <p>Contact us within one hour of placing your order and we'll do our best. After that, orders are usually already being packed.</p> },
        { title: "Do you restock sold-out shades?", body: <p>Most shades are restocked. Save the product to your wishlist and subscribe to our newsletter to hear when it is back. Limited editions are not restocked.</p> },
      ]} />
    ),
  },
  shipping: {
    title: "Shipping & delivery", body: (
      <div className="prose-m max-w-[64ch]">
        <table className="mb-8 w-full border-collapse text-left text-[14px]">
          <thead><tr className="border-b-[1.5px] border-carbon"><th className="py-2 pr-4">Method</th><th className="py-2 pr-4">Time</th><th className="py-2">Cost</th></tr></thead>
          <tbody className="divide-y divide-carbon/15">
            <tr><td className="py-3 pr-4 font-bold">Standard</td><td className="py-3 pr-4">3–5 business days</td><td className="py-3">$6 · free over $60</td></tr>
            <tr><td className="py-3 pr-4 font-bold">Express</td><td className="py-3 pr-4">1–2 business days</td><td className="py-3">$14</td></tr>
            <tr><td className="py-3 pr-4 font-bold">Collect — MUTANT Lab, Brooklyn</td><td className="py-3 pr-4">Ready in 24 hours</td><td className="py-3">Free</td></tr>
          </tbody>
        </table>
        <p>Orders placed before 1 pm ET on business days usually leave our studio the same day. You will receive a tracking link by email as soon as your parcel ships.</p>
        <p>We ship to the United States, the United Kingdom and the European Union. International delivery times vary by destination; duties and taxes for orders outside the US are shown before you pay.</p>
      </div>
    ),
  },
  returns: {
    title: "Returns", body: (
      <div className="prose-m max-w-[64ch]">
        <p>Changed your mind? Return unopened, unused products within 30 days of delivery for a full refund to your original payment method. Returns are free within the US.</p>
        <p>For hygiene reasons we can't accept opened products unless they arrived damaged or faulty. If something isn't right, contact us within 14 days with your order number and a photo and we'll replace it.</p>
        <p>Refunds are processed within 5 business days of your return reaching us. Limited editions follow the same policy while stock lasts.</p>
      </div>
    ),
  },
  privacy: {
    title: "Privacy policy", body: (
      <div className="prose-m max-w-[64ch]">
        <p>We collect only the information needed to process your order, deliver it and — if you choose — send you our newsletter. We never sell your data.</p>
        <p>In this preview store, everything you enter (bag, wishlist, account and orders) is stored only in your own browser using local storage. Nothing is transmitted to a server, and you can clear it at any time by clearing your browser data.</p>
        <p>We use only essential cookies and local storage needed for the store to work. No advertising trackers are used.</p>
      </div>
    ),
  },
  terms: {
    title: "Terms & conditions", body: (
      <div className="prose-m max-w-[64ch]">
        <p>All prices are in US dollars and include applicable taxes. We reserve the right to correct pricing errors and to limit quantities.</p>
        <p>Product colours shown on screen are as close as possible to the real product, but may vary with your display, lighting and skin tone. Swatches marked "digital swatch" are illustrations.</p>
        <p>Orders are subject to availability. If an item becomes unavailable after you order, we will refund it in full.</p>
      </div>
    ),
  },
};

function ContactBody() {
  const [f, setF] = useState({ name: "", email: "", topic: "Order", order: "", msg: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  if (sent) return <div role="status" className="flex max-w-[60ch] items-start gap-4 border-t-[1.5px] border-carbon pt-6"><Mark className="size-10 shrink-0" /><div><p className="text-[18px] font-bold">Message received.</p><p className="mt-1 text-[15px] text-ash">Thanks, {f.name.split(" ")[0]}. We reply within one business day, Monday to Friday.</p></div></div>;
  const submit = (e: FormEvent) => {
    e.preventDefault(); const x: Record<string, string> = {};
    if (!f.name.trim()) x.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) x.email = "Enter a valid email address.";
    if (f.msg.trim().length < 10) x.msg = "Tell us a little more (at least 10 characters).";
    setErr(x); if (Object.keys(x).length) { document.getElementById(Object.keys(x)[0])?.focus(); return; }
    setSent(true);
  };
  const lab = (id: string, t: string) => <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold">{t}</label>;
  const e = (id: string) => err[id] && <p id={`${id}-e`} className="mt-1.5 text-[12px] font-semibold text-err">{err[id]}</p>;
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-6 text-[15px] lg:col-span-4">
        <div><p className="label-sm text-ash">Email</p><p className="mt-1 font-bold">hello@mutant.example</p></div>
        <div><p className="label-sm text-ash">Hours</p><p className="mt-1">Monday – Friday, 9 am – 6 pm ET</p></div>
        <div><p className="label-sm text-ash">Studio</p><p className="mt-1">MUTANT Lab<br />Brooklyn, NY</p></div>
        <p className="text-ash">Questions about an order? Have your order number ready — it starts with MT-.</p>
      </div>
      <form noValidate onSubmit={submit} className="grid grid-cols-2 gap-4 lg:col-span-8">
        <div className="col-span-2 sm:col-span-1">{lab("name", "Name")}<input id="name" autoComplete="name" className="field" value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} aria-invalid={!!err.name} aria-describedby={err.name ? "name-e" : undefined} />{e("name")}</div>
        <div className="col-span-2 sm:col-span-1">{lab("email", "Email")}<input id="email" type="email" autoComplete="email" className="field" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} aria-invalid={!!err.email} aria-describedby={err.email ? "email-e" : undefined} />{e("email")}</div>
        <div className="col-span-2 sm:col-span-1">{lab("topic", "Topic")}<select id="topic" className="field" value={f.topic} onChange={(x) => setF({ ...f, topic: x.target.value })}>{["Order", "Product question", "Returns", "Press & collaborations", "Something else"].map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="col-span-2 sm:col-span-1">{lab("order", "Order number (optional)")}<input id="order" className="field" value={f.order} onChange={(x) => setF({ ...f, order: x.target.value })} placeholder="MT-" /></div>
        <div className="col-span-2">{lab("msg", "Message")}<textarea id="msg" rows={6} className="field" value={f.msg} onChange={(x) => setF({ ...f, msg: x.target.value })} aria-invalid={!!err.msg} aria-describedby={err.msg ? "msg-e" : undefined} />{e("msg")}</div>
        <div className="col-span-2"><button className="btn btn-primary">Send message</button></div>
      </form>
    </div>
  );
}

export function Help() {
  const { page = "faq" } = useParams();
  const h = HELP[page];
  useTitle(h?.title ?? "Help");
  if (!h) return <Navigate to="/help/faq" replace />;
  return (
    <div className="wrap pb-20 pt-8">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Help", to: "/help/faq" }, { label: h.title }]} />
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <nav aria-label="Help" className="lg:col-span-3">
          <ul className="flex flex-wrap gap-2 lg:sticky lg:top-28 lg:block lg:space-y-1">
            {Object.entries(HELP).map(([k, v]) => <li key={k}><NavLink to={`/help/${k}`} className={({ isActive }) => `block px-3 py-2 text-[14px] font-semibold ${isActive ? "bg-carbon text-chalk" : "hover:bg-paper"} max-lg:border max-lg:border-carbon/20`}>{v.title}</NavLink></li>)}
          </ul>
        </nav>
        <div className="lg:col-span-9">
          <h1 className="display mb-10 text-[clamp(44px,6.5vw,104px)]">{h.title}</h1>
          {h.body}
        </div>
      </div>
    </div>
  );
}

export function NotFound() {
  useTitle("Page not found");
  const p = byId("genesis")!;
  return (
    <div className="wrap py-16">
      <p className="label text-ash">Error 404</p>
      <h1 className="display mt-4 text-[clamp(48px,11vw,200px)]">This page<br />mutated<br /><span className="text-ash">away.</span></h1>
      <div className="mt-10 flex flex-wrap gap-2"><Link to="/" className="btn btn-primary">Back to home</Link><Link to="/shop" className="btn btn-secondary">Shop all</Link><Link to={`/product/${p.id}`} className="btn btn-secondary">See Genesis</Link></div>
    </div>
  );
}
