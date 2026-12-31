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
  // one set on its own has its own shipping prices (see "ship" in catalog.js)
  const shipId = items.length === 1 && Number(items[0].qty) === 1 && linePrice(items[0]).product.ship ? items[0].id : null;
  if (shipId) metadata.ship_id = shipId;

  // If the bag already asked for the province, start with that province's real shipping price
  // instead of the highest one. The address entered at checkout still sets the final price.
  const q = typeof body.province === "string" ? shippingQuote(body.province.toUpperCase(), grams, subtotal, hasCandle, lang, shipId) : null;
  if (q?.error) return json(req, { error: q.error }, 400);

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
    shipping_options: [q ? rate(q.label, q.amount, q.min, q.max)
      : rate(fr ? "Livraison — entrez votre adresse pour la mettre à jour" : "Shipping — enter your address to update", maxShipping(grams, subtotal, hasCandle))],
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
  const q = shippingQuote(String(addr.state || "").toUpperCase(), Number(session.metadata.grams), Number(session.metadata.subtotal), session.metadata.candle !== "0", lang, session.metadata.ship_id || null);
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
const LIST_MAIL = {
  en: {
    subject: "Welcome! I'm so glad you're here",
    title: "Welcome to La-Dih-Dah",
    hello: n => n ? `Hi ${n},` : "Hello,",
    intro: ["I'm Lenka, and I'm so glad you found your way here. Come in, get cozy.",
      "I pour every La-Dih-Dah candle by hand in Rockland, Ontario, because I believe in small moments: a crackling wick, a deep breath, a little time that belongs only to you."],
    yoga: "Your spot on the yoga list is saved, and you'll be among the first to know when our first class is ready. You don't need any experience. Come exactly as you are.",
    list: "You'll be among the first to hear about new scents, market dates and little offers.",
    close: ["Tonight, light a candle and take a few slow breaths. Let's call it our first one together.",
      "And if you'd like to say hello, just reply to this email. I'd love to know what brought you here."],
    sign: "Welcome to the table,",
    foot: "You're receiving this because you signed up at la-dih-dah.com. To leave the list, reply with the word \"unsubscribe\"."
  },
  fr: {
    subject: "Bienvenue !",
    title: "Bienvenue chez La-Dih-Dah",
    hello: n => n ? `Bonjour ${n},` : "Bonjour,",
    intro: ["Je m'appelle Lenka, et je suis tellement heureuse que vous soyez ici. Entrez, installez-vous.",
      "Je coule chaque bougie La-Dih-Dah à la main, à Rockland, en Ontario, parce que je crois aux petits moments : une mèche qui crépite, une grande respiration, un peu de temps rien que pour vous."],
    yoga: "Votre place sur la liste de yoga est réservée, et vous serez parmi les premières personnes à savoir quand notre premier cours sera prêt. Aucune expérience n'est nécessaire. Venez comme vous êtes.",
    list: "Vous serez parmi les premières personnes informées des nouveaux parfums, des dates de marchés et de nos petites offres.",
    close: ["Ce soir, allumez une bougie et prenez quelques respirations lentes. Disons que c'est notre premier moment ensemble.",
      "Et si vous avez envie de me dire bonjour, répondez simplement à ce courriel. J'aimerais beaucoup savoir ce qui vous amène ici."],
    sign: "Bienvenue à ma table,",
    foot: "Vous recevez ce courriel parce que vous vous êtes inscrit(e) sur la-dih-dah.com. Pour quitter la liste, répondez avec le mot « désabonner »."
  }
};
const SHOP_EMAIL = "info@la-dih-dah.com";

async function brevo(env, method, path, body) {
  return fetch("https://api.brevo.com/v3/" + path, { method,
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}) });
}

/* Confirmation to the person + a note to Lenka. Only for people new to the list, so nobody can be
   emailed repeatedly through the form. A failure here never breaks the signup itself. */
async function sendConfirmation(env, record) {
  try {
    // letters only: the form is public, so a "name" must not be able to carry links or code
    const name = /^[\p{L}\p{M}' .-]{1,40}$/u.test(record.name) && !/\.\S/.test(record.name) ? record.name : "";
    // one bilingual email: English first, French second
    const both = [["en", LIST_MAIL.en], ["fr", LIST_MAIL.fr]];
    const lines = m => [m.hello(name), ...m.intro, record.yoga ? m.yoga : m.list, ...m.close];
    const subject = both.map(([, m]) => m.subject).join(" · ");
    const id = "La-Dih-Dah · PO Box 353, STN Main, Rockland ON  K4K 1K4 · " + SHOP_EMAIL;
    const html = `<html lang="en"><body style="margin:0;background:#F6F1E7;padding:32px 16px"><div style="max-width:520px;margin:0 auto;font-family:Georgia,serif;font-size:18px;line-height:1.6;color:#1E1C19">`
      + `<img src="https://la-dih-dah.com/logo-moon.png" alt="La-Dih-Dah" width="150" style="display:block;margin:0 auto 24px">`
      + `<img src="https://la-dih-dah.com/media/film-winterscape.jpg" alt="A La-Dih-Dah candle burning · Une bougie La-Dih-Dah allumée" width="340" style="display:block;width:100%;max-width:340px;height:auto;margin:0 auto 28px;border-radius:6px">`
      + both.map(([l, m]) => `<div lang="${l}"><h1 style="font-weight:normal;font-size:30px;line-height:1.2;text-align:center;margin:0 0 20px">${m.title}</h1>` + lines(m).map(x => `<p>${x}</p>`).join("") + `<p>${m.sign}<br><em>Lenka</em></p></div>`)
          .join(`<hr style="border:0;border-top:1px solid #C9B88F;margin:28px 0">`)
      + `<p style="font-family:Arial,sans-serif;font-size:13px;color:#5A5245;border-top:1px solid #C9B88F;padding-top:16px;margin-top:32px">${LIST_MAIL.en.foot}<br><span lang="fr">${LIST_MAIL.fr.foot}</span><br>${id}</p></div></body></html>`;
    const text = [...both.flatMap(([, m]) => [m.title, ...lines(m), m.sign + "\nLenka", "—"]), ...both.map(([, m]) => m.foot), id].join("\n\n");
    const sender = { name: "Lenka at La-Dih-Dah", email: SHOP_EMAIL };
    const sent = await Promise.all([
      brevo(env, "POST", "smtp/email", { sender, to: [{ email: record.email }], replyTo: { email: SHOP_EMAIL },
        subject, htmlContent: html, textContent: text }),
      brevo(env, "POST", "smtp/email", { sender, to: [{ email: SHOP_EMAIL }],
        subject: record.yoga ? "New yoga sign-up" : "New newsletter sign-up",
        textContent: `${name || "Someone"} (${record.email}) just joined from ${record.lang === "fr" ? "the French site" : "the English site"}.` })
    ]);
    const notes = [];
    for (const r of sent) {
      if (r.ok) { notes.push("sent"); continue; }
      const t = await r.text().catch(() => "");
      console.log("Confirmation email failed", r.status, t);
      let why = {}; try { why = JSON.parse(t); } catch {}
      notes.push(`${r.status} ${why.code || ""} ${String(why.message || "").replace(/[0-9a-f]*[.:][0-9a-f.:]{4,}/gi, "[ip]").slice(0, 160)}`.trim());
    }
    return [...new Set(notes)].join(" / ");
  } catch (err) { console.log("Confirmation email failed", String(err)); return "error " + String(err).slice(0, 80); }
}

async function subscribe(req, env, ctx) {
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
    // already on this list? then no second confirmation
    const newest = Number(record.yoga ? env.BREVO_LIST_YOGA || env.BREVO_LIST_ID : env.BREVO_LIST_ID);
    const before = await brevo(env, "GET", "contacts/" + encodeURIComponent(email)).catch(() => null);
    const known = before && before.ok ? await before.json().catch(() => ({})) : null;
    const isNew = !!before && (before.status === 404 || (!!known && !(known.listIds || []).includes(newest)));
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
    } else if (/\+test\d*@/.test(email)) {
      // the owner's own check (name+test@...): report what the email service answered
      const mail = isNew ? await sendConfirmation(env, record) : `not sent: already on the list (${before ? before.status : "no answer"})`;
      if (env.SUBSCRIBERS) await env.SUBSCRIBERS.put("sub:" + email, JSON.stringify(record));
      return json(req, { ok: true, mail });
    } else if (isNew) {
      const job = sendConfirmation(env, record);
      if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
    }
  }
  if (env.SUBSCRIBERS) await env.SUBSCRIBERS.put("sub:" + email, JSON.stringify(record));
  return json(req, { ok: true });
}

async function status(req, env) {
  const id = new URL(req.url).searchParams.get("session_id") || "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(id)) return json(req, { status: "unknown" }, 400);
  const s = await stripe(env, "GET", "checkout/sessions/" + id);
  return json(req, { status: s.status, email: s.customer_details?.email || null, value: (s.amount_subtotal || 0) / 100 });
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
    const { pathname } = new URL(req.url);
    try {
      if (req.method === "POST" && pathname === "/create-checkout") return await createCheckout(req, env);
      if (req.method === "POST" && pathname === "/shipping") return await updateShipping(req, env);
      if (req.method === "GET" && pathname === "/status") return await status(req, env);
      if (req.method === "POST" && pathname === "/subscribe") return await subscribe(req, env, ctx);
      return json(req, { ok: true, service: "la-dih-dah checkout" });
    } catch (e) {
      return json(req, { type: "error", error: e.message, message: "Something went wrong — please try again." }, 500);
    }
  }
};
