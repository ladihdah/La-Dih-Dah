/* =========================================================
   La-Dih-Dah catalog — ONE source of truth.
   The website AND the checkout server both read this file,
   so a price changed here changes everywhere.
   ========================================================= */

// strength: 1 = Soft, 2 = Medium, 3 = Strong. seasonal: shows a "Limited" tag.
export const SCENTS = {
  winterscape: { name: "Winterscape",     strength: 3, note: "Crisp, wintry and fresh — the hush after the first snowfall." },
  amber:       { name: "Sensual Amber",   strength: 3, note: "Rich, warm and enveloping. Our warmest scent." },
  driftwood:   { name: "Driftwood Amber", strength: 1, note: "A soft, barely-there warmth. Made for small spaces and fragrance-sensitive homes — it sets a mood rather than filling a room. Love a strong throw? Choose Sensual Amber." },
  pumpkin:     { name: "Pumpkin Caramel", strength: 0, seasonal: true, note: "Limited seasonal release — creamy pumpkin, warm spice and caramelized sugar. Available while this batch lasts." }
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

/* price in dollars. grams = item weight incl. its own wrapping (ESTIMATE until weighed).
   multi = surcharge for multi-colour (null = not offered). */
export const PRODUCTS = [
  { id: "signature",  section: "candles", name: "Signature Candle",  size: "15 oz", price: 49.95, grams: 950,  img: "media/card-signature.jpg", video: "media/card-signature.mp4", shown: "Pumpkin Caramel",
    desc: "Our statement vessel. Crackling wood wick, hand-poured coconut wax blend.", vessels: ["black", "frosted"], wax: true, multi: 5 },
  { id: "apothecary", section: "candles", name: "Apothecary Candle", size: "13 oz", price: 44.95, grams: 800,  img: "hand-poured.jpeg",
    desc: "A generous apothecary jar with a crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "lux9",       section: "candles", name: "LUX Candle",        size: "9 oz",  price: 34.95, grams: 570,  img: "media/card-lux9.jpg", video: "media/card-lux9.mp4", shown: "Pumpkin Caramel",
    desc: "Our everyday luxury — sleek vessel, crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "madison8",   section: "candles", name: "Madison Candle",    size: "8 oz",  price: 32.95, grams: 450,  img: "media/card-madison8.jpg", video: "media/card-madison8.mp4", shown: "Pumpkin Caramel",
    desc: "A classic jar with a crackling wood wick. Lovely for gifting.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "mini4",      section: "candles", name: "Mini Candle",       size: "4 oz",  price: 15.95, grams: 300,  img: "media/card-mini4.jpg", video: "media/card-mini4.mp4", shown: "Pumpkin Caramel",
    desc: "Small but mighty — a little ceremony, crackling wood wick and all.", vessels: ["clear", "black", "frosted"], wax: true, multi: 3 },

  { id: "ritual9",  section: "ritual", name: "The Luxury Ritual Box",       size: "9 oz",  price: 125, grams: 1400, img: "gift-box.jpeg",
    desc: "9 oz wood-wick candle · 2 glass tealight holders · 2 tealights · botanical bundle · ritual matches · blue presentation box.",
    vessels: ["clear", "black", "frosted"], wax: true, multi: null, box: ["blue"] },
  { id: "ritual15", section: "ritual", name: "The Grand Luxury Ritual Box", size: "15 oz", price: 145, grams: 1900, img: "gift-box.jpeg",
    desc: "15 oz wood-wick candle · 2 glass tealight holders · 2 tealights · botanical bundle · ritual matches · presentation box in white or rose gold.",
    vessels: ["black", "frosted"], wax: true, multi: null, box: ["white", "rosegold"] },

  { id: "tea3",    section: "small", name: "Tealights", size: "3-pack", price: 5.95,  grams: 100, img: "media/card-tea3.jpg", video: "media/card-tea3.mp4", shown: "Pumpkin Caramel",
    desc: "Three hand-poured tealights in a clear gift box.", vessels: null, wax: false, multi: null },
  { id: "tea6",    section: "small", name: "Tealights", size: "6-pack", price: 10.95, grams: 180, img: "media/card-tea6.jpg", video: "media/card-tea6.mp4", shown: "Pumpkin Caramel",
    desc: "Six hand-poured tealights in a kraft window box.", vessels: null, wax: false, multi: null },
  { id: "melt6",   section: "small", name: "Wax Melts", size: "6 cubes", price: 8.95, grams: 150, img: "media/card-melt6.jpg", video: "media/card-melt6.mp4", shown: "Pumpkin Caramel",
    desc: "Six-cube clamshell. Pop one in your warmer — no flame needed.", vessels: null, wax: false, multi: null },
  { id: "meltpie", section: "small", name: "Wax Melts", size: "Round · 6 wedges", price: 8.95, grams: 150, img: "media/card-meltpie.jpg", video: "media/card-meltpie.mp4", shown: "Pumpkin Caramel",
    desc: "Our round 'pie' clamshell — six snap-off wedges.", vessels: null, wax: false, multi: null },
  { id: "melt8",   section: "small", name: "Wax Melts", size: "8 cubes", price: 11.95, grams: 200, img: "media/melts-cubes.jpg",
    desc: "Eight-cube clamshell for the melt devotees.", vessels: null, wax: false, multi: null }
];

/* ---------- SHIPPING ----------
   One shipping box per order (its weight is added once), priced by
   destination region and total parcel weight. Prices are what the
   CUSTOMER pays, set a little above Canada Post Regular Parcel
   counter prices from Rockland (fuel surcharge included) so a swing
   in fuel surcharge doesn't come out of your pocket. */
export const SHIPPING = {
  boxGrams: 300,
  freeOver: null,          // e.g. 150 → free shipping on orders of $150+ (null = off)
  blocked: { QC: "We're not shipping to Quebec just yet — bientôt! Please contact us at info@la-dih-dah.com." },
  regions: {
    ON: ["ON"],
    ATL: ["NB", "NS", "PE", "NL"],
    PRA: ["MB", "SK", "AB"],
    BC: ["BC"],
    NOR: ["YT", "NT", "NU"]
  },
  // upTo grams : price per region (CAD)
  table: [
    { upTo: 500,  ON: 13.95, ATL: 17.95, PRA: 19.95, BC: 21.95, NOR: 29.95 },
    { upTo: 1000, ON: 15.95, ATL: 21.95, PRA: 24.95, BC: 28.95, NOR: 39.95 },
    { upTo: 2000, ON: 17.95, ATL: 24.95, PRA: 27.95, BC: 31.95, NOR: 49.95 },
    { upTo: 3000, ON: 19.95, ATL: 27.95, PRA: 31.95, BC: 35.95, NOR: 59.95 },
    { upTo: 5000, ON: 22.95, ATL: 32.95, PRA: 37.95, BC: 42.95, NOR: 74.95 }
  ],
  label: "Canada Post Regular Parcel · tracked",
  days: { ON: [2, 4], ATL: [3, 6], PRA: [4, 7], BC: [5, 8], NOR: [7, 14] }
};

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
export function shippingQuote(province, totalGrams, subtotal) {
  if (SHIPPING.blocked[province]) return { error: SHIPPING.blocked[province] };
  const region = regionFor(province);
  if (!region) return { error: "Please enter a Canadian shipping address." };
  const grams = totalGrams + SHIPPING.boxGrams;
  const row = SHIPPING.table.find(r => grams <= r.upTo);
  if (!row) return { error: "This order is too heavy for one parcel — please email info@la-dih-dah.com and we'll arrange shipping." };
  const [min, max] = SHIPPING.days[region];
  if (SHIPPING.freeOver && subtotal >= SHIPPING.freeOver) return { amount: 0, label: "Free shipping · " + SHIPPING.label, min, max };
  return { amount: row[region], label: SHIPPING.label, min, max };
}

export function maxShipping(totalGrams) {
  const grams = totalGrams + SHIPPING.boxGrams;
  const row = SHIPPING.table.find(r => grams <= r.upTo) || SHIPPING.table[SHIPPING.table.length - 1];
  return Math.max(...Object.keys(SHIPPING.regions).map(r => row[r]));
}
