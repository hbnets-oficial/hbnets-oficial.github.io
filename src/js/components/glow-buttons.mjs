// Botões do cabeçalho e da página que recebem o brilho.
import { bindPointerFollowGlow } from "./pointer-glow.mjs";

function initHeaderSignupButton() {
 var signupButtons = Array.prototype.slice.call(document.querySelectorAll(".header-signup-btn"));
 if (!signupButtons.length) {
  return;
 }

 signupButtons.forEach(function (button) {
  bindPointerFollowGlow(button);
 });
}

initHeaderSignupButton();

Array.prototype.slice.call(document.querySelectorAll(".search-action-btn--subscribe, .help-search-submit, .home-cta-button--primary, .home-practicality-action--plans, .why-home-cta, .about-simple-button--header-plans, .streaming-overview-page .streaming-combo__cta")).forEach(bindPointerFollowGlow);
