/* Meta Pixel, only with the visitor's yes.
   - Nothing from Facebook loads until the visitor taps Yes. No answer or No means no tracking.
   - Automatic collection (form fields, button text) is switched off. We send only: page viewed,
     checkout started, purchase and its amount. Never names, emails, addresses or phone numbers.
   - Paste the number from Meta Events Manager below. While it is empty, this file does nothing. */
(() => {
  const PIXEL_ID = "1388749316637033";
  const KEY = "ldd_ads_choice_v1";
  const FR = (document.documentElement.lang || "").startsWith("fr");
  window.lddTrack = () => {};
  if (!PIXEL_ID) return;
  let mem = null;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return mem; } };
  const write = v => { mem = v; try { localStorage.setItem(KEY, v); } catch {} };
  let on = false;

  function start() {
    if (on) return; on = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("set", "autoConfig", false, PIXEL_ID);
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
    if (/\/valentine(\.html)?$/.test(location.pathname)) fbq("track", "ViewContent", { content_name: "Valentine's page" });
    window.lddTrack = (name, data, id) => fbq("track", name, data || {}, id ? { eventID: id } : {});
  }
  function forget() {
    if (window.fbq) fbq("consent", "revoke");
    window.lddTrack = () => {};
    ["_fbp", "_fbc"].forEach(c => ["", "; domain=" + location.hostname, "; domain=." + location.hostname.replace(/^www\./, "")]
      .forEach(d => { document.cookie = c + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; }));
  }

  function ask() {
    if (document.getElementById("ldd-ask")) return;
    const T = FR ? { q: "Pouvons-nous laisser Facebook nous dire si nos publicités fonctionnent? Il utilise des témoins.", yes: "Oui", no: "Non merci", more: "En savoir plus", label: "Votre choix sur les témoins publicitaires" }
      : { q: "May we let Facebook tell us if our ads are working? It uses cookies.", yes: "Yes", no: "No thanks", more: "Learn more", label: "Your choice about ad cookies" };
    const box = document.createElement("div");
    box.id = "ldd-ask"; box.setAttribute("role", "region"); box.setAttribute("aria-label", T.label);
    box.innerHTML = `<style>#ldd-ask{position:fixed;left:0;right:0;bottom:0;z-index:60;background:#FFFDF8;color:#1E1C19;border-top:1px solid #C9A45C;padding:10px 16px calc(10px + env(safe-area-inset-bottom));font:400 15px/1.35 Jost,'Helvetica Neue',sans-serif;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:center}
#ldd-ask p{margin:0;flex:1 1 260px;max-width:560px}#ldd-ask a{color:inherit}#ldd-ask div{display:flex;gap:10px}
#ldd-ask button{min-width:112px;min-height:44px;padding:0 16px;border:1px solid #1E1C19;border-radius:0;background:#FFFDF8;color:#1E1C19;font:500 16px Jost,'Helvetica Neue',sans-serif;cursor:pointer}</style>
<p>${T.q} <a href="privacy.html">${T.more}</a></p><div><button type="button" data-a="no">${T.no}</button><button type="button" data-a="yes">${T.yes}</button></div>`;
    box.addEventListener("click", e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      write(a); box.remove(); document.body.style.paddingBottom = "";
      if (a === "yes") start(); else forget();
    });
    document.body.appendChild(box);
    document.body.style.paddingBottom = box.offsetHeight + "px";
  }

  // "Change my choice" button on the privacy page
  document.querySelectorAll("[data-ads-choice]").forEach(b => { b.hidden = false; b.addEventListener("click", ask); });
  const c = read();
  if (c === "yes") start();
  else if (c !== "no" && !navigator.globalPrivacyControl) ask();
})();
