// Carrossel dos planos e combos.
import { HBCarouselController } from "./carousel.mjs";
import { root } from "../shared/page.mjs";
import {
  getCarouselItemScrollLeft,
  getNearestCarouselIndex,
  getVisibleCarouselItemCount
} from "./carousel-measure.mjs";

function setupPlanCarousel(planRoot) {
 var planGrid = planRoot instanceof HTMLElement ? planRoot.querySelector("[data-js-plan-carousel]") : null;
 var planNav = planRoot instanceof HTMLElement ? planRoot.querySelector("[data-js-plan-nav-root]") : null;

 function revealBootingPlans() {
  root.classList.remove("site-booting");
 }

 function syncLandscapePlanScale() {
  var landscapePlanFitMedia = window.matchMedia("(orientation: landscape) and (max-width: 1024px)");
  if (!planGrid || !landscapePlanFitMedia.matches) {
   root.style.removeProperty("--hb-plan-landscape-scale");
   return;
  }

  var viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  var planScale = Math.max(0.42, Math.min(1, (viewportHeight - 120) / 575));
  root.style.setProperty("--hb-plan-landscape-scale", planScale.toFixed(4));
 }

 if (!(planRoot instanceof HTMLElement)
  || !(planGrid instanceof HTMLElement)
  || !(planNav instanceof HTMLElement)) {
  revealBootingPlans();
  return;
 }

 var planCards = Array.prototype.slice.call(planGrid.querySelectorAll("[data-js-plan]"));
 var programmaticScrollUntil = 0;
 var nativeScrollTimer = null;

 if (!planCards.length) {
  revealBootingPlans();
  return;
 }

 var isMobilePlanCarousel = window.matchMedia("(max-width: 767px)").matches;
 var isComboCarousel = Boolean(planRoot.closest(".hb-plans--combos"));
 var initialPlanIndex = isMobilePlanCarousel ? 1 : (isComboCarousel ? 0 : 1);
 var linkedPlanIndex = planCards.findIndex(function (card) { return "#" + card.id === window.location.hash; });
 if (linkedPlanIndex >= 0) initialPlanIndex = linkedPlanIndex;

 function scrollPlanGridTo(targetScrollLeft, behavior) {
  var previousScrollBehavior = planGrid.style.scrollBehavior;
  var isImmediate = behavior === "auto";

  if (isImmediate) {
   planGrid.style.scrollBehavior = "auto";
  }

  planGrid.scrollTo({
   left: targetScrollLeft,
   behavior: behavior
  });

  if (isImmediate) {
   if (previousScrollBehavior) planGrid.style.scrollBehavior = previousScrollBehavior;
   else planGrid.style.removeProperty("scroll-behavior");
  }
 }

 var controller = new HBCarouselController(planRoot, {
  autoplay: false,
  initialIndex: initialPlanIndex,
  loop: false,
  manageSlideState: false,
  pauseOnFocus: false,
  pauseOnHover: false,
  swipe: false,
  touchOnlyOnMobile: true,
  track: planGrid,
  slides: planCards,
  previousButton: planNav.querySelector('[data-js-plan-nav="prev"]'),
  nextButton: planNav.querySelector('[data-js-plan-nav="next"]'),
  keyboardTarget: planGrid,
  swipeTarget: planGrid,
  getMaxIndex: function () {
   return Math.max(0, planCards.length - getVisibleCarouselItemCount(planGrid, planCards));
  },
  render: function (state) {
   var target = planCards[state.index];
  var centerSingleItem = getVisibleCarouselItemCount(planGrid, planCards) === 1;
  if (!(target instanceof HTMLElement)) return;

   var targetScrollLeft = getCarouselItemScrollLeft(planGrid, target, centerSingleItem);
   var isInitialRender = state.source === "initial";
   programmaticScrollUntil = Date.now() + (state.behavior === "smooth" ? 520 : 80);
   if (isInitialRender) {
    scrollPlanGridTo(targetScrollLeft, "auto");
    return;
   }

   scrollPlanGridTo(targetScrollLeft, state.behavior);
  },
  onChange: function (index) {
   // Com todos os cards à vista (computador e tablet) não existe card "atual";
   // a marca (com o brilho no botão) só vale quando a faixa rola de lado, no celular.
   var hasCarousel = planGrid.scrollWidth > planGrid.clientWidth + 1;
   planCards.forEach(function (card, cardIndex) {
    card.classList.toggle("is-current-plan", hasCarousel && cardIndex === index);
   });
  }
 });

 planGrid.addEventListener("scroll", function () {
  if (Date.now() < programmaticScrollUntil) return;
  if (nativeScrollTimer !== null) window.clearTimeout(nativeScrollTimer);
  nativeScrollTimer = window.setTimeout(function () {
   nativeScrollTimer = null;
   var centerSingleItem = getVisibleCarouselItemCount(planGrid, planCards) === 1;
   var nearestIndex = getNearestCarouselIndex(planGrid, planCards, controller.getMaxIndex(), centerSingleItem);
   if (nearestIndex !== controller.index) {
    controller.goTo(nearestIndex, { source: "scroll", manual: true, behavior: "auto" });
   }
  }, 140);
 }, { passive: true });

 syncLandscapePlanScale();
 window.addEventListener("resize", syncLandscapePlanScale, { passive: true });
 window.addEventListener("orientationchange", syncLandscapePlanScale, { passive: true });
 if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncLandscapePlanScale, { passive: true });
 }

 revealBootingPlans();
}

var planCarouselRoots = document.querySelectorAll("[data-js-plan-carousel-root]");
if (planCarouselRoots.length) {
 Array.prototype.forEach.call(planCarouselRoots, setupPlanCarousel);
} else {
 root.classList.remove("site-booting");
}
