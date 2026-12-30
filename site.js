/* Shared: bag link with item count + English/French switch */
// French pages live in /fr/. Set to true once Lenka has reviewed them: the FR button on
// English pages then links to the French page instead of showing "coming soon".
const FR_LIVE = true;
const IS_FR = (document.documentElement.lang || "").startsWith("fr");
const TX = IS_FR
  ? { bag: "Sac", menu: "☰ Menu", close: "✕ Fermer", email: "Veuillez entrer une adresse courriel valide.",
      consent: "Veuillez cocher la case pour confirmer que vous souhaitez recevoir nos courriels.", signing: "Inscription en cours…",
      thanks: "Merci! Vous êtes inscrit(e).",
      fail: 'Désolé, cela n\'a pas fonctionné. Écrivez à <a href="mailto:info@la-dih-dah.com?subject=Ajoutez-moi%20%C3%A0%20votre%20liste">info@la-dih-dah.com</a> et nous vous ajouterons.' }
  : { bag: "Bag", menu: "☰ Menu", close: "✕ Close", email: "Please enter a valid email address.",
      consent: "Please tick the box to say you'd like our emails.", signing: "Signing you up…",
      thanks: "Thank you! You're on the list.",
      fail: 'Sorry, that didn\'t work. Email <a href="mailto:info@la-dih-dah.com?subject=Please%20add%20me%20to%20your%20list">info@la-dih-dah.com</a> and we\'ll add you.' };

document.addEventListener("DOMContentLoaded", () => {
  const ul = document.querySelector("nav ul");
  if (!ul) return;

  // Phone menu: one "Menu" button instead of three rows of links
  const header = document.querySelector(".site-header");
  const wrap = header && header.querySelector(".wrap");
  if (wrap) {
    const quick = document.createElement("a");
    quick.href = "cart.html"; quick.className = "bag-quick";
    quick.innerHTML = TX.bag + ' <span class="bag-count"></span>';
    const btn = document.createElement("button");
    btn.className = "menu-btn"; btn.type = "button"; btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = TX.menu;
    const nav = wrap.querySelector("nav");
    wrap.insertBefore(quick, nav); wrap.insertBefore(btn, nav);
    btn.addEventListener("click", () => {
      const open = header.classList.toggle("open");
      btn.setAttribute("aria-expanded", open); btn.innerHTML = open ? TX.close : TX.menu;
    });
  }

  const count = () => { try { return (JSON.parse(localStorage.getItem("ldd_cart_v1") || "[]") || []).reduce((n, x) => n + (x.qty || 0), 0); } catch { return 0; } };
  const bag = document.createElement("li");
  bag.innerHTML = '<a href="cart.html" class="bag-link">' + TX.bag + ' <span class="bag-count"></span></a>';
  ul.appendChild(bag);
  const paint = () => { const n = count(); document.querySelectorAll(".bag-count").forEach(el => { el.textContent = n ? n : ""; el.hidden = !n; }); };
  paint();
  document.addEventListener("cart:change", paint);
  window.addEventListener("storage", paint);

  // Same page in the other language: /shop.html <-> /fr/shop.html
  const page = (location.pathname.split("/").pop() || "index.html");
  const li = document.createElement("li");
  if (IS_FR) {
    li.innerHTML = '<a class="lang-btn" lang="en" hreflang="en" href="../' + page + location.hash + '" aria-label="English">EN</a>';
    ul.appendChild(li);
  } else if (FR_LIVE) {
    li.innerHTML = '<a class="lang-btn" lang="fr" hreflang="fr" href="fr/' + page + location.hash + '" aria-label="Français">FR</a>';
    ul.appendChild(li);
  } else {
    li.innerHTML = '<button class="lang-btn" lang="fr" aria-label="Français">FR</button>';
    ul.appendChild(li);
    const toast = document.createElement("div");
    toast.className = "lang-toast"; toast.lang = "fr";
    toast.innerHTML = "Version française bientôt disponible.<br><small>French version coming soon.</small>";
    document.body.appendChild(toast);
    li.querySelector("button").addEventListener("click", () => {
      toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 3200);
    });
  }
});

/* Newsletter signup → checkout worker (/subscribe). Consent is recorded with the date and wording. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form.signup").forEach(form => {
    const msg = form.querySelector(".signup-msg");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const f = n => form.elements.namedItem(n);
      const email = f("email").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = TX.email; return; }
      if (!f("consent").checked) { msg.textContent = TX.consent; return; }
      const btn = form.querySelector("button"); btn.disabled = true; msg.textContent = TX.signing;
      try {
        const r = await fetch(form.dataset.endpoint, { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, name: f("name").value.trim(), consent: true, website: f("website").value,
            yoga: !!(f("yoga") && f("yoga").checked), lang: IS_FR ? "fr" : "en",
            consent_text: form.querySelector(".signup-consent").textContent.trim(), page: location.pathname }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error((d.error || "failed") + " · " + r.status);
        form.reset(); msg.textContent = TX.thanks + (d.mail ? " [test: " + d.mail + "]" : "");
      } catch (err) {
        // the small code after the message helps diagnose problems (no personal info in it)
        msg.innerHTML = TX.fail + ' <small style="opacity:.6">(' + String(err.message || err).replace(/[<>&]/g, "") + ')</small>';
      } finally { btn.disabled = false; }
    });
  });
});
