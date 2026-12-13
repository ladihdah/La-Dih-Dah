/* =========================================================
   La-Dih-Dah shop
   ---------------------------------------------------------
   EVERYTHING YOU MAY WANT TO EDIT IS IN THE FIRST 3 BLOCKS:
   SCENTS, PRODUCTS and STRIPE_LINKS.
   ========================================================= */

/* ---------- 1. SCENTS ---------- */
// strength: 1 = Soft, 2 = Medium, 3 = Strong. seasonal: shows a "Limited" tag.
const SCENTS = {
  winterscape: { name: "Winterscape",     strength: 3, note: "Crisp, wintry and fresh — the hush after the first snowfall." },
  amber:       { name: "Sensual Amber",   strength: 3, note: "Rich, warm and enveloping. Our warmest scent." },
  driftwood:   { name: "Driftwood Amber", strength: 1, note: "A soft, barely-there warmth. Made for small spaces and fragrance-sensitive homes — it sets a mood rather than filling a room. Love a strong throw? Choose Sensual Amber." },
  pumpkin:     { name: "Pumpkin Caramel", strength: 0, seasonal: true, note: "Limited seasonal release — creamy pumpkin, warm spice and caramelized sugar. Available while this batch lasts." }
};
const ALL_SCENTS = ["winterscape", "amber", "driftwood", "pumpkin"];

/* ---------- Colours ---------- */
const VESSELS = { clear: "Clear", black: "Black", frosted: "Frosted" };
const WAX = {
  white:  { name: "White",  hex: "#F4EFE4" },
  purple: { name: "Purple", hex: "#6B4C9A" },
  green:  { name: "Green",  hex: "#8DB04A" },
  red:    { name: "Red",    hex: "#B8232F" },
  orange: { name: "Orange", hex: "#E39A2D" },
  pink:   { name: "Pink",   hex: "#E05C8E" },
  multi:  { name: "Multi-colour", hex: "conic-gradient(#8DB04A 0 33%, #B8232F 0 66%, #6B4C9A 0)" }
};
const LEAD_DAYS = 7;

/* ---------- 2. PRODUCTS ---------- */
// multi: extra charge for multi-colour (null = not offered). box: gift box colours.
const PRODUCTS = [
  // Candles
  { id: "signature",  section: "candles", name: "Signature Candle", size: "15 oz", price: 49.95, img: "media/card-signature.jpg", video: "media/card-signature.mp4", shown: "Pumpkin Caramel",
    desc: "Our statement vessel. Crackling wood wick, hand-poured coconut wax blend.", vessels: ["black", "frosted"], wax: true, multi: 5 },
  { id: "apothecary", section: "candles", name: "Apothecary Candle", size: "13 oz", price: 44.95, img: "hand-poured.jpeg",
    desc: "A generous apothecary jar with a crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "lux9",       section: "candles", name: "LUX Candle", size: "9 oz", price: 34.95, img: "media/card-lux9.jpg", video: "media/card-lux9.mp4", shown: "Pumpkin Caramel",
    desc: "Our everyday luxury — sleek vessel, crackling wood wick.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "madison8",   section: "candles", name: "Madison Candle", size: "8 oz", price: 32.95, img: "media/card-madison8.jpg", video: "media/card-madison8.mp4", shown: "Pumpkin Caramel",
    desc: "A classic jar with a crackling wood wick. Lovely for gifting.", vessels: ["clear", "black", "frosted"], wax: true, multi: 5 },
  { id: "mini4",      section: "candles", name: "Mini Candle", size: "4 oz", price: 15.95, img: "media/card-mini4.jpg", video: "media/card-mini4.mp4", shown: "Pumpkin Caramel",
    desc: "Small but mighty — a little ceremony, crackling wood wick and all.", vessels: ["clear", "black", "frosted"], wax: true, multi: 3 },

  // Ritual boxes
  { id: "ritual9",  section: "ritual", name: "The Luxury Ritual Box", size: "9 oz", price: 125, img: "gift-box.jpeg",
    desc: "9 oz wood-wick candle · 2 glass tealight holders · 2 tealights · botanical bundle · ritual matches · blue presentation box.",
    vessels: ["clear", "black", "frosted"], wax: true, multi: null, box: ["blue"] },
  { id: "ritual15", section: "ritual", name: "The Grand Luxury Ritual Box", size: "15 oz", price: 145, img: "gift-box.jpeg",
    desc: "15 oz wood-wick candle · 2 glass tealight holders · 2 tealights · botanical bundle · ritual matches · presentation box in white or rose gold.",
    vessels: ["black", "frosted"], wax: true, multi: null, box: ["white", "rose gold"] },

  // Small rituals
  { id: "tea3",    section: "small", name: "Tealights", size: "3-pack", price: 5.95,  img: "media/card-tea3.jpg", video: "media/card-tea3.mp4", shown: "Pumpkin Caramel",
    desc: "Three hand-poured tealights in a clear gift box.", vessels: null, wax: false, multi: null },
  { id: "tea6",    section: "small", name: "Tealights", size: "6-pack", price: 10.95, img: "media/card-tea6.jpg", video: "media/card-tea6.mp4", shown: "Pumpkin Caramel",
    desc: "Six hand-poured tealights in a kraft window box.", vessels: null, wax: false, multi: null },
  { id: "melt6",   section: "small", name: "Wax Melts", size: "6 cubes", price: 8.95, img: "media/card-melt6.jpg", video: "media/card-melt6.mp4", shown: "Pumpkin Caramel",
    desc: "Six-cube clamshell. Pop one in your warmer — no flame needed.", vessels: null, wax: false, multi: null },
  { id: "meltpie", section: "small", name: "Wax Melts", size: "Round · 6 wedges", price: 8.95, img: "media/card-meltpie.jpg", video: "media/card-meltpie.mp4", shown: "Pumpkin Caramel",
    desc: "Our round 'pie' clamshell — six snap-off wedges.", vessels: null, wax: false, multi: null },
  { id: "melt8",   section: "small", name: "Wax Melts", size: "8 cubes", price: 11.95, img: "media/melts-cubes.jpg",
    desc: "Eight-cube clamshell for the melt devotees.", vessels: null, wax: false, multi: null }
];

/* ---------- 3. STRIPE PAYMENT LINKS ---------- */
// Key format:  productId|scent|solid   or   productId|scent|multi
// e.g. "lux9|winterscape|solid": "https://buy.stripe.com/xxxx"
// Until a link is added, the button sends an order request by email instead.
const STRIPE_LINKS = {
  // "signature|winterscape|solid": "https://buy.stripe.com/fZu9ASbgG54n7986ZN3ZK00",  // old test link from first build — confirm before using
};
const ORDER_EMAIL = "info@la-dih-dah.com";

/* =========================================================
   Below here: shop behaviour (no need to edit)
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const money = n => "$" + n.toFixed(2).replace(".00", "");
const dots = n => n ? "●".repeat(n) + "○".repeat(3 - n) : "";
const strengthLabel = n => ["", "Soft", "Medium", "Strong"][n] || "";

function card(p) {
  const from = p.multi ? `<span class="from">from</span> ` : "";
  return `<div class="card">
    <div class="thumb">${p.video
      ? `<video src="${p.video}" poster="${p.img}" autoplay muted loop playsinline preload="metadata" aria-label="${p.name} ${p.size}"></video>`
      : `<img src="${p.img}" alt="${p.name} ${p.size}" loading="lazy">`}${p.shown ? `<span class="shown-in">Shown in ${p.shown}</span>` : ""}</div>
    <div class="card-body">
      <div class="card-tag">${p.size}</div>
      <h3 class="card-title">${p.name}</h3>
      <p class="card-desc">${p.desc}</p>
      <div class="card-foot">
        <span class="price">${from}${money(p.price)}</span>
        <button class="buy-link" data-id="${p.id}">Choose options →</button>
      </div>
    </div>
  </div>`;
}

function renderGrids() {
  ["candles", "ritual", "small"].forEach(sec => {
    const g = document.getElementById("grid-" + sec);
    if (g) g.innerHTML = PRODUCTS.filter(p => p.section === sec).map(card).join("");
  });
  document.querySelectorAll("[data-id]").forEach(b => b.addEventListener("click", () => openPicker(b.dataset.id)));
}

let state = {};
function pills(name, opts, labeller) {
  return `<div class="opt-row" data-group="${name}">` + opts.map(o =>
    `<button type="button" class="pill" data-val="${o}">${labeller(o)}</button>`).join("") + `</div>`;
}

function openPicker(id) {
  const p = PRODUCTS.find(x => x.id === id);
  state = { p, scent: null, vessel: p.vessels && p.vessels.length === 1 ? p.vessels[0] : null,
            wax: p.wax ? null : "n/a", box: p.box && p.box.length === 1 ? p.box[0] : null, ack: false };
  const waxOpts = Object.keys(WAX).filter(k => k !== "multi" || p.multi);
  $("#picker-body").innerHTML = `
    <h3 class="card-title" style="font-size:1.8rem;margin-bottom:2px;">${p.name}</h3>
    <div class="card-tag">${p.size}</div>
    <p class="card-desc" style="margin-bottom:6px;">${p.desc}</p>

    <div class="opt-label">Scent</div>
    ${pills("scent", ALL_SCENTS, k => `${SCENTS[k].name}${SCENTS[k].seasonal ? ' <em class="ltd">Limited</em>' : ` <span class="dots">${dots(SCENTS[k].strength)}</span>`}`)}
    <div id="scent-note" class="scent-note" hidden></div>

    ${p.vessels ? `<div class="opt-label">Vessel</div>${pills("vessel", p.vessels, v => VESSELS[v])}` : ""}

    ${p.wax ? `<div class="opt-label">Wax colour</div>
      <div class="opt-row swatches" data-group="wax">${waxOpts.map(k =>
        `<button type="button" class="swatch" data-val="${k}" title="${WAX[k].name}" aria-label="${WAX[k].name}" style="background:${WAX[k].hex}"></button>`).join("")}</div>
      <div id="wax-name" class="wax-name"></div>
      <div id="disclosure" class="disclosure" hidden></div>` : ""}

    ${p.box ? `<div class="opt-label">Gift box</div>${pills("box", p.box, b => b.replace(/\b\w/g, c => c.toUpperCase()))}` : ""}

    <label class="ack" id="ack-wrap" ${p.wax ? "hidden" : ""}>
      <input type="checkbox" id="ack"> <span id="ack-text">I understand each piece is hand-poured in small batches and may vary slightly from the photos.</span>
    </label>

    <div class="picker-foot">
      <span class="price" id="picker-price">${money(p.price)}</span>
      <button class="btn btn-dark" id="picker-buy" disabled>Select options</button>
    </div>
    <p class="fine" id="picker-fine"></p>`;

  $("#picker-body").querySelectorAll(".opt-row").forEach(row => {
    const group = row.dataset.group;
    if (state[group]) row.querySelector(`[data-val="${state[group]}"]`)?.classList.add("on");
    row.addEventListener("click", e => {
      const b = e.target.closest("[data-val]"); if (!b) return;
      row.querySelectorAll("[data-val]").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); state[group] = b.dataset.val;
      if (group === "wax") onWax();
      if (group === "scent") onScent();
      update();
    });
  });
  $("#ack").addEventListener("change", e => { state.ack = e.target.checked; update(); });
  update();
  const d = $("#picker"); d.showModal ? d.showModal() : d.setAttribute("open", "");
}

function onScent() {
  const s = SCENTS[state.scent], n = $("#scent-note");
  n.hidden = false;
  n.innerHTML = `${s.strength ? `<strong>Scent strength: ${dots(s.strength)} ${strengthLabel(s.strength)}</strong> · ` : `<strong>Seasonal · Limited edition</strong> · `}${s.note}`;
  n.classList.toggle("soft", s.strength === 1);
}

function onWax() {
  const multi = state.wax === "multi";
  $("#wax-name").textContent = WAX[state.wax].name + (multi ? ` (+${money(state.p.multi)})` : "");
  const d = $("#disclosure");
  d.hidden = false;
  d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash");
  d.innerHTML = `<strong>🕯 Please note — every candle is hand-poured.</strong>
    Each batch is coloured and poured by hand, so your ${WAX[state.wax].name.toLowerCase()} candle will vary slightly in shade${multi ? ", layering" : ""} and finish, and won't be an exact replica of the photos. That's part of its charm.
    <br><br>If this colour isn't on hand, it's <strong>poured to order</strong>: please allow up to <strong>${LEAD_DAYS} days</strong> for pouring and curing before it ships, plus delivery time.${multi ? " Multi-colour candles take several melts and pours, which is why they're priced a little higher." : ""}`;
  // every new colour choice needs a fresh acknowledgement
  state.ack = false; $("#ack").checked = false; $("#ack-wrap").hidden = false;
  $("#ack-text").textContent = `I understand my candle is hand-poured, will vary from the photos, and may need up to ${LEAD_DAYS} days to pour and cure before shipping.`;
}

function update() {
  const p = state.p, multi = state.wax === "multi";
  const total = p.price + (multi ? p.multi : 0);
  $("#picker-price").textContent = money(total);
  const missing = [];
  if (!state.scent) missing.push("scent");
  if (p.vessels && !state.vessel) missing.push("vessel");
  if (p.wax && !state.wax) missing.push("wax colour");
  if (p.box && !state.box) missing.push("gift box");
  const btn = $("#picker-buy"), fine = $("#picker-fine");
  const key = `${p.id}|${state.scent}|${multi ? "multi" : "solid"}`;
  const link = STRIPE_LINKS[key];
  if (missing.length) { btn.disabled = true; btn.textContent = "Choose " + missing[0]; fine.textContent = ""; return; }
  if (!state.ack) { btn.disabled = true; btn.textContent = "Please confirm above"; fine.textContent = ""; return; }
  btn.disabled = false;
  if (link) {
    btn.textContent = "Checkout →";
    fine.textContent = "Secure checkout by Stripe. Your choices travel with your order.";
    // client_reference_id carries the selections onto the Stripe order (letters, numbers, - and _ only)
    const ref = [p.id, state.scent, state.vessel, state.wax, state.box].filter(x => x && x !== "n/a")
      .join("_").replace(/[^A-Za-z0-9_-]/g, "-");
    btn.onclick = () => window.open(`${link}?client_reference_id=${encodeURIComponent(ref)}`, "_blank", "noopener");
  } else {
    btn.textContent = "Request this order →";
    fine.textContent = "Online checkout is opening soon — send your request and we'll confirm availability and payment by email.";
    btn.onclick = () => {
      const lines = [
        `Product: ${p.name} (${p.size})`, `Scent: ${SCENTS[state.scent].name}`,
        p.vessels ? `Vessel: ${VESSELS[state.vessel]}` : null,
        p.wax ? `Wax colour: ${WAX[state.wax].name}` : null,
        p.box ? `Gift box: ${state.box}` : null,
        `Price: ${money(total)} + shipping`, "", "I understand each piece is hand-poured and may vary from the photos."
      ].filter(x => x !== null);
      location.href = `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent("Order request — " + p.name)}&body=${encodeURIComponent(lines.join("\n"))}`;
    };
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderGrids();
  $("#picker-close").addEventListener("click", () => $("#picker").close());
  $("#picker").addEventListener("click", e => { if (e.target.id === "picker") $("#picker").close(); });
});
