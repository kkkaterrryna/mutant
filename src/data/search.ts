import { CATEGORIES, COLLECTIONS, FAMILIES, FINISHES, PRODUCTS, catLabel, finishLabel, type Product } from "./catalog";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

interface Doc { p: Product; fields: [string, number][] }
const DOCS: Doc[] = PRODUCTS.map((p) => ({
  p,
  fields: [
    [norm(p.name), 10],
    [norm(p.type), 6],
    [norm(catLabel(p.category)), 5],
    [norm(p.finishes.map(finishLabel).join(" ")), 5],
    [norm(p.shades.map((s) => s.name).join(" ")), 4],
    [norm(p.shades.flatMap((s) => s.family).map((f) => FAMILIES.find((x) => x.id === f)?.label ?? f).join(" ")), 3],
    [norm(p.collections.map((c) => COLLECTIONS.find((x) => x.id === c)?.name ?? c).join(" ")), 3],
    [norm(`${p.tagline} ${p.description}`), 1],
  ],
}));

/* extra vocabulary people actually type */
const SYN: Record<string, string> = {
  eyeliner: "liner", eyeshadow: "eyeshadow shadow", shadow: "eyeshadow", lipstick: "lip", gloss: "lip lacquer wet look gloss", lipgloss: "lip lacquer gloss",
  highlight: "highlighter", glitter: "flakes shimmer", purple: "violet", lilac: "lavender violet", lime: "lime green toxic acid", green: "green lime",
  silver: "silver mercury chrome metallic", grey: "silver grey", gray: "silver grey", red: "red coral", orange: "coral", teal: "teal blue", blue: "blue teal cobalt",
  holo: "iridescent", holographic: "iridescent", gold: "gold bronze", black: "black", white: "white clear", set: "set kit", kit: "kit set", gift: "set kit",
  wet: "wet look", glossy: "wet look", metal: "metallic chrome", mirror: "chrome", shift: "multichrome duochrome", colourshift: "multichrome duochrome", colorshift: "multichrome duochrome", color: "colour",
};

export function search(q: string): Product[] {
  const nq = norm(q);
  if (!nq) return [];
  const terms = nq.split(" ").filter(Boolean);
  const scored = DOCS.map((d) => {
    let score = 0; let hitAll = true;
    for (const t of terms) {
      const alts = [t, ...(SYN[t]?.split(" ") ?? [])];
      let best = 0;
      for (const [f, w] of d.fields) {
        for (const a of alts) {
          if (!a) continue;
          if (f.split(" ").some((word) => word === a)) best = Math.max(best, w * 2);
          else if (f.split(" ").some((word) => word.startsWith(a) && a.length >= 2)) best = Math.max(best, w * 1.4);
          else if (a.length >= 4 && f.includes(a)) best = Math.max(best, w);
        }
      }
      if (!best) hitAll = false;
      score += best;
    }
    return { p: d.p, score: hitAll ? score : score * 0.25 };
  }).filter((x) => x.score > 1.5);
  return scored.sort((a, b) => b.score - a.score || a.p.featured - b.p.featured).map((x) => x.p);
}

export const POPULAR = ["Chrome liner", "Multichrome", "Lime", "Lip lacquer", "Lavender", "Blush", "Pigment", "Gift set"];

export const SUGGEST_LINKS = [
  ...CATEGORIES.map((c) => ({ label: c.label, to: `/shop/${c.id}` })),
  ...FINISHES.map((f) => ({ label: `${f.label} finish`, to: `/shop?finish=${f.id}` })),
];
