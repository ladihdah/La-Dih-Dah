// Search & sharing tags for every page, English and French.
// Run AFTER tools/build_fr.py:   python3 tools/build_fr.py && node tools/build_seo.mjs
// Adds (between <!-- seo --> markers in <head>): description, canonical link, EN/FR alternates,
// social-share previews (Facebook/Instagram/Pinterest), and structured data that Google and
// AI search tools (ChatGPT, Claude, Perplexity) read. Also writes sitemap.xml, robots.txt, llms.txt.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCTS, SCENTS, words } from "../catalog.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://la-dih-dah.com";
const TODAY = new Date().toISOString().slice(0, 10);

// Pages: [file, index?, EN description, FR description, share image]
const PAGES = [
  ["index.html", true,
   "Hand-poured coconut wax candles with crackling wood wicks, made in small batches in Rockland, Ontario. Signature scents, ritual gift boxes, tealights and wax melts. From my table to yours.",
   "Bougies en cire de coco coulées à la main, avec mèches de bois crépitantes, faites en petits lots à Rockland, en Ontario. Parfums signature, coffrets rituels, lampions et fondants. De ma table à la vôtre.",
   "media/collection-banner.jpg"],
  ["shop.html", true,
   "Shop small-batch candles hand-poured in Ontario: choose your scent, vessel and wax colour. Ritual gift boxes, tealights and wax melts. Shipping across Canada.",
   "Magasinez des bougies coulées à la main en petits lots en Ontario : choisissez votre parfum, votre contenant et la couleur de la cire. Coffrets rituels, lampions et fondants. Livraison partout au Canada.",
   "media/collection-banner.jpg"],
  ["scents.html", true,
   "Winterscape, Sensual Amber, Amber Driftwood, seasonal Pumpkin Caramel and the new Charred Patchouli: scent notes and strength for every La-Dih-Dah candle.",
   "Paysage d'hiver, Ambre sensuel, Ambre et bois flotté, Citrouille caramel (saisonnier) et le nouveau Patchouli fumé : notes et intensité de chaque bougie La-Dih-Dah.",
   "media/charred-patchouli.jpg"],
  ["story.html", true,
   "La-Dih-Dah began at one kitchen table in Rockland, Ontario. Every candle is hand-poured by Lenka in small batches, made with intention for the little rituals at home.",
   "La-Dih-Dah est né autour d'une table de cuisine à Rockland, en Ontario. Chaque bougie est coulée à la main par Lenka, en petits lots, avec intention, pour les petits rituels de la maison.",
   "hand-poured.jpeg"],
  ["yoga.html", true,
   "La-Dih-Dah Yoga is coming soon: short, gentle online hatha classes to follow at home by candlelight, from Rockland, Ontario. Join the first-class list.",
   "La-Dih-Dah Yoga arrive bientôt : de courtes séances de hatha yoga en ligne, à suivre à la maison à la lueur d’une bougie, depuis Rockland, en Ontario.",
   "yoga-mat.png"],
  ["care-contact.html", true,
   "How to care for a wood-wick candle (trim, first burn, burn time) and how to reach La-Dih-Dah for custom orders and market dates.",
   "Comment entretenir une bougie à mèche de bois (taille, premier allumage, durée) et comment joindre La-Dih-Dah pour les commandes personnalisées et les marchés.",
   "media/collection-banner.jpg"],
  ["policies.html", true,
   "La-Dih-Dah shipping rates, delivery times, returns and terms of sale for orders across Canada.",
   "Frais et délais de livraison, retours et conditions de vente de La-Dih-Dah pour les commandes partout au Canada.",
   "media/collection-banner.jpg"],
  ["privacy.html", true,
   "How La-Dih-Dah collects, uses and protects your personal information.",
   "Comment La-Dih-Dah recueille, utilise et protège vos renseignements personnels.",
   "media/collection-banner.jpg"],
  ["valentine.html", true,
   "Sensual Amber for Valentine's Day: our 15 oz Signature candle in matte black, or a pair of 9 oz candles to share. Hand-poured in Rockland, Ontario.",
   "Ambre sensuel pour la Saint-Valentin : notre bougie Signature de 15 oz en noir mat, ou un duo de bougies de 9 oz à partager. Coulées à la main à Rockland, en Ontario.",
   "media/valentine-signature.jpg"],
  ["valentine-bag.html", false, "Your Valentine's bag.", "Votre sac de la Saint-Valentin.", "media/valentine-signature.jpg"],
  ["cart.html", false, "Your La-Dih-Dah shopping bag.", "Votre sac La-Dih-Dah.", "media/collection-banner.jpg"],
  ["order-complete.html", false, "Thank you for your order.", "Merci pour votre commande.", "media/collection-banner.jpg"],
];

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const url = (lang, file) => `${SITE}/${lang === "fr" ? "fr/" : ""}${file === "index.html" ? "" : file}`;

const org = lang => ({
  "@type": "Store",
  "@id": SITE + "/#business",
  name: "La-Dih-Dah",
  url: SITE + "/",
  logo: SITE + "/logo-moon.png",
  image: SITE + "/media/collection-banner.jpg",
  email: "info@la-dih-dah.com",
  slogan: lang === "fr" ? "De ma table à la vôtre." : "From my table to yours.",
  description: lang === "fr"
    ? "Petite entreprise artisanale de bougies coulées à la main en Ontario : cire de coco, mèches de bois crépitantes, petits lots."
    : "Small artisan business hand-pouring coconut wax candles with crackling wood wicks in small batches in Ontario, Canada.",
  founder: { "@type": "Person", name: "Lenka" },
  // Business mailing address (PO box). The home street address is intentionally never published.
  address: { "@type": "PostalAddress", postOfficeBoxNumber: "353", streetAddress: "PO Box 353, STN Main", addressLocality: "Rockland", addressRegion: "ON", postalCode: "K4K 1K4", addressCountry: "CA" },
  areaServed: { "@type": "Country", name: "Canada" },
  currenciesAccepted: "CAD",
  knowsLanguage: ["en", "fr"]
});

function productsLd(lang) {
  const w = words(lang);
  return PRODUCTS.map(p => ({
    "@type": "Product",
    name: `${w.name(p.id)} · ${w.size(p.id)}`,
    description: w.desc(p.id),
    image: p.img ? SITE + "/" + p.img : undefined,
    brand: { "@type": "Brand", name: "La-Dih-Dah" },
    category: p.section !== "small" ? "Candles" : p.id.startsWith("melt") ? "Wax melts" : p.id.startsWith("tea") ? "Tealights" : "Candles",
    offers: {
      "@type": "Offer", price: p.price.toFixed(2), priceCurrency: "CAD",
      availability: "https://schema.org/InStock",
      url: url(lang, p.page || "shop.html"),
      seller: { "@id": SITE + "/#business" }
    }
  }));
}

function block(file, index, desc, img, lang) {
  const self = url(lang, file);
  const title = (fs.readFileSync(path.join(ROOT, lang === "fr" ? "fr" : "", file), "utf8").match(/<title>([^<]*)<\/title>/) || [])[1] || "La-Dih-Dah";
  const graph = [org(lang), { "@type": "WebSite", "@id": SITE + "/#website", name: "La-Dih-Dah", url: SITE + "/", inLanguage: ["en-CA", "fr-CA"], publisher: { "@id": SITE + "/#business" } }];
  if (file === "shop.html") graph.push(...productsLd(lang));
  const lines = [
    `<meta name="description" content="${esc(desc)}">`,
    index ? `<link rel="canonical" href="${self}">` : `<meta name="robots" content="noindex">`,
    `<link rel="alternate" hreflang="en-CA" href="${url("en", file)}">`,
    `<link rel="alternate" hreflang="fr-CA" href="${url("fr", file)}">`,
    `<link rel="alternate" hreflang="x-default" href="${url("en", file)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="La-Dih-Dah">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${self}">`,
    `<meta property="og:image" content="${SITE}/${img}">`,
    `<meta property="og:locale" content="${lang === "fr" ? "fr_CA" : "en_CA"}">`,
    `<meta property="og:locale:alternate" content="${lang === "fr" ? "en_CA" : "fr_CA"}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph })}</script>`
  ];
  return "<!-- seo -->\n" + lines.join("\n") + "\n<!-- /seo -->\n";
}

for (const lang of ["en", "fr"]) {
  for (const [file, index, en, fr, img] of PAGES) {
    const p = path.join(ROOT, lang === "fr" ? "fr" : "", file);
    let html = fs.readFileSync(p, "utf8");
    html = html.replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->\n?/, "");
    html = html.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?/g, "");   // old alternates
    html = html.replace("</head>", block(file, index, lang === "fr" ? fr : en, img, lang) + "</head>");
    fs.writeFileSync(p, html);
  }
}

// Pages that must never show up in search
for (const f of ["coming-soon.html", "index-full-site.html"]) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  let h = fs.readFileSync(p, "utf8");
  if (!h.includes('name="robots"')) fs.writeFileSync(p, h.replace("</head>", '<meta name="robots" content="noindex">\n</head>'));
}

// sitemap.xml with EN/FR pairs
const sm = ['<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
for (const [file, index] of PAGES) {
  if (!index) continue;
  for (const lang of ["en", "fr"]) {
    sm.push(`  <url><loc>${url(lang, file)}</loc><lastmod>${TODAY}</lastmod>` +
      `<xhtml:link rel="alternate" hreflang="en-CA" href="${url("en", file)}"/>` +
      `<xhtml:link rel="alternate" hreflang="fr-CA" href="${url("fr", file)}"/></url>`);
  }
}
sm.push("</urlset>");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sm.join("\n") + "\n");

// robots.txt: welcome search engines and AI search assistants
fs.writeFileSync(path.join(ROOT, "robots.txt"), `# La-Dih-Dah welcomes search engines and AI search assistants.
User-agent: *
Allow: /
Disallow: /cart.html
Disallow: /valentine-bag.html
Disallow: /fr/valentine-bag.html
Disallow: /order-complete.html
Disallow: /fr/cart.html
Disallow: /fr/order-complete.html
Disallow: /coming-soon.html
Disallow: /index-full-site.html
Disallow: /tools/
Disallow: /checkout-worker/

# AI search (answers in ChatGPT, Claude, Perplexity, Google AI)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: PerplexityBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`);

// llms.txt: a plain summary AI assistants can read in one go
const w = words("en");
const scents = Object.entries(SCENTS).map(([k, s]) => `- ${s.name}${s.seasonal ? " (seasonal, limited)" : ""}: ${s.note}`).join("\n");
const prods = PRODUCTS.map(p => `- ${w.name(p.id)} (${w.size(p.id)}): CAD $${p.price.toFixed(2)}. ${w.desc(p.id)}`).join("\n");
fs.writeFileSync(path.join(ROOT, "llms.txt"), `# La-Dih-Dah

> Small-batch, hand-poured candles from Rockland, Ontario, Canada. Coconut wax blend, crackling wood wicks, boho style. Made by one maker, Lenka. "From my table to yours." Bilingual (English/French) shop at ${SITE}, shipping across Canada.

## About
- Handmade in small batches in Rockland, Ontario (not mass-produced).
- Coconut wax blend; crackling wood wicks on all candles (tealights excepted).
- Customers choose scent, vessel (clear, black or frosted, depending on the size; the 8 oz Madison and 13 oz Apothecary come in clear only) and wax colour, including layered multi-colour.
- Colours not on hand are poured to order (allow up to 7 days before shipping).
- Contact: info@la-dih-dah.com. Mailing address: PO Box 353, STN Main, Rockland ON K4K 1K4. Also sells at local markets.
- La-Dih-Dah Yoga (hatha yoga, mindful movement) is coming soon to Rockland.

## Scents
${scents}
- Charred Patchouli (coming soon): earthy patchouli with a softly smoky edge.

## Products and prices
${prods}

## Shipping
- Ships within Canada (Quebec coming soon). Flat rates by region: tealights/melts only $4.95 in Ontario, $6.95 other provinces; with any candle or Ritual Box $13.95 Ontario, $17.95 Quebec/Atlantic, $20.95 Prairies, $23.95 BC ($34.95 territories).
- Free shipping over $75 in Ontario and over $150 in the other provinces, $175 in the territories (products, before tax).

## Pages
- [Shop](${SITE}/shop.html)
- [Valentine's Day](${SITE}/valentine.html)
- [Scents](${SITE}/scents.html)
- [Our Story](${SITE}/story.html)
- [Candle care & contact](${SITE}/care-contact.html)
- [Shipping & policies](${SITE}/policies.html)
- [Français](${SITE}/fr/)
`);
console.log("SEO tags, sitemap.xml, robots.txt and llms.txt written");
