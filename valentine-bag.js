/* The simpler Valentine's bag: pick, province, full total, pay. Prices come from catalog.js;
   the checkout server checks them again and the address entered there sets the final shipping and tax. */
import { PRODUCTS, linePrice, shippingQuote} from "./catalog.js?v=4";
import { CONFIG } from "./cart.js";

const FR = document.documentElement.lang === "fr", LANG = FR ? "fr" : "en";
const $ = s => document.getElementById(s);
const money = n => FR ? n.toFixed(2).replace(".", ",") + "\u00a0$" : "$" + n.toFixed(2);
const T = FR ? {
  free: "Gratuite", tick: "Veuillez cocher la case pour accepter les politiques.", loading: "Chargement…", pay: "Passer au paiement sécurisé",
  fail: "Le paiement en ligne ne répond pas. Réessayez, ou écrivez-nous à info@la-dih-dah.com.",
  payFail: "Le paiement n'a pas fonctionné. Vérifiez vos renseignements et réessayez."
} : {
  free: "Free", tick: "Please tick the box to agree to the policies.", loading: "Loading…", pay: "Go to secure payment",
  fail: "Online payment isn't answering. Please try again, or email info@la-dih-dah.com.",
  payFail: "Payment didn't go through. Please check your details and try again."
};
const SIG = { id: "signature", scent: "amber", vessel: "black", wax: "white" };
const ITEMS = {
  signature: [{ ...SIG, n: 1 }],
  set15: [{ id: "set15", scent: "amber", n: 1 }],
  pair9: [{ id: "pair9", scent: "amber", n: 1 }]
};
const MAX = { signature: 4, set15: 1, pair9: 2 };   // what fits in one parcel
const TAX = { ON: .13, NS: .14, NB: .15, NL: .15, PE: .15 };   // everywhere else 5% GST

const picked = () => document.querySelector("input[name=pick]:checked").value;
const items = () => ITEMS[picked()].map(({ n, ...it }) => ({ ...it, qty: n * (Number($("qty").value) || 1) }));

function fillQty() {
  const keep = Math.min(Number($("qty").value) || 1, MAX[picked()]);
  $("qty").innerHTML = Array.from({ length: MAX[picked()] }, (_, i) => `<option>${i + 1}</option>`).join("");
  $("qty").value = keep;
  $("qty").parentElement.hidden = MAX[picked()] === 1;
}
function render() {
  let sub = 0, grams = 0;
  for (const it of items()) { const lp = linePrice(it); sub += lp.unit * lp.qty; grams += lp.product.grams * lp.qty; }
  sub = Math.round(sub * 100) / 100;
  const q = shippingQuote($("prov").value, grams, sub, true, LANG, picked() === "set15" ? "set15" : null);
  const tax = Math.round((sub + q.amount) * (TAX[$("prov").value] || .05) * 100) / 100;
  $("s-price").textContent = money(sub);
  $("s-ship").textContent = q.amount ? money(q.amount) : T.free;
  $("s-tax").textContent = money(tax);
  $("s-total").textContent = money(sub + q.amount + tax);
}

async function pay() {
  $("err").textContent = "";
  if (!$("agree").checked) { $("err").textContent = T.tick; return; }
  const btn = $("pay"); btn.disabled = true; btn.textContent = T.loading;
  try {
    const res = await fetch(CONFIG.WORKER_URL + "/create-checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items(), lang: LANG, province: $("prov").value })
    });
    const data = await res.json();
    if (!res.ok || !data.clientSecret) throw new Error(data.error || "checkout");
    const stripe = Stripe(CONFIG.STRIPE_PUBLISHABLE_KEY, FR ? { locale: "fr-CA" } : {});
    const checkout = await stripe.initCheckoutFormSdk({
      clientSecret: data.clientSecret,
      appearance: { theme: "flat", variables: { colorPrimary: "#2B1220", colorBackground: "#FFFFFF", fontFamily: "Jost, sans-serif", borderRadius: "0px" } }
    });
    // Wallet buttons skip the address-based shipping step, so they're turned off.
    const form = checkout.createForm({ layout: "expanded", expressCheckout: { paymentMethods: { applePay: "never", googlePay: "never" } } });
    window.lddTrack?.("InitiateCheckout", { value: items().reduce((n, it) => { const l = linePrice(it); return n + l.unit * l.qty; }, 0), currency: "CAD" });
    $("bag").hidden = true; $("payment").hidden = false;
    form.mount("#checkout-form"); window.scrollTo(0, 0);
    const loaded = await checkout.loadActions();
    if (loaded.type !== "success") throw new Error("load");
    const actions = loaded.actions;
    let done = false;
    form.on("change", async ({ value, status }) => {
      if (status.shippingAddress?.complete && !done) {
        done = true; $("ship-msg").textContent = "";
        try {
          await actions.runServerUpdate(async () => {
            const r = await fetch(CONFIG.WORKER_URL + "/shipping", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ checkout_session_id: actions.getSession().id, shipping_details: value.shippingAddress })
            });
            const out = await r.json();
            if (!r.ok || out.type === "error") throw new Error(out.message || T.fail);
            return out;
          });
        } catch (e) { done = false; $("ship-msg").textContent = e.message; }
      } else if (!status.shippingAddress?.complete && done) done = false;
    });
    form.on("confirm", async event => {
      try { await actions.confirm({ formConfirmEvent: event }); }
      catch { $("ship-msg").textContent = T.payFail; }
    });
  } catch (e) {
    console.error(e);
    $("payment").hidden = true; $("bag").hidden = false;
    btn.disabled = false; btn.textContent = T.pay; $("err").textContent = T.fail + " (" + String(e.message || e).slice(0, 160) + ")";
  }
}

const pairInput = document.querySelector("input[value=pair9]");
if (PRODUCTS.find(p => p.id === "pair9").soldOut) pairInput.disabled = true;
const want = [...document.querySelectorAll("input[name=pick]")].find(i => i.value === new URLSearchParams(location.search).get("pick"));
if (want && !want.disabled) want.checked = true;
document.querySelectorAll("input[name=pick]").forEach(i => i.addEventListener("change", () => { fillQty(); render(); }));
$("qty").addEventListener("change", render);
$("prov").addEventListener("change", render);
$("agree").addEventListener("change", () => { $("err").textContent = ""; });
$("pay").addEventListener("click", pay);
$("unpay").addEventListener("click", e => { e.preventDefault(); location.reload(); });
fillQty(); render();
