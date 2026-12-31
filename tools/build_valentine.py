"""Writes the Valentine's page and bag, English and French.
Run from the repo root: python3 tools/build_valentine.py && node tools/build_seo.mjs"""
EN = dict(lang='en', t='Sensual Amber for Valentine’s Day',
 a1='A lit Sensual Amber candle in black glass beside a red rose and a glass of wine',
 a2='Two lit Sensual Amber candles, one black and one frosted, with rose petals on a copper tray',
 h1='This Valentine’s Day, make time.', sub='Sensual Amber, our 15 oz Signature candle in matte black.',
 p1='$49.95', u1='plus shipping and tax', b1='Get this candle', gift='With every order, a thank-you gift from Lenka: two hand-poured tealights.',
 set='<b>With wax melts, $69.95:</b> the same candle and a six-cube pack of Sensual Amber melts for your warmer. Free shipping in Ontario, $6.90 to $23.90 elsewhere in Canada.', bs='Get the candle and melts',
 by='Order by January 29 to have it for Valentine’s Day. For British Columbia and the territories, order by January 20.',
 late='Orders placed now may arrive after Valentine’s Day.',
 h2='Sensual Amber', stay='Stay awhile.', notes='Dark plum and bergamot, white rose and orange blossom, then warm amber, vanilla and musk. Our warmest scent.',
 facts='A crackling wood wick and a coconut wax blend.',
 h3='Or give the pair', pair='Two 9 oz Sensual Amber candles, one black and one frosted. Keep one and give one, then light them at the same time, wherever you both are.',
 p2='$75', u2='free shipping in Ontario', b2='Get the pair', lim='We’re pouring 50 pairs for Valentine’s Day.', sold='All 50 pairs are sold.',
 h4='From my table to yours', make='Lenka pours every candle by hand in Rockland, Ontario, so the colour varies a little from the photo.',
 ship='Shipping for one candle is $13.95 in Ontario and $17.95 to $34.95 elsewhere in Canada, always tracked.',
 all='See every scent and size', foot='We ship across Canada. Quebec is coming soon.', pol='Shipping and policies', priv='Privacy',
 sw='<a href="fr/valentine.html" lang="fr" hreflang="fr">Français</a>')
FR = dict(lang='fr', t='Ambre sensuel pour la Saint-Valentin',
 a1='Une bougie Ambre sensuel allumée dans un verre noir, près d’une rose rouge et d’un verre de vin',
 a2='Deux bougies Ambre sensuel allumées, une noire et une givrée, avec des pétales de rose sur un plateau de cuivre',
 h1='À la Saint-Valentin, prenez le temps.', sub='Ambre sensuel, notre bougie Signature de 15 oz en noir mat.',
 p1='49,95 $', u1='livraison et taxes en sus', b1='Choisir cette bougie', gift='Avec chaque commande, un petit merci de Lenka : deux lampions coulés à la main.',
 set='<b>Avec des fondants, 69,95 $ :</b> la même bougie et un paquet de six cubes Ambre sensuel pour votre brûleur. Livraison gratuite en Ontario, de 6,90 $ à 23,90 $ ailleurs au Canada.', bs='Choisir la bougie et les fondants',
 by='Commandez d’ici le 29 janvier pour la recevoir à temps pour la Saint-Valentin. Pour la Colombie-Britannique et les territoires, d’ici le 20 janvier.',
 late='Les commandes passées maintenant pourraient arriver après la Saint-Valentin.',
 h2='Ambre sensuel', stay='Restez un moment.', notes='Prune et bergamote, rose blanche et fleur d’oranger, puis ambre chaud, vanille et musc. Notre parfum le plus chaleureux.',
 facts='Une mèche de bois qui crépite et un mélange de cire de coco.',
 h3='Ou offrez le duo', pair='Deux bougies Ambre sensuel de 9 oz, une noire et une givrée. Gardez-en une, offrez l’autre, puis allumez-les au même moment, où que vous soyez.',
 p2='75 $', u2='livraison gratuite en Ontario', b2='Choisir le duo', lim='Nous coulons 50 duos pour la Saint-Valentin.', sold='Les 50 duos sont tous vendus.',
 h4='De ma table à la vôtre', make='Lenka coule chaque bougie à la main à Rockland, en Ontario. La couleur varie donc un peu par rapport à la photo.',
 ship='La livraison d’une bougie coûte 13,95 $ en Ontario et de 17,95 $ à 34,95 $ ailleurs au Canada, toujours avec suivi.',
 all='Voir tous les parfums et formats', foot='Nous livrons partout au Canada. Le Québec arrive bientôt.', pol='Livraison et politiques', priv='Confidentialité',
 sw='<a href="../valentine.html" lang="en" hreflang="en">English</a>')
nb = lambda t: t.replace(' $', '&nbsp;$').replace(' oz', '&nbsp;oz').replace(' :', '&nbsp;:')
HEAD = lambda lang, t, r, x: f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{t} | La-Dih-Dah</title>
<link rel="stylesheet" href="{r}valentine.css?v=5">
{x}
</head>
'''
def land(L):
    r = '../' if L['lang'] == 'fr' else ''
    L = {k: nb(v) if k in ('sub','p1','set','pair','p2','ship','gift') else v for k, v in L.items()}
    return HEAD(L['lang'], L['t'], r, f'<link rel="preload" as="image" href="{r}media/valentine-signature.jpg">') + f'''<body>
<header class="top"><a class="brand" href="index.html">La-Dih-Dah</a>{L['sw']}</header>
<main>
<section class="split">
<img src="{r}media/valentine-signature.jpg" style="aspect-ratio:1080/900" alt="{L['a1']}">
<div>
<h1>{L['h1']}</h1>
<p class="lead">{L['sub']}</p>
<p class="cost"><strong>{L['p1']}</strong><span>{L['u1']}</span></p>
<p class="gift">{L['gift']}</p>
<a class="go" href="valentine-bag.html?pick=signature">{L['b1']}</a>
<p class="soft" id="by" data-late="{L['late']}">{L['by']}</p>
<p>{L['set']}</p>
<a class="go line" href="valentine-bag.html?pick=set15">{L['bs']}</a>
</div>
</section>
<section class="paper"><div>
<h2>{L['h2']}</h2>
<p class="stay">{L['stay']}</p>
<p>{L['notes']}</p>
<p>{L['facts']}</p>
</div></section>
<section class="split">
<img src="{r}media/valentine-pair.jpg" style="aspect-ratio:8/6" loading="lazy" alt="{L['a2']}">
<div>
<h2>{L['h3']}</h2>
<p>{L['pair']}</p>
<p class="cost"><strong>{L['p2']}</strong><span>{L['u2']}</span></p>
<a class="go" id="pair-btn" href="valentine-bag.html?pick=pair9">{L['b2']}</a>
<p class="soft" id="pair-note" data-sold="{L['sold']}">{L['lim']}</p>
</div>
</section>
<section class="paper"><div>
<h2>{L['h4']}</h2>
<p>{L['make']}</p>
<p>{L['ship']}</p>
<p><a href="shop.html">{L['all']}</a></p>
</div></section>
</main>
<footer>{L['foot']}<br>PO Box 353, STN Main, Rockland ON K4K 1K4<br><a href="mailto:info@la-dih-dah.com">info@la-dih-dah.com</a><br><a href="policies.html">{L['pol']}</a> · <a href="privacy.html">{L['priv']}</a></footer>
<script src="{r}pixel.js?v=2"></script>
<script type="module">
import {{ PRODUCTS }} from "{r or './'}catalog.js?v=4";
// After the last order day (January 29, 2027, Eastern) stop promising Valentine's delivery
const by = document.getElementById("by");
if (Date.now() > Date.parse("2027-01-30T00:00:00-05:00")) by.textContent = by.dataset.late;
if (PRODUCTS.find(p => p.id === "pair9").soldOut) {{
  document.getElementById("pair-btn").remove();
  const n = document.getElementById("pair-note"); n.textContent = n.dataset.sold;
}}
</script>
</body>
</html>
'''
PROV = [('ON','Ontario','Ontario'),('BC','British Columbia','Colombie-Britannique'),('AB','Alberta','Alberta'),('SK','Saskatchewan','Saskatchewan'),('MB','Manitoba','Manitoba'),('NB','New Brunswick','Nouveau-Brunswick'),('NS','Nova Scotia','Nouvelle-Écosse'),('PE','Prince Edward Island','Île-du-Prince-Édouard'),('NL','Newfoundland and Labrador','Terre-Neuve-et-Labrador'),('YT','Yukon','Yukon'),('NT','Northwest Territories','Territoires du Nord-Ouest'),('NU','Nunavut','Nunavut')]
def bag(fr):
    r = '../' if fr else ''; T = lambda e, f: f if fr else e
    opts = '\n'.join(f'<option value="{a}">{T(b, c)}</option>' for a, b, c in PROV)
    pk = lambda i, img, t, d, p, c='': f'<label class="pick"><input type="radio" name="pick" value="{i}"{c}><img src="{r}media/{img}" alt=""><span class="t"><b>{t}</b><small>{nb(d)}</small></span><span class="p">{nb(p)}</span></label>'
    agree = T('I agree to the <a href="policies.html" target="_blank">policies</a> and <a href="privacy.html" target="_blank">privacy policy</a>. Sales are final except for damaged or faulty items.',
              'J’accepte les <a href="policies.html" target="_blank">politiques</a> et la <a href="privacy.html" target="_blank">politique de confidentialité</a>. Les ventes sont finales, sauf pour les articles endommagés ou défectueux.')
    return HEAD(T('en','fr'), T('Your Bag','Votre sac'), r, '<script src="https://js.stripe.com/endive/stripe.js"></script>') + f'''<body class="bag">
<main class="bagbox" id="bag">
<div><a class="back" href="valentine.html">{T('Back','Retour')}</a></div>
<h1>{T('Your bag','Votre sac')}</h1>
<fieldset class="picks" aria-label="{T('Choose your candles','Choisissez vos bougies')}">
{pk('signature','valentine-signature.jpg','Signature',T('Sensual Amber, 15 oz, black','Ambre sensuel, 15 oz, noir'),T('$49.95','49,95 $'),' checked')}
{pk('set15','shop-melt6.jpg',T('Signature and melts','Signature et fondants'),T('With a six-cube pack of Sensual Amber melts','Avec un paquet de six cubes Ambre sensuel'),T('$69.95','69,95 $'))}
{pk('pair9','valentine-pair.jpg',T('The pair','Le duo'),T('Sensual Amber, two 9 oz','Ambre sensuel, deux de 9 oz'),T('$75','75 $'))}
</fieldset>
<p class="gift">{T('Your thank-you gift from Lenka: two hand-poured tealights, included.','Votre petit merci de Lenka&nbsp;: deux lampions coulés à la main, inclus.')}</p>
<div class="field"><label for="qty">{T('How many?','Combien?')}</label><select id="qty"></select></div>
<div class="field"><label for="prov">{T('Where is it going?','Où faut-il la livrer?')}</label>
<select id="prov">
{opts}
</select><small>{T('Quebec is coming soon.','Le Québec arrive bientôt.')}</small></div>
<div class="sums" aria-live="polite">
<span>{T('Products','Produits')}</span><span id="s-price"></span>
<span>{T('Shipping','Livraison')}</span><span id="s-ship"></span>
<span>{T('GST/HST','TPS/TVH')}</span><span id="s-tax"></span>
<span class="tot">Total</span><span class="tot" id="s-total"></span>
</div>
<label class="agree"><input type="checkbox" id="agree"><span>{agree}</span></label>
<p class="err" id="err" role="alert"></p>
<button class="go dark" id="pay" type="button">{T('Go to secure payment','Passer au paiement sécurisé')}</button>
</main>
<main class="bagbox" id="payment" hidden>
<div><a class="back" href="#" id="unpay">{T('Back to bag','Retour au sac')}</a></div>
<p class="err" id="ship-msg" role="alert"></p>
<div id="checkout-form"></div>
</main>
<script src="{r}pixel.js?v=2"></script>
<script type="module" src="{r}valentine-bag.js?v=5"></script>
</body>
</html>
'''
for f, t in {'valentine.html': land(EN), 'fr/valentine.html': land(FR), 'valentine-bag.html': bag(0), 'fr/valentine-bag.html': bag(1)}.items():
    open(f, 'w', encoding='utf-8').write(t)
