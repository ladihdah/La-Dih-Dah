/* =========================================================
   La-Dih-Dah checkout server (Cloudflare Worker)
   - builds the Stripe checkout from the bag (prices checked here,
     never trusted from the browser)
   - prices shipping from the customer's address + parcel weight
   Secret needed in Cloudflare:  STRIPE_SECRET_KEY  (restricted key)
   ========================================================= */
import { linePrice, describe, shippingQuote, maxShipping, orderHasCandle, words } from "../catalog.js";

const SITE = "https://la-dih-dah.com";
const ALLOWED_ORIGINS = ["https://la-dih-dah.com", "https://www.la-dih-dah.com", "https://ladihdah.github.io"];
const cents = d => Math.round(d * 100);

function cors(req) {
  const o = req.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.includes(o) ? o : SITE,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
const json = (req, body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(req) } });

// Stripe wants form-encoded nested params: a[b][0][c]=x
function encode(obj, prefix, out = []) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") encode(v, key, out);
    else out.push(encodeURIComponent(key) + "=" + encodeURIComponent(v));
  }
  return out.join("&");
}
async function stripe(env, method, path, params) {
  const res = await fetch("https://api.stripe.com/v1/" + path, {
    method,
    headers: { "Authorization": "Bearer " + env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: params ? encode(params) : undefined
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Stripe error");
  return data;
}

function rate(name, amount, min, max) {
  return { shipping_rate_data: {
    display_name: name, type: "fixed_amount",
    fixed_amount: { amount: cents(amount), currency: "cad" },
    // Stripe Tax: shipping is taxed at the customer's GST/HST rate, added on top
    tax_behavior: "exclusive", tax_code: "txcd_92010001",
    ...(min ? { delivery_estimate: { minimum: { unit: "business_day", value: min }, maximum: { unit: "business_day", value: max } } } : {})
  } };
}

async function createCheckout(req, env) {
  const body = await req.json();
  const items = body.items;
  const lang = body.lang === "fr" ? "fr" : "en";
  const fr = lang === "fr", w = words(lang);
  if (!Array.isArray(items) || !items.length || items.length > 30) return json(req, { error: fr ? "Votre sac est vide" : "Your bag is empty" }, 400);
  let subtotal = 0, grams = 0;
  const line_items = [], metadata = {};
  for (const [i, item] of items.entries()) {
    const lp = linePrice(item);
    if (!lp) return json(req, { error: fr ? "Un article de votre sac n'est plus offert — veuillez l'ajouter de nouveau" : "An item in your bag is no longer available — please re-add it" }, 400);
    subtotal += lp.unit * lp.qty; grams += lp.product.grams * lp.qty;
    const details = describe(item);   // order notes for Lenka stay in English
    line_items.push({
      quantity: lp.qty,
      price_data: { currency: "cad", unit_amount: cents(lp.unit), tax_behavior: "exclusive",
        product_data: { name: `${w.name(lp.product.id)} (${w.size(lp.product.id)})`, description: describe(item, lang) } }
    });
    if (i < 40) metadata["item_" + (i + 1)] = `${lp.qty} x ${lp.product.name} ${lp.product.size} | ${details}`.slice(0, 500);
  }
  if (grams > 6500) return json(req, { error: fr ? "Cette commande est trop lourde pour un seul colis — écrivez-nous à info@la-dih-dah.com" : "This order is too heavy for one parcel — please email info@la-dih-dah.com" }, 400);
  metadata.lang = lang;
  metadata.grams = String(grams);
  metadata.subtotal = subtotal.toFixed(2);
  const hasCandle = orderHasCandle(items);
  metadata.candle = hasCandle ? "1" : "0";

  const session = await stripe(env, "POST", "checkout/sessions", {
    mode: "payment",
    ui_mode: "form",
    line_items,
    // Stripe Tax works out GST/HST from the shipping address (13% ON, 14% NS, 15% NB/NL/PE, 5% elsewhere)
    automatic_tax: { enabled: true },
    metadata,
    payment_intent_data: { metadata },
    shipping_address_collection: { allowed_countries: ["CA"] },
    // Placeholder until the address is entered: the highest rate for this weight,
    // so an order can never slip through with shipping undercharged.
    shipping_options: [rate(fr ? "Livraison — entrez votre adresse pour la mettre à jour" : "Shipping — enter your address to update", maxShipping(grams, subtotal, hasCandle))],
    ...(fr ? { locale: "fr-CA" } : {}),
    phone_number_collection: { enabled: true },
    return_url: `${SITE}/${fr ? "fr/" : ""}order-complete.html?session_id={CHECKOUT_SESSION_ID}`
  });
  return json(req, { clientSecret: session.client_secret });
}

async function updateShipping(req, env) {
  const { checkout_session_id, shipping_details } = await req.json();
  if (!/^cs_[A-Za-z0-9_]+$/.test(checkout_session_id || "")) return json(req, { type: "error", message: "Invalid checkout" }, 400);
  const session = await stripe(env, "GET", "checkout/sessions/" + checkout_session_id);
  if (session.status !== "open") return json(req, { type: "error", message: session.metadata?.lang === "fr" ? "Ce paiement a expiré — veuillez actualiser la page" : "This checkout has expired — please refresh" }, 400);
  const lang = session.metadata.lang === "fr" ? "fr" : "en";
  const addr = shipping_details?.address || {};
  if (addr.country !== "CA") return json(req, { type: "error", message: lang === "fr" ? "Nous livrons au Canada seulement pour le moment." : "We currently ship within Canada only." });
  const q = shippingQuote(String(addr.state || "").toUpperCase(), Number(session.metadata.grams), Number(session.metadata.subtotal), session.metadata.candle !== "0", lang);
  if (q.error) return json(req, { type: "error", message: q.error });
  await stripe(env, "POST", "checkout/sessions/" + checkout_session_id, {
    shipping_options: [rate(q.label, q.amount, q.min, q.max), ...(q.express ? [rate(q.express.label, q.express.amount, q.express.min, q.express.max)] : [])]
  });
  return json(req, { type: "object", value: { succeeded: true } });
}

/* Newsletter signup.
   Sends the contact to Brevo (the newsletter service) when BREVO_API_KEY is set as a secret in Cloudflare:
     BREVO_LIST_ID      list everyone joins            (required, a number from Brevo → Contacts → Lists)
     BREVO_LIST_FR      list for French-speaking signups (optional)
     BREVO_LIST_YOGA    list for people who want yoga news (optional)
   Also keeps a copy in the KV namespace SUBSCRIBERS if it is bound.
   Each record keeps proof of consent (CASL): date, exact wording shown, and the page. No IP address is kept. */
async function subscribe(req, env) {
  if (!env.BREVO_API_KEY && !env.SUBSCRIBERS) return json(req, { ok: false, error: "Signup isn't switched on yet" }, 503);
  const b = await req.json().catch(() => ({}));
  if (b.website) return json(req, { ok: true });                       // bot trap: pretend success
  const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(req, { ok: false, error: "Invalid email" }, 400);
  if (b.consent !== true) return json(req, { ok: false, error: "Consent is required" }, 400);
  const record = {
    email, name: String(b.name || "").trim().slice(0, 60),
    consented_at: new Date().toISOString(),
    consent_text: String(b.consent_text || "").slice(0, 300),
    page: String(b.page || "").slice(0, 100),
    lang: b.lang === "fr" ? "fr" : "en",
    yoga: b.yoga === true,
    status: "subscribed"
  };
  if (env.BREVO_API_KEY) {
    const lists = [env.BREVO_LIST_ID, record.lang === "fr" && env.BREVO_LIST_FR, record.yoga && env.BREVO_LIST_YOGA]
      .filter(Boolean).map(Number).filter(n => n > 0);
    const r = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", "accept": "application/json" },
      body: JSON.stringify({ email, updateEnabled: true, listIds: lists,
        attributes: record.name ? { FIRSTNAME: record.name } : {} })
    });
    if (!r.ok && r.status !== 204) {
      const t = await r.text().catch(() => "");
      console.log("Brevo signup failed", r.status, t);
      let code = ""; try { code = JSON.parse(t).code || ""; } catch {}
      if (!env.SUBSCRIBERS) return json(req, { ok: false, error: `Brevo ${r.status} ${code}`.trim() }, 502);
    }
  }
  if (env.SUBSCRIBERS) await env.SUBSCRIBERS.put("sub:" + email, JSON.stringify(record));
  return json(req, { ok: true });
}

async function status(req, env) {
  const id = new URL(req.url).searchParams.get("session_id") || "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return json(req, { status: "unknown" }, 400);
  const s = await stripe(env, "GET", "checkout/sessions/" + id);
  return json(req, { status: s.status, email: s.customer_details?.email || null });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const { pathname } = new URL(req.url);
    try {
      if (req.method === "POST" && pathname === "/create-checkout") return await createCheckout(req, env);
      if (req.method === "POST" && pathname === "/shipping") return await updateShipping(req, env);
      if (req.method === "GET" && pathname === "/status") return await status(req, env);
      if (req.method === "POST" && pathname === "/subscribe") return await subscribe(req, env);
      return json(req, { ok: true, service: "la-dih-dah checkout" });
    } catch (e) {
      return json(req, { type: "error", error: e.message, message: "Something went wrong — please try again." }, 500);
    }
  }
};
