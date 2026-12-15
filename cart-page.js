/* Bag page + embedded Stripe checkout */
import { PRODUCTS, linePrice, describe, shippingQuote, SHIPPING, orderHasCandle } from "./catalog.js";
import { CONFIG, getCart, setQty } from "./cart.js";

const $ = s => document.querySelector(s);
const money = n => "$" + n.toFixed(2);

function render() {
  const cart = getCart();
  const list = $("#bag-list");
  if (!cart.length) {
    list.innerHTML = `<p class="intro center">Your bag is empty.</p><p class="center"><a class="btn btn-dark" href="shop.html">Shop the collection</a></p>`;
    $("#bag-summary").hidden = true; return;
  }
  let subtotal = 0, grams = 0;
  list.innerHTML = cart.map((item, i) => {
    const lp = linePrice(item); if (!lp) return "";
    subtotal += lp.unit * lp.qty; grams += lp.product.grams * lp.qty;
    return `<div class="bag-row">
      <img src="${lp.product.img || "logo-moon-mark.png"}" alt="" ${lp.product.img ? "" : 'style="object-fit:contain;padding:14px;background:var(--cream-deep)"'}>
      <div class="bag-info">
        <div class="card-title" style="font-size:1.2rem;">${lp.product.name} <span class="card-tag" style="display:inline">${lp.product.size}</span></div>
        <div class="card-desc" style="margin:2px 0 8px;">${describe(item)}</div>
        <div class="qty"><button data-i="${i}" data-d="-1" aria-label="Fewer">−</button><span>${lp.qty}</span><button data-i="${i}" data-d="1" aria-label="More">+</button>
          <button class="remove" data-i="${i}" data-d="-999">Remove</button></div>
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
  const on = shippingQuote("ON", grams, subtotal, hasCandle);
  const fON = SHIPPING.freeOver.ON, fElse = SHIPPING.freeOver.BC;
  $("#ship-est").textContent = on.error ? on.error
    : subtotal >= fElse ? "Free shipping across Canada!"
    : subtotal >= fON ? "Free in Ontario · elsewhere worked out at checkout"
    : `${money(on.amount)} flat anywhere in Canada (${money(SHIPPING.flat[hasCandle ? "candle" : "small"].NOR)} to the territories)`;
  $("#free-note").textContent = subtotal >= fElse ? "You've unlocked free shipping!"
    : subtotal >= fON ? `Free shipping in Ontario unlocked! Elsewhere in Canada, free over ${money(fElse)}.`
    : `Free shipping on orders over ${money(fON)} in Ontario, or over ${money(fElse)} elsewhere in Canada.`;
}

function mailtoOrder() {
  const lines = getCart().map(item => {
    const lp = linePrice(item); if (!lp) return null;
    return `${lp.qty} × ${lp.product.name} (${lp.product.size}) — ${describe(item)} — ${money(lp.unit * lp.qty)}`;
  }).filter(Boolean);
  lines.push("", "Shipping address:", "", "I understand each piece is hand-poured and may vary from the photos.");
  location.href = `mailto:${CONFIG.ORDER_EMAIL}?subject=${encodeURIComponent("Order request")}&body=${encodeURIComponent(lines.join("\n"))}`;
}

async function startCheckout() {
  if (!CONFIG.WORKER_URL || !CONFIG.STRIPE_PUBLISHABLE_KEY || !window.Stripe) return mailtoOrder();
  const btn = $("#checkout-btn"); btn.disabled = true; btn.textContent = "Loading secure checkout…";
  try {
    const res = await fetch(CONFIG.WORKER_URL + "/create-checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: getCart() })
    });
    const data = await res.json();
    if (!res.ok || !data.clientSecret) throw new Error(data.error || "Checkout unavailable");

    const stripe = Stripe(CONFIG.STRIPE_PUBLISHABLE_KEY);
    const checkout = await stripe.initCheckoutFormSdk({
      clientSecret: data.clientSecret,
      appearance: { theme: "flat", variables: { colorPrimary: "#1E1C19", colorBackground: "#F6F1E7", fontFamily: "Jost, sans-serif", borderRadius: "0px" } }
    });
    // Wallet buttons skip the address-based shipping step, so they're turned off.
    const form = checkout.createForm({ layout: "expanded", expressCheckout: { paymentMethods: { applePay: "never", googlePay: "never" } } });
    $("#bag-wrap").hidden = true; $("#checkout-wrap").hidden = false;
    form.mount("#checkout-form");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const loaded = await checkout.loadActions();
    if (loaded.type !== "success") throw new Error("Checkout unavailable");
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
            if (!r.ok || out.type === "error") throw new Error(out.message || "Shipping unavailable");
            return out;
          });
        } catch (e) { addressDone = false; $("#ship-msg").textContent = e.message; }
      } else if (!status.shippingAddress?.complete && addressDone) addressDone = false;
    });
    form.on("confirm", async event => {
      try { await actions.confirm({ formConfirmEvent: event }); }
      catch (e) { $("#ship-msg").textContent = "Payment didn't go through — please check your details and try again."; }
    });
  } catch (e) {
    btn.disabled = false; btn.textContent = "Checkout";
    $("#checkout-error").textContent = "Online checkout isn't available right now. " + e.message + ". You can send your order by email instead.";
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
  if (!agreeBox.checked) { $("#checkout-error").textContent = "Please tick the box to confirm you've read our policies."; return; }
  return startCheckout();
};
$("#email-order").onclick = () => agreeBox.checked ? mailtoOrder() : ($("#checkout-error").textContent = "Please tick the box to confirm you've read our policies.");
$("#back-to-bag").onclick = () => location.reload();
if (!CONFIG.WORKER_URL) {
  $("#checkout-btn").textContent = "Send order request";
  $("#checkout-note").textContent = "Online payment is opening very soon. For now, send us your bag and we'll confirm shipping and payment by email.";
}
