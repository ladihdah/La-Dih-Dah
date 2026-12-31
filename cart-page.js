/* Bag page + embedded Stripe checkout */
import { PRODUCTS, linePrice, describe, shippingQuote, SHIPPING, orderHasCandle, words } from "./catalog.js";
import { CONFIG, getCart, setQty } from "./cart.js";

const LANG = (document.documentElement.lang || "en").startsWith("fr") ? "fr" : "en";
const FRN = LANG === "fr", W = words(LANG);
const asset = path => new URL("./" + path, import.meta.url).href;
const $ = s => document.querySelector(s);
const money = n => FRN ? n.toFixed(2).replace(".", ",") + " $" : "$" + n.toFixed(2);
const T = FRN ? {
  empty: "Votre sac est vide.", shop: "Magasiner la collection", fewer: "Moins", more: "Plus", remove: "Retirer",
  freeAll: "Livraison gratuite dans toutes les provinces!", freeAllT: "Livraison gratuite partout où nous livrons au Canada!", freeON: "Gratuite en Ontario · ailleurs, calculée au paiement",
  flat: (a, lo, hi) => `${money(a)} en Ontario · ${money(lo)} à ${money(hi)} ailleurs, calculée au paiement`,
  unlocked: "Vous avez droit à la livraison gratuite!",
  unlockedProv: f => `Livraison gratuite dans toutes les provinces! Dans les territoires, gratuite à partir de ${money(f)}.`,
  unlockedON: f => `Livraison gratuite en Ontario! Dans les autres provinces, gratuite à partir de ${money(f)}.`,
  freeNote: (a, b, c) => `Livraison gratuite pour les commandes de ${money(a)} et plus en Ontario, de ${money(b)} et plus dans les autres provinces, ou de ${money(c)} et plus dans les territoires.`,
  subject: "Demande de commande", address: "Adresse de livraison :",
  ackMail: "Je comprends que chaque pièce est coulée à la main et peut varier des photos.",
  loading: "Chargement du paiement sécurisé…", unavailable: "Paiement non disponible", shipUnavail: "Livraison non disponible",
  payFail: "Le paiement n'a pas fonctionné — vérifiez vos renseignements et réessayez.", checkout: "Passer à la caisse",
  noOnline: m => "Le paiement en ligne n'est pas disponible pour le moment. " + m + ". Vous pouvez plutôt envoyer votre commande par courriel.",
  tick: "Veuillez cocher la case pour confirmer que vous avez lu nos politiques.",
  sendReq: "Envoyer la demande de commande",
  soonPay: "Le paiement en ligne ouvre très bientôt. D'ici là, envoyez-nous votre sac et nous confirmerons la livraison et le paiement par courriel."
} : {
  empty: "Your bag is empty.", shop: "Shop the collection", fewer: "Fewer", more: "More", remove: "Remove",
  freeAll: "Free shipping to every province!", freeAllT: "Free shipping anywhere we ship in Canada!", freeON: "Free in Ontario · elsewhere worked out at checkout",
  flat: (a, lo, hi) => `${money(a)} in Ontario · ${money(lo)}–${money(hi)} elsewhere, worked out at checkout`,
  unlocked: "You've unlocked free shipping!",
  unlockedProv: f => `You've unlocked free shipping to every province! Territories: free over ${money(f)}.`,
  unlockedON: f => `Free shipping in Ontario unlocked! Other provinces: free over ${money(f)}.`,
  freeNote: (a, b, c) => `Free shipping on orders over ${money(a)} in Ontario, ${money(b)} in the other provinces, or ${money(c)} in the territories.`,
  subject: "Order request", address: "Shipping address:",
  ackMail: "I understand each piece is hand-poured and may vary from the photos.",
  loading: "Loading secure checkout…", unavailable: "Checkout unavailable", shipUnavail: "Shipping unavailable",
  payFail: "Payment didn't go through — please check your details and try again.", checkout: "Checkout",
  noOnline: m => "Online checkout isn't available right now. " + m + ". You can send your order by email instead.",
  tick: "Please tick the box to confirm you've read our policies.",
  sendReq: "Send order request",
  soonPay: "Online payment is opening very soon. For now, send us your bag and we'll confirm shipping and payment by email."
};

function render() {
  const cart = getCart();
  const list = $("#bag-list");
  if (!cart.length) {
    list.innerHTML = `<p class="intro center">${T.empty}</p><p class="center"><a class="btn btn-dark" href="shop.html">${T.shop}</a></p>`;
    $("#bag-summary").hidden = true; return;
  }
  let subtotal = 0, grams = 0;
  list.innerHTML = cart.map((item, i) => {
    const lp = linePrice(item); if (!lp) return "";
    subtotal += lp.unit * lp.qty; grams += lp.product.grams * lp.qty;
    return `<div class="bag-row">
      <img src="${asset(lp.product.img || "logo-moon-mark.png")}" alt="" ${lp.product.img ? "" : 'style="object-fit:contain;padding:14px;background:var(--cream-deep)"'}>
      <div class="bag-info">
        <div class="card-title" style="font-size:1.2rem;">${W.name(lp.product.id)} <span class="card-tag" style="display:inline">${W.size(lp.product.id)}</span></div>
        <div class="card-desc" style="margin:2px 0 8px;">${describe(item, LANG)}</div>
        <div class="qty"><button data-i="${i}" data-d="-1" aria-label="${T.fewer}">−</button><span>${lp.qty}</span><button data-i="${i}" data-d="1" aria-label="${T.more}">+</button>
          <button class="remove" data-i="${i}" data-d="-999">${T.remove}</button></div>
      </div>
      <div class="price">${money(lp.unit * lp.qty)}</div>
    </div>`;
  }).join("");
  list.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const i = +b.dataset.i, c = getCart()[i]; setQty(i, (c?.qty || 0) + +b.dataset.d); render();
  });
  $("#bag-summary").hidden = false;
  $("#subtotal").textContent = money(subtotal);
  const hasCandle = orderHasCandle(getCart());
  const on = shippingQuote("ON", grams, subtotal, hasCandle, LANG);
  const fON = SHIPPING.freeOver.ON, fElse = SHIPPING.freeOver.BC, fNor = SHIPPING.freeOver.NOR;
  $("#ship-est").textContent = on.error ? on.error
    : subtotal >= fNor ? T.freeAllT
    : subtotal >= fElse ? T.freeAll
    : subtotal >= fON ? T.freeON
    : T.flat(on.amount, ...(r => [Math.min(...r), Math.max(...r)])(
        Object.entries(SHIPPING.flat[hasCandle ? "candle" : "small"]).filter(([k]) => k !== "ON" && k !== "NOR").map(([, v]) => v)));
  $("#free-note").textContent = subtotal >= fNor ? T.unlocked
    : subtotal >= fElse ? T.unlockedProv(fNor)
    : subtotal >= fON ? T.unlockedON(fElse)
    : T.freeNote(fON, fElse, fNor);
}

function mailtoOrder() {
  const lines = getCart().map(item => {
    const lp = linePrice(item); if (!lp) return null;
    return `${lp.qty} × ${W.name(lp.product.id)} (${W.size(lp.product.id)}) — ${describe(item, LANG)} — ${money(lp.unit * lp.qty)}`;
  }).filter(Boolean);
  lines.push("", T.address, "", T.ackMail);
  location.href = `mailto:${CONFIG.ORDER_EMAIL}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

async function startCheckout() {
  if (!CONFIG.WORKER_URL || !CONFIG.STRIPE_PUBLISHABLE_KEY || !window.Stripe) return mailtoOrder();
  const btn = $("#checkout-btn"); btn.disabled = true; btn.textContent = T.loading;
  try {
    const res = await fetch(CONFIG.WORKER_URL + "/create-checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: getCart(), lang: LANG })
    });
    const data = await res.json();
    if (!res.ok || !data.clientSecret) throw new Error(data.error || T.unavailable);

    const stripe = Stripe(CONFIG.STRIPE_PUBLISHABLE_KEY, FRN ? { locale: "fr-CA" } : {});
    const checkout = await stripe.initCheckoutFormSdk({
      clientSecret: data.clientSecret,
      appearance: { theme: "flat", variables: { colorPrimary: "#1E1C19", colorBackground: "#F6F1E7", fontFamily: "Jost, sans-serif", borderRadius: "0px" } }
    });
    // Wallet buttons skip the address-based shipping step, so they're turned off.
    const form = checkout.createForm({ layout: "expanded", expressCheckout: { paymentMethods: { applePay: "never", googlePay: "never" } } });
    window.lddTrack?.("InitiateCheckout", { value: getCart().reduce((n, it) => { const l = linePrice(it); return l ? n + l.unit * l.qty : n; }, 0), currency: "CAD" });
    $("#bag-wrap").hidden = true; $("#checkout-wrap").hidden = false;
    form.mount("#checkout-form");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const loaded = await checkout.loadActions();
    if (loaded.type !== "success") throw new Error(T.unavailable);
    const actions = loaded.actions;
    let addressDone = false;
    form.on("change", async ({ value, status }) => {
      if (status.shippingAddress?.complete && !addressDone) {
        addressDone = true;
        $("#ship-msg").textContent = "";
        try {
          await actions.runServerUpdate(async () => {
            const r = await fetch(CONFIG.WORKER_URL + "/shipping", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ checkout_session_id: actions.getSession().id, shipping_details: value.shippingAddress })
            });
            const out = await r.json();
            if (!r.ok || out.type === "error") throw new Error(out.message || T.shipUnavail);
            return out;
          });
        } catch (e) { addressDone = false; $("#ship-msg").textContent = e.message; }
      } else if (!status.shippingAddress?.complete && addressDone) addressDone = false;
    });
    form.on("confirm", async event => {
      try { await actions.confirm({ formConfirmEvent: event }); }
      catch (e) { $("#ship-msg").textContent = T.payFail; }
    });
  } catch (e) {
    btn.disabled = false; btn.textContent = T.checkout;
    $("#checkout-error").textContent = T.noOnline(e.message);
    $("#email-order").hidden = false;
  }
}

render();
document.addEventListener("cart:change", render);
const agreeBox = $("#agree");
const syncAgree = () => { $("#checkout-btn").disabled = !agreeBox.checked; };
agreeBox.addEventListener("change", () => { syncAgree(); if (agreeBox.checked) $("#checkout-error").textContent = ""; });
syncAgree();
$("#checkout-btn").onclick = () => {
  if (!agreeBox.checked) { $("#checkout-error").textContent = T.tick; return; }
  return startCheckout();
};
$("#email-order").onclick = () => agreeBox.checked ? mailtoOrder() : ($("#checkout-error").textContent = T.tick);
$("#back-to-bag").onclick = () => location.reload();
if (!CONFIG.WORKER_URL) {
  $("#checkout-btn").textContent = T.sendReq;
  $("#checkout-note").textContent = T.soonPay;
}
