// Contadores da faixa de números da página inicial.
import { reducedMotionMedia } from "../shared/page.mjs";

function setupProofCounters() {
 var counters = Array.prototype.slice.call(document.querySelectorAll("[data-js-count-to]"));
 var proofStrip = document.querySelector("[data-js-proof]");

 if (!counters.length || !proofStrip) {
  return;
 }

 var duration = 3000;
 var hasStarted = false;

 if (window.matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)").matches) {
  proofStrip.classList.add("is-proof-counter-ready");
  return;
 }

 function formatValue(value) {
  return Math.round(value).toLocaleString("pt-BR");
 }

 function renderValue(counter, value) {
  counter.textContent = formatValue(value);
 }

 function renderFinalValues() {
  counters.forEach(function (counter) {
   var target = Number(counter.getAttribute("data-js-count-to"));
   if (isFinite(target)) {
    renderValue(counter, target);
   }
  });
 }

 function animateCounters() {
  if (hasStarted) {
   return;
  }

  hasStarted = true;

  if (reducedMotionMedia.matches) {
   renderFinalValues();
   proofStrip.classList.add("is-proof-counter-ready");
   return;
  }

  counters.forEach(function (counter) {
   renderValue(counter, 0);
  });
  proofStrip.classList.add("is-proof-counter-ready");

  var startTime = null;

  function renderFrame(timestamp) {
   if (startTime === null) {
    startTime = timestamp;
   }

   var progress = Math.min(1, (timestamp - startTime) / duration);
   var easedProgress = 1 - Math.pow(1 - progress, 3);

   counters.forEach(function (counter) {
    var target = Number(counter.getAttribute("data-js-count-to"));
    if (isFinite(target)) {
     renderValue(counter, target * easedProgress);
    }
   });

   if (progress < 1) {
    window.requestAnimationFrame(renderFrame);
   } else {
    renderFinalValues();
   }
  }

  window.requestAnimationFrame(renderFrame);
 }

 if (reducedMotionMedia.matches || !("IntersectionObserver" in window)) {
  animateCounters();
  return;
 }

 var visibilityObserver = new IntersectionObserver(function (entries, observer) {
  var isVisible = entries.some(function (entry) {
   return entry.isIntersecting;
  });

  if (isVisible) {
   observer.disconnect();
   animateCounters();
  }
 }, {
  rootMargin: "0px 0px -10% 0px",
  threshold: 0.15
 });

 visibilityObserver.observe(proofStrip);
}
setupProofCounters();
