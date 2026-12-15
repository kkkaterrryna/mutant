import type { CollectionId } from "./catalog";

export interface LookItem { id: string; shade?: string; how: string }
export interface Look {
  id: string;
  name: string;
  number: string;
  collection: CollectionId;
  image: string;
  detail?: string;
  line: string;
  description: string;
  bg: string;
  ink: string;
  items: LookItem[];
}

export const LOOKS: Look[] = [
  {
    id: "acid-bloom", name: "Acid Bloom", number: "01", collection: "acid-theory", image: "look-acid", bg: "#D0FF36", ink: "#161616",
    line: "A floating line in toxic lime. Blush where the light hits the temples.",
    description: "Graphic but weightless: a single lime line floats above the crease and breaks out towards the temple, balanced by a sheer wash of lavender placed high and a clear, glassy mouth.",
    items: [
      { id: "override", shade: "toxic", how: "Floating crease line and wing" },
      { id: "side-effect", shade: "01-lavender-frost", how: "Lavender high on the temples" },
      { id: "glass-house", shade: "clear", how: "Wet-look lips" },
      { id: "hyperlash", shade: "acid", how: "Tips of the upper lashes" },
    ],
  },
  {
    id: "chrome-state", name: "Chrome State", number: "02", collection: "chrome-state", image: "look-chrome", bg: "#BFC3CA", ink: "#161616",
    line: "Mirror lids, metal mouth. The face as a reflective surface.",
    description: "Silver everywhere light can land: foil lids with a fine chrome line floating above, a liquid-metal lip and a single strike of chrome on the cheekbone. Cold, polished, precise.",
    items: [
      { id: "solo", shade: "mercury", how: "All over the lid, applied damp" },
      { id: "chromosome", shade: "mercury", how: "Floating line above the crease" },
      { id: "liquid-metal", shade: "silver", how: "Full chrome lip" },
      { id: "reflex", shade: "mercury", how: "One drop on the cheekbone" },
    ],
  },
  {
    id: "after-hours", name: "After Hours", number: "03", collection: "after-hours", image: "look-afterhours", bg: "#161616", ink: "#F4F3EE",
    line: "Ultraviolet smoke, black cherry lacquer. Built for low light.",
    description: "Deep colour, deliberately smoked: ultraviolet and teal blended up to the brow, violet lashes and a lacquered black-cherry mouth that looks almost black until the light finds it.",
    items: [
      { id: "night-shift", how: "4 A.M. and Strobe smoked to the brow" },
      { id: "hyperlash", shade: "ultraviolet", how: "Two coats, upper and lower" },
      { id: "outline", shade: "berry", how: "Line and fill" },
      { id: "static", shade: "black-cherry", how: "Lip colour" },
      { id: "afterglow", shade: "oil-spill", how: "Lacquer over the centre" },
    ],
  },
  {
    id: "side-effect", name: "Side Effect", number: "04", collection: "acid-theory", image: "look-sideeffect", bg: "#ff5a43", ink: "#161616",
    line: "Coral across the nose. Gloss on the lids. Blush has no rules.",
    description: "A single band of electric coral swept straight across cheeks and nose, with a slick of iridescent gloss on lids and cheekbones and a cool pink lacquer on the lips.",
    items: [
      { id: "side-effect", shade: "02-coral-volt", how: "A horizontal band across cheeks and nose" },
      { id: "fever", shade: "heatwave", how: "Pressed over the powder for intensity" },
      { id: "prism-skin", shade: "lavender-prism", how: "Lids and cheekbones" },
      { id: "afterglow", shade: "prism-pink", how: "Lips" },
    ],
  },
  {
    id: "oil-slick", name: "Oil Slick", number: "05", collection: "genesis", image: "look-oilslick", bg: "#B9A2FF", ink: "#161616",
    line: "Teal turns violet turns teal. Flakes of light on the cheekbone.",
    description: "Duochrome dragged from the lid out to the temple, pressed multichrome in the centre and a scatter of flakes that catch light on the cheekbone — a look that changes every time you move.",
    items: [
      { id: "genesis", how: "Shift and Deep Chroma on the lid" },
      { id: "shapeshift", shade: "parallel", how: "Layered over the centre of the lid" },
      { id: "flux", shade: "parallel", how: "Pressed onto the cheekbone" },
      { id: "afterglow", shade: "lavender-haze", how: "Lips" },
    ],
  },
];

export const lookById = (id: string) => LOOKS.find((l) => l.id === id);
