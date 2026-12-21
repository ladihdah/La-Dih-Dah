/* La-Dih-Dah shop page. Products, prices and options live in catalog.js */
import { SCENTS, VESSELS, WAX, BOXES, PRODUCTS, LEAD_DAYS, words } from "./catalog.js";
import { addToCart } from "./cart.js";

// Page language comes from <html lang="..">; French pages live in /fr/
const LANG = (document.documentElement.lang || "en").startsWith("fr") ? "fr" : "en";
const W = words(LANG);
const asset = path => new URL("./" + path, import.meta.url).href;   // images live at the site root
const T = LANG === "fr" ? {
  from: "à partir de", soon: "Photo à venir", choose: "Choisir les options →", scent: "Parfum", vessel: "Contenant",
  waxColour: "Couleur de la cire", giftBox: "Coffret-cadeau", limited: "Édition limitée",
  ack: "Je comprends que chaque pièce est coulée à la main en petits lots et peut varier légèrement des photos.",
  fewer: "Moins", more: "Plus", select: "Choisir les options", added: "AJOUTÉ À VOTRE SAC",
  keep: "Continuer mes achats", view: "Voir mon sac →", strength: ["", "Doux", "Moyen", "Intense"],
  strengthOf: "Intensité du parfum", seasonal: "Saisonnier · Édition limitée",
  missing: { scent: "un parfum", vessel: "un contenant", wax: "une couleur de cire", box: "un coffret-cadeau" },
  chooseX: x => "Choisissez " + x, confirm: "Veuillez confirmer ci-dessus", add: "Ajouter au sac",
  disclosure: (colour, multi) => `<strong>À noter — chaque bougie est coulée à la main.</strong>
    Chaque lot est coloré et coulé à la main : la teinte${multi ? ", les couches" : ""} et le fini de votre bougie (${colour.toLowerCase()}) varieront légèrement et ne seront pas une copie exacte des photos. C'est ce qui fait son charme.
    <br><br>Si cette couleur n'est pas en stock, elle est <strong>coulée sur commande</strong> : prévoyez jusqu'à <strong>${LEAD_DAYS} jours</strong> pour le coulage et la cure avant l'expédition, en plus du délai de livraison.${multi ? " Les bougies multicolores demandent plusieurs fontes et coulages, d'où leur prix un peu plus élevé." : ""}`,
  ackWax: `Je comprends que ma bougie est coulée à la main, qu'elle variera des photos et qu'elle peut nécessiter jusqu'à ${LEAD_DAYS} jours de coulage et de cure avant l'expédition.`
} : {
  from: "from", soon: "Photo coming soon", choose: "Choose options →", scent: "Scent", vessel: "Vessel",
  waxColour: "Wax colour", giftBox: "Gift box", limited: "Limited",
  ack: "I understand each piece is hand-poured in small batches and may vary slightly from the photos.",
  fewer: "Fewer", more: "More", select: "Select options", added: "ADDED TO YOUR BAG",
  keep: "Keep shopping", view: "View bag →", strength: ["", "Soft", "Medium", "Strong"],
  strengthOf: "Scent strength", seasonal: "Seasonal · Limited edition",
  missing: { scent: "a scent", vessel: "a vessel", wax: "a wax colour", box: "a gift box" },
  chooseX: x => "Choose " + x, confirm: "Please confirm above", add: "Add to bag",
  disclosure: (colour, multi) => `<strong>Please note — every candle is hand-poured.</strong>
    Each batch is coloured and poured by hand, so your ${colour.toLowerCase()} candle will vary slightly in shade${multi ? ", layering" : ""} and finish, and won't be an exact replica of the photos. That's part of its charm.
    <br><br>If this colour isn't on hand, it's <strong>poured to order</strong>: please allow up to <strong>${LEAD_DAYS} days</strong> for pouring and curing before it ships, plus delivery time.${multi ? " Multi-colour candles take several melts and pours, which is why they're priced a little higher." : ""}`,
  ackWax: `I understand my candle is hand-poured, will vary from the photos, and may need up to ${LEAD_DAYS} days to pour and cure before shipping.`
};

const ALL_SCENTS = Object.keys(SCENTS);
const $ = (s, el = document) => el.querySelector(s);
const money = n => LANG === "fr" ? n.toFixed(2).replace(".", ",") + " $" : "$" + n.toFixed(2);
const dots = n => n ? "●".repeat(n) + "○".repeat(3 - n) : "";
const strengthLabel = n => T.strength[n] || "";

function card(p) {
  const from = p.multi ? `<span class="from">${T.from}</span> ` : "";
  const name = W.name(p.id), size = W.size(p.id), shown = W.shown(p.id);
  const media = !p.img
    ? `<div class="photo-soon"><img src="${asset("logo-moon-mark.png")}" alt=""><span>${T.soon}</span></div>`
    : p.video
    ? `<video src="${asset(p.video)}" poster="${asset(p.img)}" autoplay muted loop playsinline preload="metadata" aria-label="${name} ${size}"></video>`
    : `<img src="${asset(p.img)}" alt="${name} ${size}" loading="lazy">`;
  return `<div class="card">
    <div class="thumb">${media}${p.img && shown ? `<span class="shown-in">${shown}</span>` : ""}</div>
    <div class="card-body">
      <div class="card-tag">${size}</div>
      <h3 class="card-title">${name}</h3>
      <p class="card-desc">${W.desc(p.id)}</p>
      <div class="card-foot">
        <span class="price">${from}${money(p.price)}</span>
        <button class="buy-link" data-id="${p.id}">${T.choose}</button>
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

// Ad links: shop.html?item=mini4&scent=driftwood&vessel=black puts that product first, scrolls to it
// and pre-selects those options. Anything not in the catalog is ignored. (Used by the Facebook ads.)
const adLink = (() => {
  const q = new URLSearchParams(location.search), p = PRODUCTS.find(x => x.id === q.get("item"));
  if (!p) return null;
  const scent = Object.hasOwn(SCENTS, q.get("scent")) ? q.get("scent") : null;
  return { p, scent, vessel: p.vessels?.includes(q.get("vessel")) ? q.get("vessel") : null };
})();
const AD_PHOTOS = { "mini4-driftwood-black": "media/shop-mini4-amber-driftwood.jpg" };

function showAdProduct() {
  if (!adLink) return;
  const { p, scent, vessel } = adLink;
  const el = document.querySelector(`.card [data-id="${p.id}"]`)?.closest(".card");
  if (!el) return;
  el.parentElement.prepend(el);
  const photo = AD_PHOTOS[[p.id, scent, vessel].join("-")], img = $(".thumb img", el);
  if (photo && img) {
    img.loading = "eager"; img.src = asset(photo);
    const tag = $(".shown-in", el); if (tag) tag.textContent = W.scent(scent);
  }
  const go = () => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 110, behavior: "instant" });
  go();
  let touched = false;
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(e => addEventListener(e, () => touched = true, { once: true, passive: true }));
  addEventListener("load", () => { if (!touched) go(); });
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
    <h3 class="card-title" style="font-size:1.8rem;margin-bottom:2px;">${W.name(p.id)}</h3>
    <div class="card-tag">${W.size(p.id)}</div>
    <p class="card-desc" style="margin-bottom:6px;">${W.desc(p.id)}</p>

    <div class="opt-label">${T.scent}</div>
    ${pills("scent", ALL_SCENTS, k => `${W.scent(k)}${SCENTS[k].seasonal ? ` <em class="ltd">${T.limited}</em>` : ` <span class="dots">${dots(SCENTS[k].strength)}</span>`}`)}
    <div id="scent-note" class="scent-note" hidden></div>

    ${p.vessels ? `<div class="opt-label">${T.vessel}</div>${pills("vessel", p.vessels, v => W.vessel(v))}` : ""}

    ${p.wax ? `<div class="opt-label">${T.waxColour}</div>
      <div class="opt-row swatches" data-group="wax">${waxOpts.map(k =>
        `<button type="button" class="swatch" data-val="${k}" title="${W.wax(k)}" aria-label="${W.wax(k)}" style="background:${WAX[k].hex}"></button>`).join("")}</div>
      <div id="wax-name" class="wax-name"></div>
      <div id="disclosure" class="disclosure" hidden></div>` : ""}

    ${p.box ? `<div class="opt-label">${T.giftBox}</div>${pills("box", p.box, b => W.box(b))}` : ""}

    <label class="ack" id="ack-wrap" ${p.wax ? "hidden" : ""}>
      <input type="checkbox" id="ack"> <span id="ack-text">${T.ack}</span>
    </label>

    <div class="picker-foot">
      <div class="qty"><button type="button" id="q-minus" aria-label="${T.fewer}">−</button><span id="q">1</span><button type="button" id="q-plus" aria-label="${T.more}">+</button></div>
      <span class="price" id="picker-price">${money(p.price)}</span>
    </div>
    <button class="btn btn-dark btn-block" id="picker-buy" disabled>${T.select}</button>`;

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
      <div class="eyebrow" style="color:var(--gold)">${T.added}</div>
      <h3 class="card-title">${W.name(p.id)} · ${W.size(p.id)}</h3>
      <div class="btn-row" style="margin-top:22px;">
        <button class="btn btn-dark" id="keep">${T.keep}</button>
        <a class="btn btn-dark" href="cart.html">${T.view}</a>
      </div></div>`;
    $("#keep").onclick = () => $("#picker").close();
  };
  if (adLink?.p.id === id) ["scent", "vessel"].forEach(g => adLink[g] &&
    $(`#picker-body [data-group="${g}"] [data-val="${adLink[g]}"]`)?.click());
  update();
  const d = $("#picker"); d.showModal ? d.showModal() : d.setAttribute("open", "");
}

function onScent() {
  const s = SCENTS[state.scent], n = $("#scent-note");
  n.hidden = false;
  n.innerHTML = `${s.strength ? `<strong>${T.strengthOf}${LANG === "fr" ? " :" : ":"} ${dots(s.strength)} ${strengthLabel(s.strength)}</strong> · ` : `<strong>${T.seasonal}</strong> · `}${W.note(state.scent)}`;
  n.classList.toggle("soft", s.strength === 1);
}

function onWax() {
  const multi = state.wax === "multi";
  $("#wax-name").textContent = W.wax(state.wax) + (multi ? ` (+${money(state.p.multi)})` : "");
  const d = $("#disclosure");
  d.hidden = false;
  d.classList.remove("flash"); void d.offsetWidth; d.classList.add("flash");
  d.innerHTML = T.disclosure(W.wax(state.wax), multi);
  state.ack = false; $("#ack").checked = false; $("#ack-wrap").hidden = false;
  $("#ack-text").textContent = T.ackWax;
}

function update() {
  const p = state.p;
  const unit = p.price + (state.wax === "multi" ? p.multi : 0);
  $("#q").textContent = state.qty;
  $("#picker-price").textContent = money(unit * state.qty);
  const missing = [];
  if (!state.scent) missing.push(T.missing.scent);
  if (p.vessels && !state.vessel) missing.push(T.missing.vessel);
  if (p.wax && !state.wax) missing.push(T.missing.wax);
  if (p.box && !state.box) missing.push(T.missing.box);
  const btn = $("#picker-buy");
  if (missing.length) { btn.disabled = true; btn.textContent = T.chooseX(missing[0]); return; }
  if (!state.ack) { btn.disabled = true; btn.textContent = T.confirm; return; }
  btn.disabled = false; btn.textContent = T.add;
}

renderGrids();
showAdProduct();
$("#picker-close").addEventListener("click", () => $("#picker").close());
$("#picker").addEventListener("click", e => { if (e.target.id === "picker") $("#picker").close(); });
