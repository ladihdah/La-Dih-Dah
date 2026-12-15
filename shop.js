/* La-Dih-Dah shop page. Products, prices and options live in catalog.js */
import { SCENTS, VESSELS, WAX, BOXES, PRODUCTS, LEAD_DAYS } from "./catalog.js";
import { addToCart } from "./cart.js";

const ALL_SCENTS = Object.keys(SCENTS);
const $ = (s, el = document) => el.querySelector(s);
const money = n => "$" + n.toFixed(2);
const dots = n => n ? "●".repeat(n) + "○".repeat(3 - n) : "";
const strengthLabel = n => ["", "Soft", "Medium", "Strong"][n] || "";

function card(p) {
  const from = p.multi ? `<span class="from">from</span> ` : "";
  const media = !p.img
    ? `<div class="photo-soon"><img src="logo-moon-mark.png" alt=""><span>Photo coming soon</span></div>`
    : p.video
    ? `<video src="${p.video}" poster="${p.img}" autoplay muted loop playsinline preload="metadata" aria-label="${p.name} ${p.size}"></video>`
    : `<img src="${p.img}" alt="${p.name} ${p.size}" loading="lazy">`;
  return `<div class="card">
    <div class="thumb">${media}${p.img && (p.shownLabel || p.shown) ? `<span class="shown-in">${p.shownLabel || "Shown in " + p.shown}</span>` : ""}</div>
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
const pills = (name, opts, labeller) =>
  `<div class="opt-row" data-group="${name}">` + opts.map(o =>
    `<button type="button" class="pill" data-val="${o}">${labeller(o)}</button>`).join("") + `</div>`;

function openPicker(id) {
  const p = PRODUCTS.find(x => x.id === id);
  state = { p, scent: null, vessel: p.vessels?.length === 1 ? p.vessels[0] : null, wax: null,
            box: p.box?.length === 1 ? p.box[0] : null, ack: false, qty: 1 };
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

    ${p.box ? `<div class="opt-label">Gift box</div>${pills("box", p.box, b => BOXES[b])}` : ""}

    <label class="ack" id="ack-wrap" ${p.wax ? "hidden" : ""}>
      <input type="checkbox" id="ack"> <span id="ack-text">I understand each piece is hand-poured in small batches and may vary slightly from the photos.</span>
    </label>

    <div class="picker-foot">
      <div class="qty"><button type="button" id="q-minus" aria-label="Fewer">−</button><span id="q">1</span><button type="button" id="q-plus" aria-label="More">+</button></div>
      <span class="price" id="picker-price">${money(p.price)}</span>
    </div>
    <button class="btn btn-dark btn-block" id="picker-buy" disabled>Select options</button>`;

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
  $("#q-minus").onclick = () => { state.qty = Math.max(1, state.qty - 1); update(); };
  $("#q-plus").onclick = () => { state.qty = Math.min(20, state.qty + 1); update(); };
  $("#picker-buy").onclick = () => {
    addToCart({ id: p.id, scent: state.scent, vessel: state.vessel || null,
                wax: p.wax ? state.wax : null, box: state.box || null, qty: state.qty });
    $("#picker-body").innerHTML = `<div class="added">
      <div class="eyebrow" style="color:var(--gold)">ADDED TO YOUR BAG</div>
      <h3 class="card-title">${p.name} · ${p.size}</h3>
      <div class="btn-row" style="margin-top:22px;">
        <button class="btn btn-dark" id="keep">Keep shopping</button>
        <a class="btn btn-dark" href="cart.html">View bag →</a>
      </div></div>`;
    $("#keep").onclick = () => $("#picker").close();
  };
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
  d.innerHTML = `<strong>Please note — every candle is hand-poured.</strong>
    Each batch is coloured and poured by hand, so your ${WAX[state.wax].name.toLowerCase()} candle will vary slightly in shade${multi ? ", layering" : ""} and finish, and won't be an exact replica of the photos. That's part of its charm.
    <br><br>If this colour isn't on hand, it's <strong>poured to order</strong>: please allow up to <strong>${LEAD_DAYS} days</strong> for pouring and curing before it ships, plus delivery time.${multi ? " Multi-colour candles take several melts and pours, which is why they're priced a little higher." : ""}`;
  state.ack = false; $("#ack").checked = false; $("#ack-wrap").hidden = false;
  $("#ack-text").textContent = `I understand my candle is hand-poured, will vary from the photos, and may need up to ${LEAD_DAYS} days to pour and cure before shipping.`;
}

function update() {
  const p = state.p;
  const unit = p.price + (state.wax === "multi" ? p.multi : 0);
  $("#q").textContent = state.qty;
  $("#picker-price").textContent = money(unit * state.qty);
  const missing = [];
  if (!state.scent) missing.push("a scent");
  if (p.vessels && !state.vessel) missing.push("a vessel");
  if (p.wax && !state.wax) missing.push("a wax colour");
  if (p.box && !state.box) missing.push("a gift box");
  const btn = $("#picker-buy");
  if (missing.length) { btn.disabled = true; btn.textContent = "Choose " + missing[0]; return; }
  if (!state.ack) { btn.disabled = true; btn.textContent = "Please confirm above"; return; }
  btn.disabled = false; btn.textContent = "Add to bag";
}

renderGrids();
$("#picker-close").addEventListener("click", () => $("#picker").close());
$("#picker").addEventListener("click", e => { if (e.target.id === "picker") $("#picker").close(); });
