/* =========================================================
   La-Dih-Dah catalog — ONE source of truth.
   The website AND the checkout server both read this file,
   so a price changed here changes everywhere.
   ========================================================= */

// strength: 1 = Soft, 2 = Medium, 3 = Strong. seasonal: shows a "Limited" tag.
export const SCENTS = {
  winterscape: { name: "Winterscape",     strength: 3, note: "The world goes quiet. Crisp, wintry and fresh — the hush after the first snowfall." },
  amber:       { name: "Sensual Amber",   strength: 3, note: "Stay awhile. Rich, warm and enveloping. Our warmest scent." },
  driftwood:   { name: "Amber & Driftwood", strength: 1, note: "Slow days by the water. A soft, barely-there warmth. Made for small spaces and fragrance-sensitive homes — it sets a mood rather than filling a room. Love a strong throw? Choose Sensual Amber." },
  pumpkin:     { name: "Pumpkin Caramel", strength: 0, seasonal: true, note: "Sweater weather. Limited seasonal release — creamy pumpkin, warm spice and caramelized sugar. Available while this batch lasts." }
};

export const VESSELS = { clear: "Clear", black: "Black", frosted: "Frosted" };

export const WAX = {
  white:  { name: "White",  hex: "#F4EFE4" },
  purple: { name: "Purple", hex: "#6B4C9A" },
  green:  { name: "Green",  hex: "#8DB04A" },
  red:    { name: "Red",    hex: "#B8232F" },
  orange: { name: "Orange", hex: "#E39A2D" },
  pink:   { name: "Pink",   hex: "#E05C8E" },
  multi:  { name: "Multi-colour", hex: "conic-gradient(#8DB04A 0 33%, #B8232F 0 66%, #6B4C9A 0)" }
};

export const BOXES = { blue: "Blue", white: "White", rosegold: "Rose gold" };

export const LEAD_DAYS = 7;

/* price in dollars. grams = item weight incl. its own wrapping. Set Dec 14 2026 from Lenka's rounded-up packed weights (packed lb minus the 300 g box).
   multi = surcharge for multi-colour (null = not offered). */
export const PRODUCTS = [
  { id: "signature",  section: "candles", name: "Signature Candle",  size: "15 oz", price: 49.95, grams: 1550,  img: null, shown: "Winterscape",  // no 15 oz photo yet (old photo was a 9 oz)
    desc: "Our statement vessel. Crackling wood wick, hand-poured coconut wax blend.", vessels: ["black", "frosted"], wax: true, multi: 5 },
  { id: "apothecary", section: "candles", name: "Apothecary Candle", size: "13 oz", price: 44.95, grams: 1100,  img: "media/shop-apothecary.jpg", shown: "Sensual Amber",
    desc: "A generous apothecary jar with a crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "lux9",       section: "candles", name: "LUX Candle",        size: "9 oz",  price: 34.95, grams: 1100,  img: "media/shop-lux9.jpg", shown: "Amber & Driftwood",
    desc: "Our everyday luxury — sleek vessel, crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "madison8",   section: "candles", name: "Madison Candle",    size: "8 oz",  price: 32.95, grams: 1100,  img: "media/shop-madison8.jpg", shown: "Winterscape",
    desc: "A classic jar with a crackling wood wick. Lovely for gifting.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "mini4",      section: "candles", name: "Mini Candle",       size: "4 oz",  price: 15.95, grams: 650,  img: "media/shop-mini4.jpg", shown: "Pumpkin Caramel",
    desc: "Small but mighty — a little ceremony, crackling wood wick and all.", vessels: ["clear", "black", "frosted"], wax: true, multi: 3 },

  { id: "ritual9",  section: "ritual", name: "The Luxury Ritual Box",       size: "9 oz",  price: 125, grams: 1100, img: "media/shop-ritual.jpg", shownLabel: "Shown: white box · yours comes in blue",
    desc: "9 oz wood-wick candle · 2 glass tealight holders · 2 tealights · white sage smudge stick · palo santo · blue presentation box. (Ritual matches are included at our markets only — carriers can't ship matches.)",
    vessels: ["clear", "black", "frosted"], wax: true, multi: null, box: ["blue"] },
  { id: "ritual15", section: "ritual", name: "The Grand Luxury Ritual Box", size: "15 oz", price: 145, grams: 2000, img: "media/shop-ritual.jpg", shownLabel: "Shown in the white gift box",
    desc: "15 oz wood-wick candle · 2 glass tealight holders · 2 tealights · white sage smudge stick · palo santo · presentation box in white or rose gold. (Ritual matches are included at our markets only — carriers can't ship matches.)",
    vessels: ["black", "frosted"], wax: true, multi: null, box: ["white", "rosegold"] },

  { id: "tea3",    section: "small", name: "Tealights", size: "3-pack", price: 5.95,  grams: 160, img: "media/shop-tea3.jpg",
    desc: "Three hand-poured tealights in a clear gift box.", vessels: null, wax: false, multi: null },
  { id: "tea6",    section: "small", name: "Tealights", size: "6-pack", price: 10.95, grams: 160, img: "media/shop-tea6.jpg",
    desc: "Six hand-poured tealights in a kraft window box.", vessels: null, wax: false, multi: null },
  { id: "melt6",   section: "small", name: "Wax Melts", size: "6 cubes", price: 8.95, grams: 160, img: "media/shop-melt6.jpg",
    desc: "Six-cube clamshell. Pop one in your warmer — no flame needed.", vessels: null, wax: false, multi: null },
  { id: "meltpie", section: "small", name: "Wax Melts", size: "Round · 6 wedges", price: 8.95, grams: 160, img: "media/shop-meltpie.jpg",
    desc: "Our round 'pie' clamshell — six snap-off wedges.", vessels: null, wax: false, multi: null },
  { id: "melt8",   section: "small", name: "Wax Melts", size: "8 cubes", price: 11.95, grams: 160, img: "media/shop-melt8.jpg",
    desc: "Eight-cube clamshell for the melt devotees.", vessels: null, wax: false, multi: null }
];

/* ---------- SHIPPING ----------
   Simple flat rates (Dec 15 2026, Lenka's choice):
   - Tealights / melts only:  $4.95 anywhere ($9.95 to the territories)
   - Any order with a candle or Ritual Box: $11.95 anywhere ($24.95 to the territories)
     (tealights and melts ride along free with a candle)
   - Free shipping: $75+ in Ontario, $125+ elsewhere (product subtotal, before tax)
   One parcel per order; the box weight is only used for the 15 lb limit. */
export const SHIPPING = {
  boxGrams: 300,
  maxGrams: 6810,                                                 // 15 lb per parcel
  freeOver: { ON: 75, ATL: 125, PRA: 125, BC: 125, NOR: 125 },  // product subtotal (before tax) for free shipping, by region
  blocked: { QC: "We're not shipping to Quebec just yet — bientôt! Please contact us at info@la-dih-dah.com." },
  regions: {
    ON: ["ON"],
    ATL: ["NB", "NS", "PE", "NL"],
    PRA: ["MB", "SK", "AB"],
    BC: ["BC"],
    NOR: ["YT", "NT", "NU"]
  },
  flat: {
    small:  { std: 4.95,  NOR: 9.95 },
    candle: { std: 11.95, NOR: 24.95 }
  },
  label: "Tracked shipping",
  days: { ON: [2, 4], ATL: [3, 6], PRA: [4, 7], BC: [4, 8], NOR: [7, 14] }
};

/* true if the order has a candle or Ritual Box (anything outside the small-items section) */
export function orderHasCandle(items) {
  return items.some(it => { const p = PRODUCTS.find(x => x.id === it.id); return p && p.section !== "small"; });
}

/* Price of one line, validated. Returns null if the options aren't allowed. */
export function linePrice(item) {
  const p = PRODUCTS.find(x => x.id === item.id);
  if (!p || !SCENTS[item.scent]) return null;
  if (p.vessels ? !p.vessels.includes(item.vessel) : item.vessel) return null;
  if (p.wax) {
    if (!WAX[item.wax] || (item.wax === "multi" && !p.multi)) return null;
  } else if (item.wax) return null;
  if (p.box ? !p.box.includes(item.box) : item.box) return null;
  const qty = Math.floor(Number(item.qty));
  if (!(qty >= 1 && qty <= 20)) return null;
  const unit = p.price + (item.wax === "multi" ? p.multi : 0);
  return { product: p, unit, qty };
}

export function describe(item) {
  const p = PRODUCTS.find(x => x.id === item.id);
  return [SCENTS[item.scent]?.name,
          item.vessel && `${VESSELS[item.vessel]} vessel`,
          item.wax && `${WAX[item.wax].name} wax`,
          item.box && `${BOXES[item.box]} gift box`].filter(Boolean).join(" · ");
}

export function regionFor(province) {
  for (const [r, list] of Object.entries(SHIPPING.regions)) if (list.includes(province)) return r;
  return null;
}

/* Returns { amount, label, min, max } in dollars, or { error } */
export function shippingQuote(province, totalGrams, subtotal, hasCandle = true) {
  if (SHIPPING.blocked[province]) return { error: SHIPPING.blocked[province] };
  const region = regionFor(province);
  if (!region) return { error: "Please enter a Canadian shipping address." };
  if (totalGrams + SHIPPING.boxGrams > SHIPPING.maxGrams) return { error: "This order is too heavy for one parcel — please email info@la-dih-dah.com and we'll arrange shipping." };
  const [min, max] = SHIPPING.days[region];
  const free = SHIPPING.freeOver && SHIPPING.freeOver[region];
  if (free && subtotal >= free) return { amount: 0, label: "Free shipping · " + SHIPPING.label, min, max };
  const r = SHIPPING.flat[hasCandle ? "candle" : "small"];
  return { amount: region === "NOR" ? r.NOR : r.std, label: SHIPPING.label, min, max };
}

export function maxShipping(totalGrams, subtotal = 0, hasCandle = true) {
  // placeholder before the address is entered: the most a non-territory customer would pay
  return Math.max(...Object.keys(SHIPPING.regions).filter(r => r !== "NOR").map(r => {
    const q = shippingQuote(SHIPPING.regions[r][0], Math.min(totalGrams, SHIPPING.maxGrams - SHIPPING.boxGrams), subtotal, hasCandle);
    return q.amount || 0;
  }));
}
