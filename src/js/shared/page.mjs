// Peças pequenas usadas por vários módulos: raiz da página, preferências do aparelho, textos e endereços.

export var root = document.documentElement;
export var reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

export function getTimeGreeting() {
 var hour = new Date().getHours();

 if (hour >= 5 && hour < 12) {
  return "Bom dia";
 }

 if (hour >= 12 && hour < 18) {
  return "Boa tarde";
 }

 return "Boa noite";
}

export function isMobileDevice() {
 return window.matchMedia("(max-width: 767px)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function normalizeSearchText(value) {
 return String(value || "")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .trim();
}

export function escapeHTML(str) {
 return String(str || "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#039;");
}

// Endereços internos sempre a partir da raiz do site ("/central-de-ajuda/"), em qualquer página.
// Antes eram relativos e quebravam nas páginas de TV e streaming, que ficam duas pastas abaixo.
export function getSitePath(path) {
 return ("/" + String(path || "").replace(/^\/+/, "")).replace(/(^|\/)index\.html(?=$|[?#])/, "$1");
}

export function getCombosHref() {
 return document.getElementById("combos") ? "#combos" : "/#combos";
}

export function isMobileContactDevice() {
 return window.matchMedia("(max-width: 767px)").matches
  || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}
