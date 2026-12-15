import { useEffect, useId, useRef, useState, type ReactNode, type SVGProps } from "react";
import { Link } from "react-router";
import { IMAGES } from "./data/images.gen";
import { FINISHES, finishLabel, hasShadeChoice, money, productStock, shadeOf, stockOf, type Product, type Shade, type Stock } from "./data/catalog";
import { useStore } from "./store";

/* ---------- images ---------- */
export const imgUrl = (key: string, size: "l" | "s" = "l") => `${import.meta.env.BASE_URL}img/${key}-${size}.webp`;
export function Img({ k, alt, className = "", sizes = "(min-width: 1024px) 50vw, 100vw", eager, pos, imgClass = "" }:
  { k: string; alt: string; className?: string; sizes?: string; eager?: boolean; pos?: string; imgClass?: string }) {
  const dim = IMAGES[k];
  const [loaded, setLoaded] = useState(false);
  if (!dim) return <div className={`ph ${className}`} role="img" aria-label={alt} />;
  return (
    <div className={`${/(^|\s)(absolute|fixed)(\s|$)/.test(className) ? "" : "relative"} overflow-hidden ph ${className}`}>
      <img
        src={imgUrl(k)} srcSet={`${imgUrl(k, "s")} ${Math.round((dim[0] * 700) / Math.max(dim[0], dim[1]))}w, ${imgUrl(k)} ${dim[0]}w`} sizes={sizes} alt={alt}
        width={dim[0]} height={dim[1]} loading={eager ? "eager" : "lazy"} decoding="async"
        onLoad={() => setLoaded(true)}
        className={`main absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${imgClass}`}
        style={pos ? { objectPosition: pos } : undefined}
      />
    </div>
  );
}

/* ---------- brand ---------- */
export function Wordmark({ className = "", reg = true }: { className?: string; reg?: boolean }) {
  return (
    <span className={`display inline-flex items-start leading-none tracking-[-0.04em] ${className}`} aria-label="MUTANT">
      <span aria-hidden>MUTAN</span>
      <span aria-hidden className="inline-block rotate-180">T</span>
      {reg && <span aria-hidden className="ml-[0.06em] mt-[0.05em] text-[0.26em] font-bold tracking-normal">®</span>}
    </span>
  );
}
/** compact mark: the inverted T in a square */
export function Mark({ className = "", bg = "#D0FF36", fg = "#161616" }: { className?: string; bg?: string; fg?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" fill={bg} />
      <rect x="14" y="7" width="4.4" height="15" fill={fg} />
      <rect x="7" y="21" width="18.4" height="4.4" fill={fg} />
    </svg>
  );
}

/* ---------- icons ---------- */
type IP = SVGProps<SVGSVGElement> & { size?: number };
const I = ({ size = 20, children, ...p }: IP & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square" aria-hidden {...p}>{children}</svg>
);
export const IconSearch = (p: IP) => <I {...p}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></I>;
export const IconHeart = ({ filled, ...p }: IP & { filled?: boolean }) => <I {...p} fill={filled ? "currentColor" : "none"}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" /></I>;
export const IconBag = (p: IP) => <I {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></I>;
export const IconUser = (p: IP) => <I {...p}><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" /></I>;
export const IconClose = (p: IP) => <I {...p}><path d="m5.5 5.5 13 13M18.5 5.5l-13 13" /></I>;
export const IconMenu = (p: IP) => <I {...p}><path d="M3.5 7.5h17M3.5 16.5h17" /></I>;
export const IconArrow = ({ dir = "right", ...p }: IP & { dir?: "right" | "left" | "up" | "down" | "ne" }) => {
  const r = { right: 0, down: 90, left: 180, up: 270, ne: -45 }[dir];
  return <I {...p} style={{ transform: `rotate(${r}deg)`, ...p.style }}><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" /></I>;
};
export const IconPlus = (p: IP) => <I {...p}><path d="M12 5v14M5 12h14" /></I>;
export const IconMinus = (p: IP) => <I {...p}><path d="M5 12h14" /></I>;
export const IconCheck = (p: IP) => <I {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></I>;
export const IconFilter = (p: IP) => <I {...p}><path d="M4 7h16M7 12h10M10 17h4" /></I>;

/* ---------- reveal on scroll ---------- */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!("IntersectionObserver" in window)) { el.classList.add("in"); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    el.querySelectorAll(".reveal,.reveal-img").forEach((n) => io.observe(n));
    if (el.matches(".reveal,.reveal-img")) io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
export function Reveal({ children, className = "", as: As = "div", delay = 0 }: { children: ReactNode; className?: string; as?: "div" | "section" | "li"; delay?: number }) {
  const ref = useReveal<HTMLDivElement>();
  return <As ref={ref as never} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>{children}</As>;
}

/* ---------- swatches ---------- */
export function swatchBg(hex: string[]) {
  return hex.length > 1 ? `linear-gradient(135deg, ${hex[0]} 0%, ${hex[0]} 38%, ${hex[1]} 100%)` : hex[0];
}
export function Swatch({ shade, size = 22, className = "" }: { shade: { hex: string[] }; size?: number; className?: string }) {
  return <span className={`sw ${className}`} style={{ width: size, height: size, background: swatchBg(shade.hex) }} aria-hidden />;
}

export function ShadePicker({ p, value, onChange, size = 30 }: { p: Product; value: string; onChange: (id: string) => void; size?: number }) {
  const label = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = Math.max(0, p.shades.findIndex((s) => s.id === value));
  const move = (d: number) => { const n = (idx + d + p.shades.length) % p.shades.length; onChange(p.shades[n].id); refs.current[n]?.focus(); };
  return (
    <div role="radiogroup" aria-labelledby={label} className="flex flex-wrap gap-1.5"
      onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(1); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(-1); } }}>
      <span id={label} className="sr-only">Shade</span>
      {p.shades.map((s, i) => {
        const out = (s.stock ?? "in") === "out";
        return (
          <button key={s.id} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={s.id === value} tabIndex={s.id === value ? 0 : -1}
            aria-label={`${s.name}${out ? " — sold out" : s.stock === "low" ? " — low stock" : ""}`} title={s.name}
            data-out={out} className="sw-btn" onClick={() => onChange(s.id)}>
            <Swatch shade={s} size={size} />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- small atoms ---------- */
export function StockNote({ stock, className = "" }: { stock: Stock; className?: string }) {
  if (stock === "in") return <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold text-ok ${className}`}><span className="size-1.5 rounded-full bg-ok" aria-hidden />In stock</span>;
  if (stock === "low") return <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#8a5a00] ${className}`}><span className="size-1.5 rounded-full bg-[#d38b00]" aria-hidden />Low stock</span>;
  return <span className={`inline-flex items-center gap-1.5 text-[12px] font-semibold text-err ${className}`}><span className="size-1.5 rounded-full border border-err" aria-hidden />Sold out</span>;
}

export function Badge({ children, tone = "lime" }: { children: ReactNode; tone?: "lime" | "carbon" | "lav" | "chalk" }) {
  const c = { lime: "bg-lime text-carbon", carbon: "bg-carbon text-chalk", lav: "bg-lav text-carbon", chalk: "bg-chalk text-carbon" }[tone];
  return <span className={`label-sm inline-block px-2 py-1 ${c}`}>{children}</span>;
}
export const badgesOf = (p: Product) => [p.limited && { t: "Limited", tone: "carbon" as const }, p.isNew && { t: "New", tone: "lime" as const }, p.bestseller && { t: "Bestseller", tone: "chalk" as const }].filter(Boolean) as { t: string; tone: "lime" | "carbon" | "chalk" }[];

export function Qty({ value, onChange, min = 1, max = 10, label = "Quantity", small }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label?: string; small?: boolean }) {
  const h = small ? "h-10" : "h-[52px]";
  return (
    <div className={`inline-flex ${h} items-stretch border-[1.5px] border-carbon`} role="group" aria-label={label}>
      <button type="button" className="grid w-10 place-items-center hover:bg-paper disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity"><IconMinus size={16} /></button>
      <output className="tabular grid w-9 place-items-center text-[14px] font-bold" aria-live="polite" aria-label={`${label}: ${value}`}>{value}</output>
      <button type="button" className="grid w-10 place-items-center hover:bg-paper disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity"><IconPlus size={16} /></button>
    </div>
  );
}

export function Accordion({ items, defaultOpen = -1 }: { items: { title: string; body: ReactNode }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen);
  const base = useId();
  return (
    <div className="border-t border-carbon/15">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <div key={it.title} className="border-b border-carbon/15">
            <h3>
              <button type="button" id={`${base}-h${i}`} aria-controls={`${base}-p${i}`} aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[14px] font-bold uppercase tracking-[.08em]">
                {it.title}
                <span className={`transition-transform duration-300 ${on ? "rotate-45" : ""}`}><IconPlus size={18} /></span>
              </button>
            </h3>
            <div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-h${i}`} hidden={!on} className="pb-6 pr-6 prose-m">{it.body}</div>
          </div>
        );
      })}
    </div>
  );
}

export function WishButton({ id, name, className = "", tone = "dark" }: { id: string; name: string; className?: string; tone?: "dark" | "light" }) {
  const { wished, toggleWish } = useStore();
  const on = wished(id);
  const [pop, setPop] = useState(0);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(id); setPop((n) => n + 1); }}
      className={`grid size-10 place-items-center transition-colors ${tone === "dark" ? "bg-chalk/85 text-carbon hover:bg-lime" : "text-chalk hover:text-lime"} ${className}`}>
      <span key={pop} className={pop ? "inline-block animate-[heart_.45s_ease]" : ""}><IconHeart filled={on} size={19} /></span>
      <style>{"@keyframes heart{40%{transform:scale(1.35)}}"}</style>
    </button>
  );
}

export const Price = ({ n, className = "" }: { n: number; className?: string }) => <span className={`tabular font-bold ${className}`}>{money(n)}</span>;

/* ---------- product card ---------- */
export function ProductCard({ p, priority, look, sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" }: { p: Product; priority?: boolean; look?: string; sizes?: string }) {
  const { add } = useStore();
  const [picking, setPicking] = useState(false);
  const [shade, setShade] = useState<string | null>(null);
  const first = p.shades.find((s) => (s.stock ?? "in") !== "out") ?? p.shades[0];
  const hover = look ?? p.images[2] ?? p.images[1];
  const stock = productStock(p);
  const multi = hasShadeChoice(p);
  const shown = multi ? p.shades.slice(0, 6) : [];
  const href = `/product/${p.id}`;
  const finishes = p.finishes.slice(0, 2).map(finishLabel).join(" · ");
  return (
    <article className="group relative flex flex-col">
      <Link to={href} className="zoom-hover relative block aspect-[4/5] overflow-hidden bg-[#ebeae4]" aria-label={`${p.name}, ${p.type}, ${money(p.price)}`}>
        <Img k={p.images[0]} alt={`${p.name} ${p.type} packshot`} className="absolute inset-0" sizes={sizes} eager={priority} />
        {hover && (
          <Img k={hover} alt="" className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-md:hidden" sizes={sizes} />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
          {badgesOf(p).slice(0, 2).map((b) => <Badge key={b.t} tone={b.tone}>{b.t}</Badge>)}
        </div>
      </Link>
      <WishButton id={p.id} name={p.name} className="absolute right-2 top-2" />

      {/* quick add */}
      <div className="absolute inset-x-0 top-0 aspect-[4/5] pointer-events-none">
        <div className="absolute inset-x-2 bottom-2 pointer-events-auto md:translate-y-2 md:opacity-0 md:transition-all md:duration-300 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          {picking && multi ? (
            <div className="drop bg-chalk p-3 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)]" role="dialog" aria-label={`Choose a shade of ${p.name}`}>
              <div className="mb-2 flex items-center justify-between"><span className="label-sm">{shade ? shadeOf(p, shade).name : "Choose shade"}</span>
                <button type="button" className="p-1" aria-label="Close shade picker" onClick={() => { setPicking(false); setShade(null); }}><IconClose size={16} /></button></div>
              <ShadePicker p={p} value={shade ?? ""} onChange={setShade} size={24} />
              <button type="button" className="btn btn-primary btn-sm btn-block mt-3" disabled={!shade || stockOf(p, shadeOf(p, shade ?? undefined)) === "out"}
                onClick={() => { if (shade && add(p, shade)) { setPicking(false); setShade(null); } }}>
                {shade && stockOf(p, shadeOf(p, shade)) === "out" ? "Sold out" : "Add to bag"}
              </button>
            </div>
          ) : (
            <button type="button" disabled={stock === "out"} className="btn btn-primary btn-sm btn-block max-md:hidden"
              onClick={() => (multi ? setPicking(true) : add(p, first.id))}>
              {stock === "out" ? "Sold out" : multi ? "Quick add" : `Add to bag — ${money(p.price)}`}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h3 className="display-tight text-[14px] uppercase sm:text-[17px] xl:text-[19px]"><Link to={href} className="hover:underline decoration-2 underline-offset-4">{p.name}</Link></h3>
          <p className="meta mt-0.5 truncate">{p.type}</p>
        </div>
        <Price n={p.price} className="text-[15px]" />
      </div>
      <div className="mt-2.5 flex min-h-6 items-center justify-between gap-2">
        {multi ? (
          <div className="flex items-center gap-1" aria-label={`${p.shades.length} shades`}>
            {shown.map((s: Shade) => <Swatch key={s.id} shade={s} size={14} />)}
            {p.shades.length > shown.length && <span className="meta ml-0.5 text-[11px]">+{p.shades.length - shown.length}</span>}
            <span className="meta ml-1.5 whitespace-nowrap text-[11px] max-sm:hidden">{p.shades.length} shades</span>
          </div>
        ) : <span className="meta text-[11px]">{p.pans ? `${p.pans.length} fixed shades` : p.contains ? `${p.contains.length} products` : p.size}</span>}
        {stock !== "in" ? <StockNote stock={stock} /> : <span className="meta truncate text-[11px] max-sm:hidden">{finishes}</span>}
      </div>
      {/* mobile quick add */}
      <button type="button" disabled={stock === "out"} onClick={() => (multi ? setPicking(true) : add(p, first.id))}
        className="btn btn-secondary btn-sm mt-3 md:hidden" aria-label={multi ? `Quick add ${p.name}` : `Add ${p.name} to bag`}>
        {stock === "out" ? "Sold out" : multi ? "Quick add" : "Add to bag"}
      </button>
    </article>
  );
}

export function SectionHead({ kicker, title, link, className = "", dark }: { kicker?: string; title: ReactNode; link?: { to: string; label: string }; className?: string; dark?: boolean }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 ${className}`}>
      <div className="min-w-0 max-w-full">
        {kicker && <p className={`label mb-3 ${dark ? "text-chalk/70" : "text-ash"}`}>{kicker}</p>}
        <h2 className="display fs-l">{title}</h2>
      </div>
      {link && <Link to={link.to} className="label link inline-flex items-center gap-2">{link.label} <IconArrow size={16} /></Link>}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="label-sm text-ash">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {it.to ? <Link to={it.to} className="link-rev hover:text-carbon">{it.label}</Link> : <span aria-current="page" className="text-carbon">{it.label}</span>}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Empty({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-5 border-t-[1.5px] border-carbon py-16">
      <Mark className="size-12" />
      <h2 className="display fs-m max-w-[14ch]">{title}</h2>
      <p className="lede max-w-[46ch] text-ash">{body}</p>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export const finishImage = (f: string) => FINISHES.find((x) => x.id === f)?.image ?? "finish-matte";

export function useTitle(t: string) {
  useEffect(() => { document.title = t ? `${t} — MUTANT®` : "MUTANT® — Beauty is a mutation."; }, [t]);
}
