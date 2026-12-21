// Neve em cima e gorro de Papai Noel na ponta direita dos botões (links de texto ficam de fora).
import { isChristmas } from "./temporada.mjs";

const BUTTONS = [
  ".header-signup-btn", ".mobile-signup-menu-btn", ".search-action-btn", ".hb-hero__cta", ".hb-plan__subscribe-btn",
  ".why-home-cta", ".home-reviews__platform-button", ".home-practicality-action--plans", ".home-cta-button",
  ".hb-contact-summary__action--routes", ".footer-brand__cta", ".modal-action-btn", ".about-simple-button",
  ".career-whatsapp-button", ".career-in-person", ".career-about-cta__button", ".streaming-combo__cta",
  ".platform-button", ".help-whatsapp-btn", ".help-see-more-btn", ".help-channel-link",
  ".legal-contact-actions__whatsapp", ".form-page__start", ".hb-error-primary", ".hb-error-secondary"
].join(",");

// Uma faixa de neve pronta para cada largura, para ela nunca aparecer esticada.
const SNOW = [
  [150, "/imgs/natal/neve-150.webp"], [172, "/imgs/natal/neve-172.webp"], [198, "/imgs/natal/neve-198.webp"],
  [228, "/imgs/natal/neve-228.webp"], [262, "/imgs/natal/neve-262.webp"], [300, "/imgs/natal/neve-300.webp"],
  [346, "/imgs/natal/neve-346.webp"], [398, "/imgs/natal/neve-398.webp"], [458, "/imgs/natal/neve-458.webp"],
  [528, "/imgs/natal/neve-528.webp"], [600, "/imgs/natal/neve-600.webp"]
];

function snowFor(width) {
  return SNOW.reduce((best, item) => (
    Math.abs(Math.log(item[0] / width)) < Math.abs(Math.log(best[0] / width)) ? item : best
  ))[1];
}

function decorate(button) {
  const decoration = document.createElement("hb-natal");
  decoration.className = "hb-natal";
  decoration.setAttribute("aria-hidden", "true");
  button.classList.add("tem-natal");
  // Em botão bem arredondado a neve começa depois da curva.
  const radius = Math.min(parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0, button.offsetHeight / 2);
  const inset = radius > 14 ? Math.round(radius * 0.42) : 0;
  decoration.style.setProperty("--natal-recuo", `${inset}px`);
  button.append(decoration);
  return { decoration, inset };
}

if (isChristmas) {
  const dressed = new Map();
  const dress = (button) => {
    const width = button.offsetWidth;
    if (width < 100) return;
    if (!dressed.has(button)) dressed.set(button, decorate(button));
    const { decoration, inset } = dressed.get(button);
    const image = `url("${snowFor(width - inset * 2)}")`;
    if (decoration.style.getPropertyValue("--natal-neve") !== image) decoration.style.setProperty("--natal-neve", image);
  };

  // Só baixa as imagens dos botões que estão perto de aparecer.
  const sizes = new ResizeObserver((entries) => entries.forEach((entry) => dress(entry.target)));
  const near = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    near.unobserve(entry.target);
    sizes.observe(entry.target);
  }), { rootMargin: "400px" });

  const start = () => document.querySelectorAll(BUTTONS).forEach((button) => near.observe(button));
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
}
