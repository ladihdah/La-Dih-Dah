/* Shared: bag link with item count + French "coming soon" button */
document.addEventListener("DOMContentLoaded", () => {
  const ul = document.querySelector("nav ul");
  if (!ul) return;

  // Phone menu: one "Menu" button instead of three rows of links
  const header = document.querySelector(".site-header");
  const wrap = header && header.querySelector(".wrap");
  if (wrap) {
    const quick = document.createElement("a");
    quick.href = "cart.html"; quick.className = "bag-quick";
    quick.innerHTML = 'Bag <span class="bag-count"></span>';
    const btn = document.createElement("button");
    btn.className = "menu-btn"; btn.type = "button"; btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = "☰ Menu";
    const nav = wrap.querySelector("nav");
    wrap.insertBefore(quick, nav); wrap.insertBefore(btn, nav);
    btn.addEventListener("click", () => {
      const open = header.classList.toggle("open");
      btn.setAttribute("aria-expanded", open); btn.innerHTML = open ? "✕ Close" : "☰ Menu";
    });
  }

  const count = () => { try { return (JSON.parse(localStorage.getItem("ldd_cart_v1") || "[]") || []).reduce((n, x) => n + (x.qty || 0), 0); } catch { return 0; } };
  const bag = document.createElement("li");
  bag.innerHTML = '<a href="cart.html" class="bag-link">Bag <span class="bag-count"></span></a>';
  ul.appendChild(bag);
  const paint = () => { const n = count(); document.querySelectorAll(".bag-count").forEach(el => { el.textContent = n ? n : ""; el.hidden = !n; }); };
  paint();
  document.addEventListener("cart:change", paint);
  window.addEventListener("storage", paint);

  const li = document.createElement("li");
  li.innerHTML = '<button class="lang-btn" lang="fr" aria-label="Français">FR</button>';
  ul.appendChild(li);
  const toast = document.createElement("div");
  toast.className = "lang-toast"; toast.lang = "fr";
  toast.innerHTML = "Version française bientôt disponible.<br><small>French version coming soon.</small>";
  document.body.appendChild(toast);
  li.querySelector("button").addEventListener("click", () => {
    toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 3200);
  });
});

/* Newsletter signup → checkout worker (/subscribe). Consent is recorded with the date and wording. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form.signup").forEach(form => {
    const msg = form.querySelector(".signup-msg");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const f = n => form.elements.namedItem(n);
      const email = f("email").value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = "Please enter a valid email address."; return; }
      if (!f("consent").checked) { msg.textContent = "Please tick the box to say you'd like our emails."; return; }
      const btn = form.querySelector("button"); btn.disabled = true; msg.textContent = "Signing you up…";
      try {
        const r = await fetch(form.dataset.endpoint, { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ email, name: f("name").value.trim(), consent: true, website: f("website").value,
            consent_text: form.querySelector(".signup-consent").textContent.trim(), page: location.pathname }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || !d.ok) throw new Error(d.error || "failed");
        form.reset(); msg.textContent = "Thank you! You're on the list.";
      } catch {
        msg.innerHTML = 'Sorry, that didn\'t work. Email <a href="mailto:info@la-dih-dah.com?subject=Please%20add%20me%20to%20your%20list">info@la-dih-dah.com</a> and we\'ll add you.';
      } finally { btn.disabled = false; }
    });
  });
});
