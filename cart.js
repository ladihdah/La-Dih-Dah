/* Cart storage + settings shared by the shop and cart pages */
import { linePrice } from "./catalog.js";

export const CONFIG = {
  // Filled in once the Cloudflare checkout worker and Stripe key are set up.
  WORKER_URL: "https://la-dih-dah-checkout.small-dust-0910.workers.dev",
  STRIPE_PUBLISHABLE_KEY: "pk_live_51UFtdnASuxMTESRuDFpBw8zZ9VzMZpNn4U0xu8s8ySkWVbLZfPrz0MwP5KjLTucZdZJFgYRCc6FEEpMhWCRZnaL900dU8TD7N9", // publishable key: safe to be public
  ORDER_EMAIL: "info@la-dih-dah.com"
};

const KEY = "ldd_cart_v1";
let memory = [];

export function getCart() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return memory; }
}
function save(cart) {
  memory = cart;
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  document.dispatchEvent(new CustomEvent("cart:change"));
}
const same = (a, b) => ["id", "scent", "vessel", "wax", "box"].every(k => (a[k] || null) === (b[k] || null));

export function addToCart(item) {
  const cart = getCart();
  const hit = cart.find(x => same(x, item));
  if (hit) hit.qty = Math.min(20, hit.qty + (item.qty || 1));
  else cart.push({ ...item, qty: item.qty || 1 });
  save(cart.filter(x => linePrice(x)));
}
export function setQty(index, qty) {
  const cart = getCart();
  if (!cart[index]) return;
  if (qty <= 0) cart.splice(index, 1); else cart[index].qty = Math.min(20, qty);
  save(cart);
}
export function clearCart() { save([]); }
export function cartCount() { return getCart().reduce((n, x) => n + (x.qty || 0), 0); }
