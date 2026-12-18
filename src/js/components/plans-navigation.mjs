// Links que levam aos combos, vindos desta ou de outra página.
import { reducedMotionMedia, root } from "../shared/page.mjs";
import { closeHeaderSearch } from "../header/search.mjs";
import { closeMobileMenu } from "../header/mobile-menu.mjs";

var plansNavigationStorageKey = "hb-plans-confetti-navigation";
var plansNavigationStorageMaxAge = 15000;

function rememberPlansNavigation() {
 try {
  window.sessionStorage.setItem(plansNavigationStorageKey, String(Date.now()));
 } catch (error) {
  // A navegação normal continua funcionando mesmo se o armazenamento estiver indisponível.
 }
}

function consumePlansNavigation() {
 try {
  var timestamp = Number(window.sessionStorage.getItem(plansNavigationStorageKey));
  window.sessionStorage.removeItem(plansNavigationStorageKey);
  return Number.isFinite(timestamp) && Date.now() - timestamp <= plansNavigationStorageMaxAge;
 } catch (error) {
  return false;
 }
}

function isPrimaryPlansNavigationClick(event, link) {
 return (!event.button || event.button === 0)
  && !event.metaKey
  && !event.ctrlKey
  && !event.shiftKey
  && !event.altKey
  && !link.hasAttribute("download")
  && (!link.target || link.target === "_self");
}

function isCombosDestinationLink(link) {
 if (!(link instanceof HTMLAnchorElement)) {
  return false;
 }

 var href = link.getAttribute("href");
 if (!href) {
  return false;
 }

 try {
  var linkUrl = new URL(href, window.location.href);
  return linkUrl.origin === window.location.origin && linkUrl.hash === "#combos";
 } catch (error) {
  return false;
 }
}

function isHomePagePath(pathname) {
 var normalizedPath = String(pathname || "/").replace(/\/+$/, "") || "/";
 return normalizedPath === "/" || normalizedPath === "/index.html";
}

function isSameDocumentCombosLink(link) {
 if (!isCombosDestinationLink(link) || !document.getElementById("combos")) {
  return false;
 }

 try {
  var linkUrl = new URL(link.getAttribute("href"), window.location.href);
  var currentPath = window.location.pathname;
  var samePath = linkUrl.pathname === currentPath || (isHomePagePath(linkUrl.pathname) && isHomePagePath(currentPath));
  return samePath;
 } catch (error) {
  return false;
 }
}

function getCombosScrollTop() {
 var combos = document.getElementById("combos");
 if (!combos) {
  return null;
 }

 var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
 var pageOffset = window.pageYOffset || document.documentElement.scrollTop || 0;
 var headerHeight = parseFloat(window.getComputedStyle(root).getPropertyValue("--site-header-height")) || 0;
 var heading = combos.querySelector(".hb-plans-header");
 var target = heading || combos;
 var targetTop = target.getBoundingClientRect().top + pageOffset - headerHeight;

 var maximumScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
 return Math.max(0, Math.min(maximumScroll, Math.round(targetTop)));
}

function waitForCombosArrival(callback) {
 var combos = document.getElementById("combos");
 if (!combos || typeof callback !== "function") {
  return;
 }

 var target = combos.querySelector(".hb-plans-header") || combos;
 var startedAt = window.performance && typeof window.performance.now === "function"
  ? window.performance.now()
  : Date.now();

 function isTargetVisible() {
  var targetBox = target.getBoundingClientRect();
  var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  return targetBox.height > 0 && targetBox.top >= -12 && targetBox.bottom <= viewportHeight + 12;
 }

 function checkArrival() {
  var now = window.performance && typeof window.performance.now === "function"
   ? window.performance.now()
   : Date.now();
  if (isTargetVisible()) {
   callback();
   return;
  }
  if (now - startedAt >= 3000) {
   return;
  }
  window.requestAnimationFrame(checkArrival);
 }

 window.requestAnimationFrame(checkArrival);
}

function notifyPlansArrived() {
 window.dispatchEvent(new CustomEvent("hb:plans-arrived"));
}

function scrollToCombos(options) {
 var targetTop = getCombosScrollTop();
 if (targetTop === null) {
  return false;
 }

 options = options || {};
 if (options.updateHash && window.location.hash !== "#combos") {
  window.history.pushState(null, "", "#combos");
 }

 window.scrollTo({
  top: targetTop,
  behavior: options.behavior || (reducedMotionMedia.matches ? "auto" : "smooth")
 });
 if (typeof options.onArrive === "function") {
  waitForCombosArrival(options.onArrive);
 }
 return true;
}

function waitForPlanLayout(callback) {
 // The plan markup is already available; unrelated images must not delay arrival.
 window.requestAnimationFrame(callback);
}

function positionCombosFromHash(wasNavigationRequested) {
 if (window.location.hash !== "#combos") {
  return;
 }

 waitForPlanLayout(function () {
  window.requestAnimationFrame(function () {
   if (window.location.hash === "#combos") {
    scrollToCombos({
     behavior: "auto",
     onArrive: wasNavigationRequested ? notifyPlansArrived : null
    });
   }
  });
 });
}

function initComboScrollLinks() {
 document.addEventListener("click", function (event) {
  var link = event.target instanceof Element ? event.target.closest("a[href]") : null;
  if (!link || event.defaultPrevented || !isCombosDestinationLink(link) || !isPrimaryPlansNavigationClick(event, link)) {
   return;
  }

  if (!isSameDocumentCombosLink(link)) {
   rememberPlansNavigation();
   return;
  }

  event.preventDefault();
  var searchWasOpen = root.classList.contains("header-search-open");
  if (searchWasOpen) {
   closeHeaderSearch();
  }
  closeMobileMenu(false, false);

  var scroll = function () {
   scrollToCombos({
    updateHash: true,
    onArrive: notifyPlansArrived
   });
  };
  if (searchWasOpen && !reducedMotionMedia.matches) {
   window.setTimeout(scroll, 180);
  } else {
   scroll();
  }
 });

 if (window.location.hash === "#combos") {
  positionCombosFromHash(consumePlansNavigation());
 }

 window.addEventListener("hashchange", function () {
  positionCombosFromHash(false);
 });
}
initComboScrollLinks();
