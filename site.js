/* French version placeholder: adds an FR button to the menu */
document.addEventListener("DOMContentLoaded", () => {
  const ul = document.querySelector("nav ul");
  if (!ul) return;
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
