/* =========================================================
   La-Dih-Dah catalog — ONE source of truth.
   The website AND the checkout server both read this file,
   so a price changed here changes everywhere.
   ========================================================= */

// strength: 1 = Soft, 2 = Medium, 3 = Strong. seasonal: shows a "Limited" tag.
export const SCENTS = {
  winterscape: { name: "Winterscape",     strength: 3, note: "The world goes quiet. Crisp, wintry and fresh — the hush after the first snowfall." },
  amber:       { name: "Sensual Amber",   strength: 3, note: "Stay awhile. Rich, warm and enveloping. Our warmest scent." },
  driftwood:   { name: "Amber Driftwood", strength: 1, note: "Slow days by the water. A soft, barely-there warmth. Made for small spaces and fragrance-sensitive homes — it sets a mood rather than filling a room. Love a strong throw? Choose Sensual Amber." },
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
  { id: "signature",  section: "candles", name: "Signature Candle",  size: "15 oz", price: 49.95, grams: 1550,  img: "media/shop-signature.jpg", shownLabel: "Shown in Charred Patchouli · new scent coming soon",
    desc: "Our statement vessel. Crackling wood wick, hand-poured coconut wax blend.", vessels: ["black", "frosted"], wax: true, multi: 5 },
  { id: "apothecary", section: "candles", name: "Apothecary Candle", size: "13 oz", price: 44.95, grams: 1100,  img: "media/shop-apothecary.jpg", shown: "Sensual Amber",
    desc: "A generous apothecary jar with a crackling wood wick.", vessels: ["clear"], wax: true, multi: 5 },
  { id: "lux9",       section: "candles", name: "LUX Candle",        size: "9 oz",  price: 36.95, grams: 1100,  img: "media/shop-lux9.jpg", shown: "Amber Driftwood",
    desc: "Our everyday luxury — sleek vessel, crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "madison8",   section: "candles", name: "Madison Candle",    size: "8 oz",  price: 34.95, grams: 1100,  img: "media/shop-madison8.jpg", shown: "Winterscape",
    desc: "A classic jar with a crackling wood wick. Lovely for gifting.", vessels: ["clear"], wax: true, multi: 5 },
  { id: "mini4",      section: "candles", name: "Mini Candle",       size: "4 oz",  price: 15.95, grams: 650,  img: "media/shop-mini4.jpg", shown: "Pumpkin Caramel",
    desc: "Small but mighty — a little ceremony, crackling wood wick and all.", vessels: ["clear", "black", "frosted"], wax: true, multi: 3 },

  { id: "ritual9",  section: "ritual", name: "The Luxury Ritual Box",       size: "9 oz",  price: 125, grams: 1100, img: "media/shop-ritual.jpg", shownLabel: "Shown: white box · yours comes in blue",
    desc: "9 oz wood-wick candle · 2 glass tealight holders · 2 tealights · white sage smudge stick · palo santo · white crystal stick · dried flowers chosen by Lenka · blue presentation box. (Ritual matches are included at our markets only — carriers can't ship matches.)",
    vessels: ["clear", "black", "frosted"], wax: true, multi: null, box: ["blue"] },
  { id: "ritual13", section: "ritual", name: "The Apothecary Ritual Box", size: "13 oz", price: 145, grams: 2000, img: "media/shop-ritual.jpg", shownLabel: "Shown: white box · yours holds the 13 oz jar",
    desc: "13 oz Apothecary wood-wick candle · 2 glass tealight holders · 2 tealights · white sage smudge stick · palo santo · white crystal stick · dried flowers chosen by Lenka · presentation box in white or rose gold. (Ritual matches are included at our markets only — carriers can't ship matches.)",
    vessels: ["clear"], wax: true, multi: null, box: ["white", "rosegold"] },
  { id: "ritual15", section: "ritual", name: "The Grand Luxury Ritual Box", size: "15 oz", price: 145, grams: 2000, img: "media/shop-ritual.jpg", shownLabel: "Shown in the white gift box",
    desc: "15 oz wood-wick candle · 2 glass tealight holders · 2 tealights · white sage smudge stick · palo santo · white crystal stick · dried flowers chosen by Lenka · presentation box in white or rose gold. (Ritual matches are included at our markets only — carriers can't ship matches.)",
    vessels: ["black", "frosted"], wax: true, multi: null, box: ["white", "rosegold"] },

  // Valentine's 2027 set (Lenka's OK, Dec 31 2026): one Signature + one 6-cube melts. $69.95 with free shipping in Ontario;
  // elsewhere the total equals $58.90 + regular shipping, so "ship" is the regular rate minus the $11.05 already in the price.
  { id: "set15",    section: "valentine", page: "valentine.html", name: "Signature Candle and Wax Melts", size: "15 oz + 6 cubes", price: 69.95, grams: 1710, img: "media/shop-melt6.jpg",
    desc: "Our 15 oz Signature candle in Sensual Amber with one six-cube pack of Sensual Amber wax melts.",
    detail: "1 Signature 15 oz, black vessel, white wax + 1 pack of 6 wax melt cubes", scents: ["amber"], vessels: null, wax: false, multi: null,
    ship: { ON: 0, QC: 6.90, ATL: 6.90, PRA: 9.90, BC: 12.90, NOR: 23.90 } },
  // Valentine's 2027 pair: sold only from valentine.html (section "valentine" is not shown in the shop).
  // 50 pairs planned. When they're gone, set soldOut: true — the page and checkout both stop selling it.
  { id: "pair9",    section: "valentine", page: "valentine.html", name: "Valentine's Pair", size: "2 x 9 oz", price: 75, grams: 2200, img: "media/valentine-pair.jpg",
    desc: "Two 9 oz Sensual Amber candles with crackling wood wicks: one black with white wax, one frosted with purple wax.",
    detail: "1 black vessel with white wax + 1 frosted vessel with purple wax", scents: ["amber"], vessels: null, wax: false, multi: null, soldOut: false },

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

/* ---------- FRENCH (Canadian French) ----------
   Same keys as above. English stays the source of truth for prices and options;
   these are only the words shown on /fr/ pages and on French checkouts. */
export const FR = {
  scents: {
    winterscape: { name: "Paysage d'hiver", note: "Le monde fait silence. Frais, hivernal et vivifiant — le calme qui suit la première neige." },
    amber:       { name: "Ambre sensuel", note: "Restez un moment. Riche, chaud et enveloppant. Notre parfum le plus chaleureux." },
    driftwood:   { name: "Ambre et bois flotté", note: "Journées douces au bord de l'eau. Une chaleur légère, à peine perceptible. Pensé pour les petites pièces et les personnes sensibles aux parfums — il crée une ambiance plutôt que de remplir la pièce. Vous aimez un parfum intense? Choisissez Ambre sensuel." },
    pumpkin:     { name: "Citrouille caramel", note: "Temps de chandail. Édition saisonnière limitée — citrouille crémeuse, épices chaudes et sucre caramélisé. Offert jusqu'à épuisement de ce lot." }
  },
  vessels: { clear: "Transparent", black: "Noir", frosted: "Givré" },
  wax: { white: "Blanc", purple: "Violet", green: "Vert", red: "Rouge", orange: "Orange", pink: "Rose", multi: "Multicolore" },
  boxes: { blue: "Bleu", white: "Blanc", rosegold: "Or rose" },
  products: {
    signature:  { name: "Bougie Signature", desc: "Notre contenant phare. Mèche de bois crépitante, mélange de cire de coco coulé à la main.", shownLabel: "Illustrée en Patchouli fumé · nouveau parfum bientôt offert" },
    apothecary: { name: "Bougie Apothicaire", desc: "Un généreux pot d'apothicaire avec mèche de bois crépitante.", shown: "Ambre sensuel" },
    lux9:       { name: "Bougie LUX", desc: "Notre luxe de tous les jours — contenant élégant, mèche de bois crépitante.", shown: "Ambre et bois flotté" },
    madison8:   { name: "Bougie Madison", desc: "Un pot classique avec mèche de bois crépitante. Parfait pour offrir.", shown: "Paysage d'hiver" },
    mini4:      { name: "Mini bougie", desc: "Petite mais puissante — un petit rituel, mèche de bois crépitante incluse.", shown: "Citrouille caramel" },
    ritual9:    { name: "Le coffret rituel de luxe", shownLabel: "Coffret blanc illustré · le vôtre est bleu",
      desc: "Bougie à mèche de bois de 9 oz · 2 bougeoirs en verre pour lampions · 2 lampions · bâton de sauge blanche · palo santo · bâton de cristal blanc · fleurs séchées choisies par Lenka · coffret de présentation bleu. (Les allumettes rituelles sont incluses dans nos marchés seulement — les transporteurs ne peuvent pas expédier d'allumettes.)" },
    ritual13:   { name: "Le coffret rituel Apothicaire", shownLabel: "Coffret blanc illustré · le vôtre contient le pot de 13 oz",
      desc: "Bougie Apothicaire à mèche de bois de 13 oz · 2 bougeoirs en verre pour lampions · 2 lampions · bâton de sauge blanche · palo santo · bâton de cristal blanc · fleurs séchées choisies par Lenka · coffret de présentation blanc ou or rose. (Les allumettes rituelles sont incluses dans nos marchés seulement — les transporteurs ne peuvent pas expédier d'allumettes.)" },
    ritual15:   { name: "Le grand coffret rituel de luxe", shownLabel: "Illustré dans le coffret-cadeau blanc",
      desc: "Bougie à mèche de bois de 15 oz · 2 bougeoirs en verre pour lampions · 2 lampions · bâton de sauge blanche · palo santo · bâton de cristal blanc · fleurs séchées choisies par Lenka · coffret de présentation blanc ou or rose. (Les allumettes rituelles sont incluses dans nos marchés seulement — les transporteurs ne peuvent pas expédier d'allumettes.)" },
    set15:   { name: "Bougie Signature et fondants", size: "15 oz + 6 cubes", desc: "Notre bougie Signature de 15 oz en Ambre sensuel avec un paquet de six cubes de fondants Ambre sensuel.",
      detail: "1 Signature de 15 oz, contenant noir, cire blanche + 1 paquet de 6 cubes de fondants" },
    pair9:   { name: "Duo de la Saint-Valentin", size: "2 x 9 oz", desc: "Deux bougies Ambre sensuel de 9 oz à mèche de bois crépitante : une noire avec cire blanche, une givrée avec cire violette.",
      detail: "1 contenant noir avec cire blanche + 1 contenant givré avec cire violette" },
    tea3:    { name: "Lampions", size: "Paquet de 3", desc: "Trois lampions coulés à la main dans une boîte-cadeau transparente." },
    tea6:    { name: "Lampions", size: "Paquet de 6", desc: "Six lampions coulés à la main dans une boîte kraft à fenêtre." },
    melt6:   { name: "Fondants parfumés", size: "6 cubes", desc: "Coquille de six cubes. Déposez-en un dans votre brûleur — aucune flamme nécessaire." },
    meltpie: { name: "Fondants parfumés", size: "Rond · 6 pointes", desc: "Notre coquille ronde en « tarte » — six pointes détachables." },
    melt8:   { name: "Fondants parfumés", size: "8 cubes", desc: "Coquille de huit cubes pour les adeptes des fondants." }
  }
};

/* Words for one language. lang = "en" (default) or "fr". */
export function words(lang) {
  const fr = lang === "fr";
  const P = id => PRODUCTS.find(x => x.id === id);
  return {
    fr,
    scent: k => fr ? FR.scents[k]?.name : SCENTS[k]?.name,
    note:  k => fr ? FR.scents[k]?.note : SCENTS[k]?.note,
    vessel: k => fr ? FR.vessels[k] : VESSELS[k],
    wax:   k => fr ? FR.wax[k] : WAX[k]?.name,
    box:   k => fr ? FR.boxes[k] : BOXES[k],
    name:  id => (fr && FR.products[id]?.name) || P(id)?.name,
    size:  id => (fr && FR.products[id]?.size) || P(id)?.size,
    desc:  id => (fr && FR.products[id]?.desc) || P(id)?.desc,
    detail: id => (fr && FR.products[id]?.detail) || P(id)?.detail,
    shown: id => { const p = P(id), f = fr && FR.products[id];
      if (f && f.shownLabel) return f.shownLabel;
      if (!fr) return p.shownLabel || (p.shown ? "Shown in " + p.shown : "");
      return f && f.shown ? "Illustrée en " + f.shown : ""; }
  };
}

/* ---------- SHIPPING ----------
   Flat rates by region (Dec 21 2026, Lenka's choice):
   - Tealights / melts only:  $4.95 Ontario, $6.95 other provinces, $9.95 territories
   - Any order with a candle or Ritual Box: $13.95 Ontario, $17.95 Quebec + Atlantic,
     $20.95 Prairies, $23.95 BC, $34.95 territories (tealights and melts ride along free)
   - Free shipping: $75+ in Ontario, $150+ in other provinces, $175+ to the territories (Dec 23 2026)
     (product subtotal, before tax)
   One parcel per order; the box weight is only used for the 15 lb limit. */
export const SHIPPING = {
  boxGrams: 300,
  maxGrams: 6810,                                                 // 15 lb per parcel
  freeOver: { ON: 75, QC: 150, ATL: 150, PRA: 150, BC: 150, NOR: 175 },  // product subtotal (before tax) for free shipping, by region
  // Quebec is ready to go (rates, free-shipping threshold, delivery days below) but paused until
  // Lenka's bilingual labels arrive. To open it: blocked: {}  (and update cart.html + policies.html wording).
  blocked: { QC: { en: "Shipping to Quebec is coming soon! Write to us at info@la-dih-dah.com and we'll let you know as soon as we ship there.",
                   fr: "La livraison au Québec arrive bientôt! Écrivez-nous à info@la-dih-dah.com et nous vous aviserons dès que nous y livrerons." } },
  regions: {
    ON: ["ON"],
    QC: ["QC"],
    ATL: ["NB", "NS", "PE", "NL"],
    PRA: ["MB", "SK", "AB"],
    BC: ["BC"],
    NOR: ["YT", "NT", "NU"]
  },
  flat: {
    small:  { ON: 4.95,  QC: 6.95,  ATL: 6.95,  PRA: 6.95,  BC: 6.95,  NOR: 9.95 },
    candle: { ON: 13.95, QC: 17.95, ATL: 17.95, PRA: 20.95, BC: 23.95, NOR: 34.95 }
  },
  // Optional faster choice: UPS Express Saver (next business day), at Lenka's real UPS cost.
  // Never free. Add a region here once its UPS price is known (Dec 21 2026: Ontario quoted $39.12).
  express: {},   // paused Dec 21 2026 until UPS discount is confirmed (was ON: 39.95)
  expressDays: { ON: [1, 1] },
  expressLabel: "UPS Express — next business day",
  expressLabel_fr: "UPS Express — prochain jour ouvrable",
  label: "Tracked shipping",
  label_fr: "Livraison avec suivi",
  days: { ON: [2, 4], QC: [2, 5], ATL: [3, 6], PRA: [4, 7], BC: [4, 8], NOR: [7, 14] }
};

/* true if the order has a candle or Ritual Box (anything outside the small-items section) */
export function orderHasCandle(items) {
  return items.some(it => { const p = PRODUCTS.find(x => x.id === it.id); return p && p.section !== "small"; });
}

/* Price of one line, validated. Returns null if the options aren't allowed. */
export function linePrice(item) {
  const p = PRODUCTS.find(x => x.id === item.id);
  if (!p || p.soldOut || !SCENTS[item.scent]) return null;
  if (p.scents && !p.scents.includes(item.scent)) return null;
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

export function describe(item, lang = "en") {
  const w = words(lang), detail = w.detail(item.id);
  if (detail) return `${w.scent(item.scent)} · ${detail}`;
  if (w.fr) return [w.scent(item.scent),
          item.vessel && `Contenant ${w.vessel(item.vessel).toLowerCase()}`,
          item.wax && `Cire ${w.wax(item.wax).toLowerCase()}`,
          item.box && `Coffret ${w.box(item.box).toLowerCase()}`].filter(Boolean).join(" · ");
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
// shipId: a product with its own shipping prices (ship: {...}), used when it is the only thing in the order
export function shippingQuote(province, totalGrams, subtotal, hasCandle = true, lang = "en", shipId = null) {
  const fr = lang === "fr";
  if (SHIPPING.blocked[province]) return { error: SHIPPING.blocked[province][fr ? "fr" : "en"] };
  const region = regionFor(province);
  if (!region) return { error: fr ? "Veuillez entrer une adresse de livraison au Canada." : "Please enter a Canadian shipping address." };
  if (totalGrams + SHIPPING.boxGrams > SHIPPING.maxGrams) return { error: fr
    ? "Cette commande est trop lourde pour un seul colis — écrivez-nous à info@la-dih-dah.com et nous organiserons la livraison."
    : "This order is too heavy for one parcel — please email info@la-dih-dah.com and we'll arrange shipping." };
  const [min, max] = SHIPPING.days[region];
  const label = fr ? SHIPPING.label_fr : SHIPPING.label;
  const free = SHIPPING.freeOver && SHIPPING.freeOver[region];
  const fast = SHIPPING.express[region] ? { amount: SHIPPING.express[region], label: fr ? SHIPPING.expressLabel_fr : SHIPPING.expressLabel,
    min: SHIPPING.expressDays[region][0], max: SHIPPING.expressDays[region][1] } : null;
  const std = label + (fr ? " · Postes Canada" : " · Canada Post");
  const own = shipId && PRODUCTS.find(p => p.id === shipId)?.ship?.[region];
  if (own > 0) return { amount: own, label: std, min, max, express: fast };
  if (own === 0 || (free && subtotal >= free)) return { amount: 0, label: (fr ? "Livraison gratuite · " : "Free shipping · ") + std, min, max, express: fast };
  const r = SHIPPING.flat[hasCandle ? "candle" : "small"];
  return { amount: r[region], label: std, min, max, express: fast };
}

export function maxShipping(totalGrams, subtotal = 0, hasCandle = true) {
  // placeholder before the address is entered: the most a non-territory customer would pay
  return Math.max(...Object.keys(SHIPPING.regions).filter(r => r !== "NOR").map(r => {
    const q = shippingQuote(SHIPPING.regions[r][0], Math.min(totalGrams, SHIPPING.maxGrams - SHIPPING.boxGrams), subtotal, hasCandle);
    return q.amount || 0;
  }));
}
