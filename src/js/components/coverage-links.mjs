// Links que descem até a consulta de cobertura.

function initFaqCoverageLink() {
 var links = Array.prototype.slice.call(document.querySelectorAll('.faq-home-answer__action[href="#cobertura"]'));
 var target = document.getElementById("cobertura");
 if (!links.length || !target) return;

 var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

 links.forEach(function (link) {
  link.addEventListener("click", function (event) {
   event.preventDefault();
   target.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "center",
    inline: "nearest"
   });
   window.history.replaceState(null, "", "#cobertura");
  });
 });
}

function initHeroCoverageLink() {
 var links = Array.prototype.slice.call(document.querySelectorAll('.hero-slide__btn--secondary[href="#cobertura"]'));
 var target = document.getElementById("cobertura");
 if (!links.length || !target) return;

 var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var highlightStartTimer = null;
 var highlightEndTimer = null;

 function highlightCoverageTarget() {
  target.classList.remove("is-coverage-target-highlighted");
  void target.offsetWidth;
  target.classList.add("is-coverage-target-highlighted");

  if (highlightEndTimer !== null) {
   window.clearTimeout(highlightEndTimer);
  }

  highlightEndTimer = window.setTimeout(function () {
   target.classList.remove("is-coverage-target-highlighted");
   highlightEndTimer = null;
  }, prefersReducedMotion ? 1800 : 2300);
 }

 links.forEach(function (link) {
  link.addEventListener("click", function (event) {
   event.preventDefault();
   if (highlightStartTimer !== null) {
    window.clearTimeout(highlightStartTimer);
   }
   target.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "center",
    inline: "nearest"
   });
   window.history.replaceState(null, "", "#cobertura");
   highlightStartTimer = window.setTimeout(function () {
    highlightStartTimer = null;
    highlightCoverageTarget();
   }, prefersReducedMotion ? 0 : 420);
  });
 });
}

initFaqCoverageLink();

initHeroCoverageLink();
