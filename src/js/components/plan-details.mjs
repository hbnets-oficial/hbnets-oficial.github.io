// Painel de detalhes dos planos.
import { reducedMotionMedia } from "../shared/page.mjs";

function initPlanDetails() {
 var plansGrid = document.querySelector("[data-js-plan-details-root]");
 if (!plansGrid) {
  return;
 }

 var activeCard = null;
 var openCards = [];
 var closeTimers = new WeakMap();
 var touchGestures = new Map();
 var pendingTouchActivations = new WeakMap();
 var suppressedTouchClicks = new WeakMap();

 function getPlanControlFromTarget(target) {
  if (!(target instanceof Element)) {
   return null;
  }

  var control = target.closest("[data-js-plan-details-toggle], [data-js-plan-details-back]");
  return control && plansGrid.contains(control) ? control : null;
 }

 function activatePlanControl(control) {
  if (!control) {
   return;
  }

  var card = control.closest("[data-js-plan]");
  if (!card) {
   return;
  }

  if (control.matches("[data-js-plan-details-back]") || card.classList.contains("is-details-open")) {
   closePlanDetails(card, true);
  } else {
   requestOpenPlanDetails(card);
  }
 }

 function beginTouchGesture(event) {
  if (event.pointerType !== "touch") {
   return;
  }

  var control = getPlanControlFromTarget(event.target);
  if (!control) {
   return;
  }

  pendingTouchActivations.delete(control);
  suppressedTouchClicks.delete(control);
  touchGestures.set(event.pointerId, {
   control: control,
   startX: event.clientX,
   startY: event.clientY,
   moved: false
  });
 }

 function moveTouchGesture(event) {
  if (event.pointerType !== "touch") {
   return;
  }

  var gesture = touchGestures.get(event.pointerId);
  if (!gesture) {
   return;
  }

  if (Math.abs(event.clientX - gesture.startX) > 8 || Math.abs(event.clientY - gesture.startY) > 8) {
   gesture.moved = true;
  }
 }

 function cancelTouchGesture(event) {
  if (event.pointerType === "touch") {
   touchGestures.delete(event.pointerId);
  }
 }

 function finishTouchGesture(event) {
  if (event.pointerType !== "touch") {
   return;
  }

  var gesture = touchGestures.get(event.pointerId);
  touchGestures.delete(event.pointerId);
  var control = getPlanControlFromTarget(event.target);
  if (!gesture || gesture.moved || control !== gesture.control) {
   return;
  }

  var activation = { control: control };
  pendingTouchActivations.set(control, activation);
  window.setTimeout(function () {
   if (pendingTouchActivations.get(control) !== activation) {
    return;
   }

   pendingTouchActivations.delete(control);
   suppressedTouchClicks.set(control, Date.now() + 400);
   activatePlanControl(control);
  }, 0);
 }

 function getTransitionDuration() {
  return reducedMotionMedia.matches ? 0 : 380;
 }

 function getPlanParts(card) {
  var toggle = card.querySelector("[data-js-plan-details-toggle]");
  var panel = card.querySelector("[data-js-plan-details-panel]");
  var backButton = card.querySelector("[data-js-plan-details-back]");
  var normalContent = card.querySelector("[data-js-plan-normal]");
  var summaryView = card.querySelector("[data-js-plan-summary]");
  var detailsView = card.querySelector("[data-js-plan-details]");
  return {
   toggle: toggle,
   panel: panel,
   backButton: backButton,
   normalContent: normalContent,
   summaryView: summaryView,
   detailsView: detailsView
  };
 }

 function finalizeClosedPanel(card, panel) {
  if (!card.classList.contains("is-details-open")) {
   panel.hidden = true;
  }
  closeTimers.delete(card);
 }

 function closePlanDetails(card, returnFocus) {
  if (!card) {
   return;
  }

  var parts = getPlanParts(card);
  if (!parts.toggle || !parts.panel || !parts.backButton || !parts.normalContent || !parts.summaryView || !parts.detailsView) {
   return;
  }

  var previousCloseTimer = closeTimers.get(card);
  if (previousCloseTimer) {
   window.clearTimeout(previousCloseTimer);
  }

  card.classList.remove("is-details-open");
  parts.toggle.setAttribute("aria-expanded", "false");
  parts.panel.setAttribute("inert", "");
  parts.detailsView.setAttribute("inert", "");
  parts.summaryView.removeAttribute("inert");
  openCards = openCards.filter(function (openCard) {
   return openCard !== card;
  });
  activeCard = openCards.length ? openCards[openCards.length - 1] : null;

  var closeTimer = window.setTimeout(function () {
   finalizeClosedPanel(card, parts.panel);
  }, getTransitionDuration());
  closeTimers.set(card, closeTimer);

  if (returnFocus) {
   parts.toggle.focus({ preventScroll: true });
  }
 }

 function openPlanDetails(card) {
  var parts = getPlanParts(card);
  if (!parts.toggle || !parts.panel || !parts.backButton || !parts.normalContent || !parts.summaryView || !parts.detailsView) {
   return;
  }

  var previousCloseTimer = closeTimers.get(card);
  if (previousCloseTimer) {
   window.clearTimeout(previousCloseTimer);
   closeTimers.delete(card);
  }

  parts.panel.hidden = false;
  parts.panel.removeAttribute("inert");
  parts.detailsView.removeAttribute("inert");
  parts.summaryView.setAttribute("inert", "");
  parts.toggle.setAttribute("aria-expanded", "true");
  card.getBoundingClientRect();
  card.classList.add("is-details-open");
  parts.panel.focus({ preventScroll: true });
  if (openCards.indexOf(card) === -1) {
   openCards.push(card);
  }
  activeCard = card;
 }

 function requestOpenPlanDetails(card) {
  if (card.classList.contains("is-details-open")) {
   return;
  }

  openPlanDetails(card);
 }

 plansGrid.addEventListener("pointerdown", beginTouchGesture, true);
 plansGrid.addEventListener("pointermove", moveTouchGesture, true);
 plansGrid.addEventListener("pointercancel", cancelTouchGesture, true);
 plansGrid.addEventListener("pointerup", finishTouchGesture, true);

 plansGrid.addEventListener("click", function (event) {
  var control = getPlanControlFromTarget(event.target);
  if (!control) {
   return;
  }

  var suppressedUntil = suppressedTouchClicks.get(control);
  if (suppressedUntil) {
   suppressedTouchClicks.delete(control);
   if (suppressedUntil >= Date.now()) {
    event.preventDefault();
    return;
   }
  }

  if (pendingTouchActivations.has(control)) {
   pendingTouchActivations.delete(control);
  }

  activatePlanControl(control);
 });

 document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && activeCard) {
   closePlanDetails(activeCard, true);
  }
 });
}

initPlanDetails();
