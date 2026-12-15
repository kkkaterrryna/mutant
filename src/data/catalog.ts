/* MUTANT — single source of truth for the catalogue.
   Every surface (cards, PDP, search, looks, bag, checkout, account) reads from here. */

export type Category = "eyes" | "lips" | "face" | "pigments" | "sets";
export type Finish = "matte" | "metallic" | "chrome" | "shimmer" | "multichrome" | "duochrome" | "wet-look" | "iridescent";
export type Family = "green" | "silver" | "violet" | "blue" | "pink" | "red" | "black" | "white" | "gold";
export type Stock = "in" | "low" | "out";
export type CollectionId = "genesis" | "chrome-state" | "after-hours" | "acid-theory";

export interface Shade {
  id: string;
  name: string;
  /** one colour, or two for duos / shifting finishes (rendered as a split or gradient swatch) */
  hex: string[];
  family: Family[];
  finish?: Finish;
  note: string;
  stock?: Stock;
}

export interface Pan { name: string; hex: string[]; finish: Finish }

export interface Product {
  id: string;
  name: string;
  type: string;
  category: Category;
  price: number;
  size: string;
  finishes: Finish[];
  collections: CollectionId[];
  tagline: string;
  description: string;
  texture: string;
  howTo: string[];
  ingredients: string;
  shades: Shade[];
  /** fixed contents of a palette — shown, never sold separately */
  pans?: Pan[];
  /** contents of a set */
  contains?: { id: string; shade?: string; note?: string }[];
  isNew?: boolean;
  bestseller?: boolean;
  limited?: boolean;
  added: number; // for "newest" sort (higher = newer)
  featured: number; // for "featured" sort (lower = earlier)
  related: string[];
  /** image keys in /public/img — see images.ts */
  images: string[];
}

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  { id: "eyes", label: "Eyes", blurb: "Palettes, chrome liners, toppers and colour that refuses to sit still." },
  { id: "lips", label: "Lips", blurb: "Lacquer, chrome, matte and glass. Every mouth is a statement." },
  { id: "face", label: "Face", blurb: "Blush in the wrong places. Highlight that behaves like liquid metal." },
  { id: "pigments", label: "Pigments", blurb: "Loose colour at full strength, for faces that are works in progress." },
  { id: "sets", label: "Sets", blurb: "Curated combinations. Start a mutation in one box." },
];

export const FINISHES: { id: Finish; label: string; line: string; body: string; image: string; tone: string }[] = [
  { id: "matte", label: "Matte", line: "Colour with nothing to hide.", body: "Zero reflection, full saturation. Matte flattens light so the colour does all the talking — sharp, graphic and absolute.", image: "finish-matte", tone: "#2a2a2a" },
  { id: "metallic", label: "Metallic", line: "Foil, not glitter.", body: "Fine metallic pearls laid flat for a smooth, foiled surface. Reflects like brushed metal rather than sparkle.", image: "finish-metallic", tone: "#8c8f96" },
  { id: "chrome", label: "Chrome", line: "A mirror you can wear.", body: "Our highest-reflect finish. Liquid formulas dry down to a seamless, mirror-like film that shows every move of the light.", image: "finish-chrome", tone: "#bfc3ca" },
  { id: "shimmer", label: "Shimmer", line: "Light, scattered.", body: "Soft, diffused sparkle suspended in colour. Catches light at every angle without losing the base shade.", image: "finish-shimmer", tone: "#6d5a9c" },
  { id: "multichrome", label: "Multichrome", line: "Three colours. One shade.", body: "Layered pearls that travel through several colours as you move — green to violet to gold, depending on where you stand.", image: "finish-multichrome", tone: "#3b5f4f" },
  { id: "duochrome", label: "Duochrome", line: "Two truths at once.", body: "A base colour with a contrasting flash. Head-on it is one shade; tilt your face and it becomes another.", image: "finish-duochrome", tone: "#2b5a66" },
  { id: "wet-look", label: "Wet Look", line: "Permanently just-applied.", body: "High-shine, glass-like textures that keep the fresh, slick look of a product the second it touches skin.", image: "finish-wetlook", tone: "#4a5560" },
  { id: "iridescent", label: "Iridescent", line: "Colour that floats.", body: "A translucent, oil-on-water sheen layered over skin or colour — pink, lilac and green flashes in a clear veil.", image: "finish-iridescent", tone: "#a89ac9" },
];

export const FAMILIES: { id: Family; label: string; hex: string }[] = [
  { id: "green", label: "Green & Lime", hex: "#b7e11d" },
  { id: "silver", label: "Silver & Grey", hex: "#bfc3ca" },
  { id: "violet", label: "Violet & Lavender", hex: "#8b6df0" },
  { id: "blue", label: "Blue & Teal", hex: "#2c7b8c" },
  { id: "pink", label: "Pink", hex: "#e874b3" },
  { id: "red", label: "Red & Coral", hex: "#ef4f3a" },
  { id: "black", label: "Black", hex: "#161616" },
  { id: "white", label: "White & Clear", hex: "#efeee8" },
  { id: "gold", label: "Gold & Bronze", hex: "#b88a3e" },
];

export const COLLECTIONS: { id: CollectionId; name: string; kicker: string; headline: string; body: string; accent: string; ink: string; image: string; still: string }[] = [
  { id: "genesis", name: "Genesis", kicker: "Collection 01", headline: "Multidimensional colour.", body: "The first mutation. Multichrome, duochrome and iridescent pigments that refuse a single identity — every shade becomes three when it meets light.", accent: "#B9A2FF", ink: "#161616", image: "look-oilslick", still: "col-genesis" },
  { id: "chrome-state", name: "Chrome State", kicker: "Collection 02", headline: "Liquid metal, worn.", body: "Mirror finishes for eyes, lips and skin. High-reflect formulas that turn the face into a surface — cool, polished and impossible to ignore.", accent: "#BFC3CA", ink: "#161616", image: "look-chrome", still: "col-chrome" },
  { id: "after-hours", name: "After Hours", kicker: "Collection 03", headline: "Colour for the dark.", body: "Oxblood, ink, ultraviolet and black cherry. Deeper shades built for low light, long nights and faces that only reveal themselves after midnight.", accent: "#4b2a6b", ink: "#F4F3EE", image: "look-afterhours", still: "col-afterhours" },
  { id: "acid-theory", name: "Acid Theory", kicker: "Collection 04", headline: "High impact. No apology.", body: "Toxic lime, electric coral and graphic white. Saturated colour designed to be seen from across the room — and argued about once you leave it.", accent: "#D0FF36", ink: "#161616", image: "look-acid", still: "col-acid" },
];

const s = (id: string, name: string, hex: string[], family: Family[], note: string, extra: Partial<Shade> = {}): Shade => ({ id, name, hex, family, note, ...extra });

export const PRODUCTS: Product[] = [
  {
    id: "genesis", name: "Genesis", type: "Multichrome Eyeshadow Palette", category: "eyes", price: 48, size: "9 × 1.4 g / 9 × 0.05 oz",
    finishes: ["multichrome", "duochrome", "metallic", "matte", "shimmer"], collections: ["genesis"],
    tagline: "Nine shades. Infinite versions.",
    description: "Our flagship palette: nine pressed pigments that move from acid green and liquid silver to ultraviolet, shifting teal and deep chromatic purple. Built around multichrome pearls that change colour with every angle, balanced by a matte and a metallic to anchor the look. Use them alone, stack them, or let them argue.",
    texture: "Dense, buttery pressed powders. The multichromes are best applied with a fingertip or a damp flat brush for the strongest colour travel; the matte blends out softly with a dry brush.",
    howTo: ["Prime the lid for maximum shift and wear.", "Press — don't sweep — multichrome shades on with a fingertip or damp brush.", "Use Ultraviolet or Black Mutation to define the crease or outer corner.", "Layer Lavender Static over any shade for an iridescent top note."],
    ingredients: "Synthetic Fluorphlogopite, Mica, Calcium Sodium Borosilicate, Dimethicone, Zinc Stearate, Silica, Caprylic/Capric Triglyceride, Ethylhexylglycerin. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491, CI 77499), Tin Oxide (CI 77861), Ultramarines (CI 77007), Chromium Oxide Greens (CI 77288).",
    shades: [s("standard", "Genesis", ["#a6e01e", "#5b2bb5"], ["green", "violet", "blue", "silver"], "One edition — nine fixed shades.")],
    pans: [
      { name: "Acid Signal", hex: ["#c6f22c", "#2f8f6b"], finish: "multichrome" },
      { name: "Mercury", hex: ["#d9dce1", "#8e939b"], finish: "metallic" },
      { name: "Ultraviolet", hex: ["#4b23a8"], finish: "matte" },
      { name: "Shift", hex: ["#1f8e9b", "#6a3dc9"], finish: "duochrome" },
      { name: "Deep Chroma", hex: ["#3a1466", "#1d6b5d"], finish: "multichrome" },
      { name: "Lavender Static", hex: ["#d8cbff", "#a7f0dc"], finish: "shimmer" },
      { name: "Gunmetal", hex: ["#5a5e66", "#2c2f34"], finish: "metallic" },
      { name: "Chartreuse Drift", hex: ["#d9e85a", "#c26bd9"], finish: "duochrome" },
      { name: "Black Mutation", hex: ["#141414", "#3fbf5a"], finish: "multichrome" },
    ],
    isNew: true, bestseller: true, added: 24, featured: 1,
    related: ["chromosome", "shapeshift", "flux", "alter-ego"],
    images: ["p-genesis-open", "col-genesis", "finish-multichrome", "look-oilslick"],
  },
  {
    id: "chromosome", name: "Chromosome", type: "Liquid Chrome Eyeliner", category: "eyes", price: 22, size: "3 ml / 0.1 fl oz",
    finishes: ["chrome", "duochrome"], collections: ["chrome-state"],
    tagline: "Draw with liquid metal.",
    description: "A fine-tip liquid liner that dries down to a seamless mirror finish. One stroke gives a sharp, highly reflective line; layered, it builds into solid chrome graphics. Designed for floating creases, negative space and lines that do not follow the eye.",
    texture: "Fluid, highly pigmented liquid with ultra-fine metallic particles. Sets to a flexible, smudge-resistant film in around 40 seconds.",
    howTo: ["Shake well — the chrome particles settle at rest.", "Draw in short connected strokes, keeping the brush flat for an even mirror.", "Let it set fully before layering or blinking hard.", "Remove with an oil-based cleanser."],
    ingredients: "Aqua, Acrylates Copolymer, Butylene Glycol, Aluminum Powder (CI 77000), Polyurethane-35, Glycerin, Phenoxyethanol, Ethylhexylglycerin. May contain: Iron Oxides (CI 77499), Mica, Titanium Dioxide (CI 77891).",
    shades: [
      s("mercury", "Mercury", ["#dfe2e6", "#9aa0a8"], ["silver"], "Pure mirror silver.", { finish: "chrome" }),
      s("acid-chrome", "Acid Chrome", ["#d6ff4a", "#8fbf10"], ["green"], "Toxic lime with a metal sheen.", { finish: "chrome" }),
      s("ultraviolet-chrome", "Ultraviolet Chrome", ["#9a7bff", "#4a2bb0"], ["violet"], "Violet chrome with a blue edge.", { finish: "chrome" }),
      s("oil-slick", "Oil Slick", ["#1e7f8a", "#7a3cc4"], ["blue", "violet", "black"], "Black base, teal-to-violet flash.", { finish: "duochrome", stock: "low" }),
      s("black-mirror", "Black Mirror", ["#2a2c30", "#0c0c0c"], ["black"], "Gunmetal black chrome.", { finish: "chrome", stock: "out" }),
    ],
    bestseller: true, added: 18, featured: 2,
    related: ["solo", "liquid-metal", "chrome-state-trio", "reflex"],
    images: ["p-chromosome", "finish-chrome", "look-chrome"],
  },
  {
    id: "night-shift", name: "Night Shift", type: "Deep Eyeshadow Palette", category: "eyes", price: 44, size: "6 × 1.6 g / 6 × 0.056 oz",
    finishes: ["matte", "shimmer", "metallic"], collections: ["after-hours"],
    tagline: "For after midnight.",
    description: "Six deep, wearable-to-wicked shades built for low light: oxblood, ink navy, ultraviolet, black cherry, deep teal and charcoal. Mattes to sculpt and smoke, shimmers and a metallic to catch the last light in the room.",
    texture: "Soft, high-pay-off mattes that blend without patchiness, plus fine-pearl shimmers that apply evenly with a brush or finger.",
    howTo: ["Smoke Underpass or Oxblood through the crease with a fluffy brush.", "Press Aftertaste or Strobe onto the centre of the lid.", "Run Smoke Alarm along the lower lash line for depth."],
    ingredients: "Mica, Talc-free base: Synthetic Fluorphlogopite, Zinc Stearate, Dimethicone, Octyldodecyl Stearoyl Stearate, Silica. May contain: Iron Oxides (CI 77491, CI 77492, CI 77499), Ultramarines (CI 77007), Manganese Violet (CI 77742), Titanium Dioxide (CI 77891).",
    shades: [s("standard", "Night Shift", ["#5a1424", "#1c2547"], ["red", "blue", "violet", "black"], "One edition — six fixed shades.")],
    pans: [
      { name: "Oxblood", hex: ["#5a1424"], finish: "matte" },
      { name: "Underpass", hex: ["#1c2547"], finish: "matte" },
      { name: "4 A.M.", hex: ["#3b1f78"], finish: "matte" },
      { name: "Aftertaste", hex: ["#6b1238", "#b04a7a"], finish: "shimmer" },
      { name: "Strobe", hex: ["#124e57", "#3aa3a6"], finish: "metallic" },
      { name: "Smoke Alarm", hex: ["#2b2b2e", "#6d6f75"], finish: "shimmer" },
    ],
    added: 12, featured: 9,
    related: ["static", "outline", "hyperlash", "genesis"],
    images: ["p-nightshift", "finish-shimmer", "look-afterhours"],
  },
  {
    id: "override", name: "Override", type: "Graphic Gel Liner", category: "eyes", price: 19, size: "0.35 g / 0.012 oz",
    finishes: ["matte"], collections: ["acid-theory"],
    tagline: "Opaque in one pass.",
    description: "A creamy gel pencil that glides on with full matte opacity, then locks in place. Sharpen to a fine point for precise graphics, or smudge within the first minute for a softer edge. The colours are bold enough to be the whole look.",
    texture: "Soft gel that sets to a smudge-proof matte after about 60 seconds.",
    howTo: ["Sharpen before each use for the cleanest line.", "Work quickly if you want to smudge — it sets within a minute.", "Use on the waterline, the lid or as a base for loose pigments."],
    ingredients: "Isododecane, Trimethylsiloxysilicate, Synthetic Wax, Polyethylene, Dimethicone, Tocopherol. May contain: Iron Oxides (CI 77499), Titanium Dioxide (CI 77891), Chromium Hydroxide Green (CI 77289), Ultramarines (CI 77007).",
    shades: [
      s("carbon", "Carbon", ["#141414"], ["black"], "True matte black."),
      s("toxic", "Toxic", ["#d0ff36"], ["green"], "Our signature acid lime."),
      s("riot", "Riot", ["#b9a2ff"], ["violet"], "Saturated lavender."),
      s("white-noise", "White Noise", ["#f6f6f2"], ["white"], "Opaque graphic white."),
      s("cobalt-error", "Cobalt Error", ["#1f3fd8"], ["blue"], "Electric cobalt.", { stock: "low" }),
    ],
    bestseller: true, added: 10, featured: 5,
    related: ["hyperlash", "alter-ego", "side-effect", "chromosome"],
    images: ["p-override", "finish-matte", "look-acid"],
  },
  {
    id: "shapeshift", name: "Shapeshift", type: "Duochrome Eye Topper", category: "eyes", price: 26, size: "4 ml / 0.13 fl oz",
    finishes: ["duochrome"], collections: ["genesis"],
    tagline: "Change your colour without changing your shade.",
    description: "A weightless liquid topper packed with duochrome pearls. Wear it alone for a sheer colour flip, or float it over any shadow or liner to make it shift. Dries down to a crease-resistant film with zero fallout.",
    texture: "Fluid gel that dabs on with the doe-foot and dries in under a minute.",
    howTo: ["Dab, don't swipe, onto the centre of the lid.", "Tap the edges with a fingertip to diffuse.", "Layer over Override or Night Shift for the strongest flip."],
    ingredients: "Aqua, Butylene Glycol, Calcium Aluminum Borosilicate, Glycerin, Acrylates Copolymer, Tin Oxide, Phenoxyethanol. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491).",
    shades: [
      s("parallel", "Parallel", ["#1f9aa8", "#7d42d6"], ["blue", "violet"], "Teal that flips to violet.", { finish: "duochrome" }),
      s("red-shift", "Red Shift", ["#c25a2a", "#c2287a"], ["red", "pink", "gold"], "Copper turning magenta.", { finish: "duochrome" }),
      s("ghost", "Ghost", ["#eae7f5", "#b9a2ff"], ["white", "violet"], "Clear veil with a lilac flash.", { finish: "duochrome" }),
    ],
    isNew: true, added: 23, featured: 6,
    related: ["genesis", "flux", "afterglow", "override"],
    images: ["p-shapeshift", "finish-duochrome", "look-oilslick"],
  },
  {
    id: "hyperlash", name: "Hyperlash", type: "Coloured Lengthening Mascara", category: "eyes", price: 24, size: "8 ml / 0.27 fl oz",
    finishes: ["matte"], collections: ["acid-theory", "after-hours"],
    tagline: "Lashes in colour.",
    description: "A lengthening, separating mascara in colours you can see from the other side of the room. The fine comb brush coats every lash from root to tip without clumping, so even the brightest shades look precise rather than painted.",
    texture: "Lightweight, flexible formula with a matte finish. Builds in layers without stiffness.",
    howTo: ["Wiggle at the root, then pull through to the tip.", "Let the first coat dry for 30 seconds before adding a second.", "Use the tip of the wand for lower lashes."],
    ingredients: "Aqua, Paraffin, Acacia Senegal Gum, Stearic Acid, Cera Alba, Palmitic Acid, Hydroxyethylcellulose, Phenoxyethanol. May contain: Iron Oxides (CI 77499), Ultramarines (CI 77007), Chromium Oxide Greens (CI 77288).",
    shades: [
      s("blackout", "Blackout", ["#0f0f0f"], ["black"], "Deepest black."),
      s("ultraviolet", "Ultraviolet", ["#5627c4"], ["violet"], "Saturated violet."),
      s("acid", "Acid", ["#c4f32c"], ["green"], "Lime that stays lime."),
      s("cobalt", "Cobalt", ["#2140d6"], ["blue"], "Electric blue."),
    ],
    added: 14, featured: 12,
    related: ["override", "night-shift", "genesis", "solo"],
    images: ["p-hyperlash", "finish-matte", "look-afterhours"],
  },
  {
    id: "solo", name: "Solo", type: "Metallic Single Eyeshadow", category: "eyes", price: 16, size: "1.8 g / 0.063 oz",
    finishes: ["metallic"], collections: ["chrome-state"],
    tagline: "One pan. Full foil.",
    description: "A single foil-finish shadow with the smooth, flat reflect of brushed metal. Packs on in one swipe and stays put. Five alloys, from cold mercury to lime foil.",
    texture: "Creamy pressed metallic powder. Apply dry for a satin metal, or with a damp brush for full foil.",
    howTo: ["Sweep on dry for a soft metal wash.", "Mist your brush for a high-shine foil finish.", "Pair with Chromosome in a matching shade for a tonal look."],
    ingredients: "Mica, Synthetic Fluorphlogopite, Dimethicone, Zinc Stearate, Isononyl Isononanoate, Ethylhexylglycerin. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491, CI 77499), Tin Oxide (CI 77861).",
    shades: [
      s("mercury", "Mercury", ["#d8dbe0", "#8e939b"], ["silver"], "Cold, bright silver.", { finish: "metallic" }),
      s("gunmetal", "Gunmetal", ["#62666e", "#2e3136"], ["silver", "black"], "Dark steel.", { finish: "metallic" }),
      s("rose-alloy", "Rose Alloy", ["#d9a0b2", "#9d5e74"], ["pink"], "Cool rose metal.", { finish: "metallic" }),
      s("lime-foil", "Lime Foil", ["#d7f45a", "#8fb11e"], ["green", "gold"], "Acid-yellow foil.", { finish: "metallic" }),
      s("bronze-circuit", "Bronze Circuit", ["#b88a3e", "#6d4a1c"], ["gold"], "Burnt bronze.", { finish: "metallic", stock: "out" }),
    ],
    added: 9, featured: 14,
    related: ["chromosome", "genesis", "reflex", "liquid-metal"],
    images: ["p-solo", "finish-metallic", "look-chrome"],
  },
  {
    id: "afterglow", name: "Afterglow", type: "Multidimensional Lip Lacquer", category: "lips", price: 24, size: "5 ml / 0.17 fl oz",
    finishes: ["iridescent", "wet-look"], collections: ["genesis"],
    tagline: "Glass, with a second colour inside.",
    description: "A high-shine lip lacquer suspended with iridescent pearls, so every shade carries a hidden flash: pink in a clear base, green in black, violet in lavender. Wear alone or over lip colour to turn it multidimensional.",
    texture: "Cushiony, non-sticky lacquer with a glass-like shine.",
    howTo: ["Apply from the centre of the lips outwards.", "Layer over Static or Outline to add a shifting top coat.", "Reapply as desired."],
    ingredients: "Polybutene, Hydrogenated Polyisobutene, Octyldodecanol, Silica Dimethyl Silylate, Calcium Aluminum Borosilicate, Synthetic Fluorphlogopite, Tocopherol, Aroma. May contain: Titanium Dioxide (CI 77891), Tin Oxide (CI 77861), Iron Oxides (CI 77491).",
    shades: [
      s("halo", "Halo", ["#f1f0ff", "#d7c9ff"], ["white", "violet"], "Clear with a lilac-pink flash.", { finish: "iridescent" }),
      s("prism-pink", "Prism Pink", ["#ee7fb8", "#9be4ff"], ["pink"], "Cool pink with a blue reflect.", { finish: "iridescent" }),
      s("lavender-haze", "Lavender Haze", ["#b9a2ff", "#f2b6e1"], ["violet"], "Sheer lavender, pink pearl.", { finish: "iridescent" }),
      s("oil-spill", "Oil Spill", ["#121212", "#33d18a"], ["black", "green"], "Black glass, green-violet shift.", { finish: "iridescent" }),
      s("glitch", "Glitch", ["#ff6a4a", "#ffd23f"], ["red", "gold"], "Coral with a gold flip.", { finish: "iridescent", stock: "low" }),
    ],
    bestseller: true, added: 20, featured: 3,
    related: ["liquid-metal", "glass-house", "static", "prism-skin"],
    images: ["p-afterglow", "finish-iridescent", "look-sideeffect"],
  },
  {
    id: "static", name: "Static", type: "Matte Liquid Lip", category: "lips", price: 22, size: "5 ml / 0.17 fl oz",
    finishes: ["matte"], collections: ["after-hours", "acid-theory"],
    tagline: "Flat colour, full volume.",
    description: "A weightless liquid lip that dries to a soft, blurred matte with no cracking. Saturated shades that go further than red — black cherry, ultraviolet, concrete grey and a lime that we will not apologise for.",
    texture: "Mousse-like liquid that sets matte in about a minute and stays comfortable.",
    howTo: ["Line first with Outline for a sharp edge.", "Apply one thin layer and let it set before adding a second.", "Top with Afterglow for a shifting gloss."],
    ingredients: "Isododecane, Dimethicone, Trimethylsiloxysilicate, Kaolin, Silica, Cera Alba, Tocopherol. May contain: Red 7 Lake (CI 15850), Iron Oxides (CI 77491, CI 77499), Titanium Dioxide (CI 77891), Ultramarines (CI 77007).",
    shades: [
      s("black-cherry", "Black Cherry", ["#4a0f22"], ["red", "black"], "Near-black red."),
      s("ultraviolet", "Ultraviolet", ["#4a22a8"], ["violet"], "Deep matte violet."),
      s("signal-red", "Signal Red", ["#d8231e"], ["red"], "Blue-based red."),
      s("concrete", "Concrete", ["#8d8f93"], ["silver"], "Cool mid-grey."),
      s("voltage", "Voltage", ["#ccf23a"], ["green"], "Acid lime, fully opaque.", { stock: "low" }),
    ],
    added: 11, featured: 10,
    related: ["outline", "afterglow", "night-shift", "liquid-metal"],
    images: ["p-static", "finish-matte", "look-afterhours"],
  },
  {
    id: "liquid-metal", name: "Liquid Metal", type: "Chrome Lip Topcoat", category: "lips", price: 20, size: "4 ml / 0.13 fl oz",
    finishes: ["chrome"], collections: ["chrome-state"],
    tagline: "Turn any lip to metal.",
    description: "A concentrated chrome topcoat that transforms bare lips or any lip colour into molten metal. Tap a thin layer over the centre for a reflective highlight, or cover completely for a full mirror mouth.",
    texture: "Thin, fluid topcoat that sets to a flexible chrome sheen.",
    howTo: ["Apply over a matte base for the strongest chrome.", "Tap with a fingertip to blend edges.", "Use sparingly in the centre of the lower lip for a 3D effect."],
    ingredients: "Isododecane, Polybutene, Aluminum Powder (CI 77000), Synthetic Fluorphlogopite, Silica, Tocopherol. May contain: Iron Oxides (CI 77491), Titanium Dioxide (CI 77891).",
    shades: [
      s("silver", "Silver", ["#e2e4e8", "#8f949b"], ["silver"], "Mirror silver.", { finish: "chrome" }),
      s("lime-chrome", "Lime Chrome", ["#dbff5c", "#95c516"], ["green"], "Acid chrome.", { finish: "chrome" }),
      s("violet-chrome", "Violet Chrome", ["#a68aff", "#5a35c7"], ["violet"], "Cool violet chrome.", { finish: "chrome" }),
    ],
    isNew: true, added: 22, featured: 7,
    related: ["chromosome", "static", "reflex", "afterglow"],
    images: ["p-liquidmetal", "finish-chrome", "look-chrome"],
  },
  {
    id: "outline", name: "Outline", type: "Precision Lip Liner", category: "lips", price: 16, size: "0.35 g / 0.012 oz",
    finishes: ["matte"], collections: ["after-hours"],
    tagline: "The edge is the point.",
    description: "A firm, precise lip liner that draws a clean, matte edge and holds it. Overline, outline, or fill in completely as a long-wear base.",
    texture: "Firm creamy pencil with a soft matte finish.",
    howTo: ["Start at the cupid's bow and work outwards in short strokes.", "Fill the lip completely for a base that holds gloss in place."],
    ingredients: "Hydrogenated Polyisobutene, Synthetic Wax, Octyldodecanol, Silica, Tocopherol. May contain: Iron Oxides (CI 77491, CI 77492, CI 77499), Red 7 Lake (CI 15850), Titanium Dioxide (CI 77891).",
    shades: [
      s("graphite", "Graphite", ["#3c3d41"], ["black", "silver"], "Soft charcoal."),
      s("berry", "Berry", ["#7a1c3d"], ["red", "pink"], "Deep berry."),
      s("brick", "Brick", ["#9b3b2a"], ["red"], "Burnt brick."),
      s("violet-line", "Violet Line", ["#5c2fae"], ["violet"], "Saturated violet."),
    ],
    added: 6, featured: 18,
    related: ["static", "afterglow", "glass-house", "liquid-metal"],
    images: ["p-outline", "finish-matte", "look-afterhours"],
  },
  {
    id: "glass-house", name: "Glass House", type: "Wet-Look Lip Oil", category: "lips", price: 21, size: "6 ml / 0.2 fl oz",
    finishes: ["wet-look"], collections: ["acid-theory"],
    tagline: "Permanently just applied.",
    description: "A clear-to-tinted lip oil with a liquid-glass shine. It looks wet long after you put it on, and the tints deepen slightly with the natural colour of your lips.",
    texture: "Cushioned oil, non-sticky, with a high-gloss mirror shine.",
    howTo: ["Wear alone, or over Static for a wet matte contrast.", "Reapply whenever you want the shine back at full strength."],
    ingredients: "Hydrogenated Polyisobutene, Squalane, Diisostearyl Malate, Simmondsia Chinensis (Jojoba) Seed Oil, Tocopherol, Aroma. May contain: Red 7 Lake (CI 15850), Iron Oxides (CI 77499).",
    shades: [
      s("clear", "Clear", ["#f4f3ee"], ["white"], "Pure glass."),
      s("lime-tint", "Lime Tint", ["#e5ff8a"], ["green"], "Sheer acid wash."),
      s("lavender-tint", "Lavender Tint", ["#cbb8ff"], ["violet"], "Sheer lilac."),
      s("black-glass", "Black Glass", ["#26262a"], ["black"], "Smoked black.", { stock: "low" }),
    ],
    added: 16, featured: 13,
    related: ["afterglow", "static", "prism-skin", "fever"],
    images: ["p-glasshouse", "finish-wetlook", "look-acid"],
  },
  {
    id: "side-effect", name: "Side Effect", type: "High Impact Blush Duo", category: "face", price: 32, size: "2 × 3 g / 2 × 0.1 oz",
    finishes: ["matte", "shimmer"], collections: ["acid-theory"],
    tagline: "Blush in the wrong places.",
    description: "Two pans, two attitudes: one intense matte colour and one complementary shimmer to layer, blend or wear somewhere unexpected. Across the nose, up to the temples, over the lids — the placement is your decision.",
    texture: "Ultra-fine, high-pigment powders. Build slowly — a little goes a very long way.",
    howTo: ["Tap off excess before applying; these shades are intense.", "Sweep the matte high across the cheek, nose or temples.", "Press the shimmer on top for a raised, glassy point of light."],
    ingredients: "Synthetic Fluorphlogopite, Mica, Zinc Stearate, Dimethicone, Silica, Caprylyl Glycol. May contain: Red 7 Lake (CI 15850), Iron Oxides (CI 77491), Manganese Violet (CI 77742), Titanium Dioxide (CI 77891).",
    shades: [
      s("01-lavender-frost", "01 Lavender / Frost", ["#b49cff", "#e9e6f6"], ["violet", "white"], "Matte lavender with an icy shimmer.", { finish: "matte" }),
      s("02-coral-volt", "02 Coral / Volt", ["#ff5a43", "#e8f56a"], ["red", "green"], "Electric coral with a lime shimmer.", { finish: "matte" }),
      s("03-cool-pink-chrome", "03 Cool Pink / Chrome", ["#f06aa8", "#cfd3d9"], ["pink", "silver"], "Cool pink with a silver shimmer.", { finish: "matte" }),
      s("04-orchid-acid", "04 Orchid / Acid", ["#c43fb4", "#d0ff36"], ["pink", "violet", "green"], "Deep orchid with an acid flash.", { finish: "matte", stock: "out" }),
    ],
    bestseller: true, added: 19, featured: 4,
    related: ["fever", "prism-skin", "halo", "override"],
    images: ["p-sideeffect", "finish-shimmer", "look-sideeffect"],
  },
  {
    id: "reflex", name: "Reflex", type: "Liquid Chrome Highlighter", category: "face", price: 30, size: "15 ml / 0.5 fl oz",
    finishes: ["chrome", "metallic"], collections: ["chrome-state"],
    tagline: "Highlight as hardware.",
    description: "A liquid highlighter with the density of molten metal. One drop gives a sharp, mirror-like strike on the cheekbone, brow bone or collarbone; mixed with your base it becomes an all-over metallic sheen.",
    texture: "Fluid serum-like texture that sets to a flexible metallic film.",
    howTo: ["Shake well before use.", "Place one drop on the high points and tap with a fingertip.", "Mix a drop into foundation or moisturiser for a softer glow."],
    ingredients: "Aqua, Cyclopentasiloxane, Mica, Glycerin, Butylene Glycol, Aluminum Powder (CI 77000), Phenoxyethanol. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491).",
    shades: [
      s("mercury", "Mercury", ["#e0e3e7", "#9ba1a9"], ["silver"], "Cold mirror silver.", { finish: "chrome" }),
      s("champagne-alloy", "Champagne Alloy", ["#e6d3a8", "#a7834c"], ["gold"], "Pale gold metal.", { finish: "metallic" }),
      s("lilac-chrome", "Lilac Chrome", ["#cfc2ff", "#8a74d8"], ["violet"], "Cool lavender chrome.", { finish: "chrome" }),
    ],
    added: 15, featured: 11,
    related: ["halo", "liquid-metal", "prism-skin", "chromosome"],
    images: ["p-reflex", "finish-chrome", "look-chrome"],
  },
  {
    id: "fever", name: "Fever", type: "Cream Blush Stick", category: "face", price: 26, size: "6 g / 0.21 oz",
    finishes: ["wet-look"], collections: ["acid-theory"],
    tagline: "Flushed, on purpose.",
    description: "A balmy cream blush that melts into skin with a dewy, just-applied finish. Swipe straight from the stick across cheeks, lids and lips for a flushed, monochrome look that looks lit from within.",
    texture: "Soft balm that blends with fingers and stays dewy.",
    howTo: ["Swipe two lines directly onto the skin.", "Blend with fingertips while it is still warm.", "Use on lids and lips for a single-colour face."],
    ingredients: "Caprylic/Capric Triglyceride, Polyethylene, Octyldodecanol, Euphorbia Cerifera (Candelilla) Wax, Squalane, Tocopherol. May contain: Red 7 Lake (CI 15850), Iron Oxides (CI 77491), Titanium Dioxide (CI 77891).",
    shades: [
      s("heatwave", "Heatwave", ["#ff5b45"], ["red"], "Electric coral."),
      s("pulse", "Pulse", ["#f27ab1"], ["pink"], "Cool, bright pink."),
      s("bruise", "Bruise", ["#8a4fc9"], ["violet"], "Editorial violet."),
    ],
    isNew: true, added: 21, featured: 8,
    related: ["side-effect", "prism-skin", "glass-house", "afterglow"],
    images: ["p-fever", "finish-wetlook", "look-sideeffect"],
  },
  {
    id: "prism-skin", name: "Prism Skin", type: "Iridescent Face Gloss", category: "face", price: 28, size: "15 ml / 0.5 fl oz",
    finishes: ["wet-look", "iridescent"], collections: ["genesis"],
    tagline: "Skin, but wetter.",
    description: "A clear, non-sticky gloss for lids, cheekbones and anywhere you want a slick, glassy surface. The tinted shade adds a translucent iridescent veil that flashes pink and green as you move.",
    texture: "Clear gel-gloss with a soft, non-tacky finish.",
    howTo: ["Tap a small amount onto the high points of the face.", "Use over eyeshadow for a wet-look lid — expect some movement through the day.", "Layer over Fever for a lacquered flush."],
    ingredients: "Hydrogenated Polyisobutene, Polybutene, Silica Dimethyl Silylate, Squalane, Calcium Aluminum Borosilicate, Tocopherol. May contain: Titanium Dioxide (CI 77891), Tin Oxide (CI 77861).",
    shades: [
      s("clear-prism", "Clear Prism", ["#f4f3ee", "#e3e8ef"], ["white"], "Pure clear gloss.", { finish: "wet-look" }),
      s("lavender-prism", "Lavender Prism", ["#d9ccff", "#b2f2d6"], ["violet", "white"], "Lilac veil, green flash.", { finish: "iridescent" }),
    ],
    added: 13, featured: 15,
    related: ["fever", "afterglow", "reflex", "glass-house"],
    images: ["p-prismskin", "finish-iridescent", "look-sideeffect"],
  },
  {
    id: "halo", name: "Halo", type: "Multichrome Powder Highlighter", category: "face", price: 29, size: "6 g / 0.21 oz",
    finishes: ["multichrome"], collections: ["genesis"],
    tagline: "A glow with opinions.",
    description: "A pressed highlighter that shifts across three colours as light moves over the face. Sheer on deeper skin tones as well as fair, with a smooth, glassy finish rather than glitter.",
    texture: "Silky pressed powder with ultra-fine multichrome pearls.",
    howTo: ["Sweep lightly with a fan brush for a soft shift.", "Press with a fingertip for maximum colour travel.", "Try on the lids and inner corners."],
    ingredients: "Synthetic Fluorphlogopite, Calcium Sodium Borosilicate, Dimethicone, Zinc Stearate, Ethylhexyl Palmitate, Silica. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491), Tin Oxide (CI 77861).",
    shades: [
      s("aurora", "Aurora", ["#c9f7a8", "#f3a6d8"], ["green", "pink"], "Green to pink to gold.", { finish: "multichrome" }),
      s("eclipse", "Eclipse", ["#9a7bff", "#e1c16a"], ["violet", "gold"], "Violet to gold to green.", { finish: "multichrome" }),
    ],
    added: 17, featured: 16,
    related: ["reflex", "genesis", "prism-skin", "side-effect"],
    images: ["p-halo", "finish-multichrome", "look-oilslick"],
  },
  {
    id: "fixation", name: "Fixation", type: "Setting Spray", category: "face", price: 26, size: "100 ml / 3.4 fl oz",
    finishes: ["matte"], collections: [],
    tagline: "Hold the mutation.",
    description: "A fine-mist setting spray that locks powders, pigments and creams in place with a soft, natural finish. Use it to set the face, or mist a brush to intensify shadows and loose pigments.",
    texture: "Ultra-fine, lightweight mist that dries quickly with no residue.",
    howTo: ["Hold 20–25 cm from the face and mist in an X and a T.", "Mist your brush before applying metallic or pigment shades for more intensity."],
    ingredients: "Aqua, Alcohol Denat., PVP, Glycerin, Butylene Glycol, Phenoxyethanol, Ethylhexylglycerin.",
    shades: [s("standard", "100 ml", ["#efeee8"], ["white"], "One size.")],
    added: 5, featured: 20,
    related: ["binder", "alter-ego", "genesis", "side-effect"],
    images: ["p-fixation", "finish-wetlook"],
  },
  {
    id: "alter-ego", name: "Alter Ego", type: "Loose Colour Pigment", category: "pigments", price: 18, size: "1.5 g / 0.05 oz",
    finishes: ["matte", "metallic", "multichrome", "iridescent", "shimmer"], collections: ["acid-theory", "genesis"],
    tagline: "Colour at full strength.",
    description: "Loose cosmetic pigment for eyes and face, in six shades that each have their own finish — from a flat acid lime to a liquid-silver metallic and a lavender that turns into light. Apply dry for a diffused veil or mix with Binder for opaque, graphic colour.",
    texture: "Finely milled loose powder with maximum colour pay-off.",
    howTo: ["Tap a small amount into the lid of the jar.", "Press on with a damp brush or fingertip over a tacky base.", "Mix with Binder to create a paint for liners and graphics."],
    ingredients: "Mica, Synthetic Fluorphlogopite, Calcium Sodium Borosilicate, Silica, Tin Oxide. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491, CI 77499), Chromium Oxide Greens (CI 77288), Ultramarines (CI 77007), Manganese Violet (CI 77742).",
    shades: [
      s("toxic", "Toxic", ["#d0ff36"], ["green"], "Flat acid lime.", { finish: "matte" }),
      s("mercury", "Mercury", ["#e0e3e7", "#90959d"], ["silver"], "Liquid-silver metallic.", { finish: "metallic" }),
      s("genesis", "Genesis", ["#3bbf73", "#7a3cc4"], ["green", "violet"], "Green, violet and gold shift.", { finish: "multichrome" }),
      s("phantom", "Phantom", ["#e2d8ff", "#9df0d8"], ["violet", "white"], "Iridescent lavender.", { finish: "iridescent" }),
      s("volt", "Volt", ["#e8f063", "#b8c41c"], ["green", "gold"], "Chartreuse shimmer.", { finish: "shimmer" }),
      s("blacklight", "Blacklight", ["#3a12a8"], ["violet", "blue"], "Ultraviolet matte.", { finish: "matte", stock: "low" }),
    ],
    bestseller: true, added: 8, featured: 6.5,
    related: ["binder", "flux", "override", "genesis"],
    images: ["p-alterego", "finish-multichrome", "look-acid"],
  },
  {
    id: "flux", name: "Flux", type: "Duochrome Flakes", category: "pigments", price: 20, size: "0.5 g / 0.017 oz",
    finishes: ["duochrome"], collections: ["genesis"],
    tagline: "Fragments of light.",
    description: "Thin, crushed flakes of duochrome pigment that sit on top of any base and flash a second colour as you move. Press them over the lid, scatter them across the cheekbone or use them to top a lip.",
    texture: "Loose, ultra-thin flakes. Best applied over a balm, gloss or tacky base.",
    howTo: ["Apply Prism Skin or a balm where you want the flakes to sit.", "Press flakes on with a fingertip — don't sweep.", "Remove with an oil-based cleanser."],
    ingredients: "Synthetic Fluorphlogopite, Calcium Aluminum Borosilicate, Silica, Tin Oxide. May contain: Titanium Dioxide (CI 77891), Iron Oxides (CI 77491).",
    shades: [
      s("parallel", "Parallel", ["#1f9aa8", "#7d42d6"], ["blue", "violet"], "Teal flashing violet.", { finish: "duochrome" }),
      s("solar", "Solar", ["#d9b84a", "#58c46b"], ["gold", "green"], "Gold flashing green.", { finish: "duochrome" }),
      s("cold-fire", "Cold Fire", ["#2f6bdb", "#e04a5a"], ["blue", "red"], "Blue flashing red.", { finish: "duochrome" }),
    ],
    added: 7, featured: 17,
    related: ["shapeshift", "alter-ego", "prism-skin", "genesis"],
    images: ["p-flux", "finish-duochrome", "look-oilslick"],
  },
  {
    id: "binder", name: "Binder", type: "Pigment Mixing Medium", category: "pigments", price: 16, size: "15 ml / 0.5 fl oz",
    finishes: [], collections: ["acid-theory"],
    tagline: "Turn powder into paint.",
    description: "A clear mixing medium that turns any loose pigment or pressed shadow into an opaque, long-wearing liquid. Use it to paint graphic liners, sharpen metallics or make your own custom shade.",
    texture: "Clear, lightweight liquid that dries to an invisible, flexible film.",
    howTo: ["Place one drop on the back of your hand or a palette.", "Mix in pigment until it reaches the opacity you want.", "Paint on with a fine liner brush."],
    ingredients: "Aqua, Glycerin, Acrylates Copolymer, Butylene Glycol, Phenoxyethanol, Ethylhexylglycerin.",
    shades: [s("standard", "15 ml", ["#f4f3ee"], ["white"], "One size.")],
    added: 4, featured: 21,
    related: ["alter-ego", "flux", "override", "fixation"],
    images: ["p-binder", "finish-wetlook"],
  },
  {
    id: "mutation-kit", name: "The Mutation Kit", type: "Limited Edition Makeup Set", category: "sets", price: 95, size: "4 full-size products",
    finishes: ["multichrome", "chrome", "iridescent", "matte"], collections: ["genesis", "chrome-state", "acid-theory"],
    tagline: "Everything you need to stop looking like yourself.",
    description: "Our limited edition set: four full-size essentials chosen to work together, presented in a carbon box with a chrome-foil insert. The Genesis palette, Chromosome in Mercury, Afterglow in Halo and Alter Ego in Toxic — colour, metal, shine and pigment in one move.",
    texture: "Contains four products with their own textures — see each product for details.",
    howTo: ["Start with Genesis on the lid.", "Draw a floating chrome line with Chromosome.", "Press Alter Ego Toxic as a graphic accent.", "Finish with Afterglow Halo on the lips."],
    ingredients: "See individual products for full ingredient lists.",
    shades: [s("standard", "Limited Edition", ["#d0ff36", "#bfc3ca"], ["green", "silver", "violet"], "One edition.")],
    contains: [
      { id: "genesis", note: "Full size" },
      { id: "chromosome", shade: "mercury", note: "Full size" },
      { id: "afterglow", shade: "halo", note: "Full size" },
      { id: "alter-ego", shade: "toxic", note: "Full size" },
    ],
    limited: true, isNew: true, added: 25, featured: 0,
    related: ["genesis", "chromosome", "afterglow", "alter-ego"],
    images: ["p-kit", "p-genesis-open", "look-acid"],
  },
  {
    id: "chrome-state-trio", name: "Chrome State Trio", type: "Liquid Liner Set", category: "sets", price: 48, size: "3 × 3 ml / 3 × 0.1 fl oz",
    finishes: ["chrome", "duochrome"], collections: ["chrome-state"],
    tagline: "Three metals. One line.",
    description: "Three full-size Chromosome liquid chrome liners — Mercury, Oil Slick and Black Mirror — for building layered, multi-metal graphics.",
    texture: "Fluid chrome liners that set to a mirror-like film.",
    howTo: ["Draw your base line in Black Mirror.", "Trace above it in Mercury.", "Add a floating accent in Oil Slick."],
    ingredients: "See Chromosome for the full ingredient list.",
    shades: [s("standard", "Mercury / Oil Slick / Black Mirror", ["#dfe2e6", "#1e7f8a"], ["silver", "blue", "black"], "One edition.")],
    contains: [
      { id: "chromosome", shade: "mercury" },
      { id: "chromosome", shade: "oil-slick" },
      { id: "chromosome", shade: "black-mirror" },
    ],
    added: 3, featured: 19,
    related: ["chromosome", "solo", "liquid-metal", "reflex"],
    images: ["p-trio", "finish-chrome", "look-chrome"],
  },
  {
    id: "first-mutation", name: "First Mutation", type: "Discovery Set", category: "sets", price: 38, size: "4 travel-size products",
    finishes: ["metallic", "iridescent", "matte"], collections: ["acid-theory", "genesis"],
    tagline: "A small start to a big change.",
    description: "A discovery set of four travel sizes for anyone new to MUTANT: Solo in Mercury, Afterglow in Prism Pink, Override in Toxic and Alter Ego in Phantom. Small enough to carry, strong enough to change your mind.",
    texture: "Contains four travel-size products — see each product for details.",
    howTo: ["Line with Override Toxic.", "Press Solo Mercury on the lid.", "Dust Alter Ego Phantom on the high points.", "Finish with Afterglow."],
    ingredients: "See individual products for full ingredient lists.",
    shades: [s("standard", "Discovery Set", ["#d0ff36", "#ee7fb8"], ["green", "pink", "silver"], "One edition.")],
    contains: [
      { id: "solo", shade: "mercury", note: "Travel size" },
      { id: "afterglow", shade: "prism-pink", note: "Travel size" },
      { id: "override", shade: "toxic", note: "Travel size" },
      { id: "alter-ego", shade: "phantom", note: "Travel size" },
    ],
    isNew: true, added: 22.5, featured: 22,
    related: ["mutation-kit", "override", "afterglow", "solo"],
    images: ["p-discovery", "finish-iridescent", "look-sideeffect"],
  },
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
export const shadeOf = (p: Product, shadeId?: string) => p.shades.find((x) => x.id === shadeId) ?? p.shades[0];
export const hasShadeChoice = (p: Product) => p.shades.length > 1;
export const stockOf = (p: Product, sh?: Shade): Stock => (sh ?? p.shades[0]).stock ?? "in";
export const productStock = (p: Product): Stock => {
  const st = p.shades.map((x) => x.stock ?? "in");
  if (st.every((x) => x === "out")) return "out";
  if (st.includes("in")) return "in";
  return "low";
};
export const families = (p: Product) => [...new Set(p.shades.flatMap((x) => x.family))];
export const money = (n: number) => `$${n.toFixed(n % 1 ? 2 : 0)}`;
export const money2 = (n: number) => `$${n.toFixed(2)}`;
export const finishLabel = (f: Finish) => FINISHES.find((x) => x.id === f)?.label ?? f;
export const catLabel = (c: Category) => CATEGORIES.find((x) => x.id === c)?.label ?? c;
