// No celular, o cabeçalho some ao descer e volta ao subir.
import { header } from "./elements.mjs";
import { root } from "../shared/page.mjs";

function setupMobileAutoHideHeader() {
 if (!(header instanceof HTMLElement)) {
  return;
 }

 var lastScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
 var headerScrollOffset = 0;
 var scrollFrame = null;

 function getHeaderHeight() {
  var measuredHeight = header.getBoundingClientRect().height;
  if (measuredHeight > 0) {
   return measuredHeight;
  }

  return parseFloat(window.getComputedStyle(root).getPropertyValue("--site-header-height")) || 0;
 }

 function setHeaderScrollOffset(offset) {
  var maximumOffset = -getHeaderHeight();
  headerScrollOffset = Math.max(maximumOffset, Math.min(0, offset));
  header.style.setProperty("--header-scroll-offset", headerScrollOffset.toFixed(2) + "px");
 }

 function showHeader() {
  header.classList.remove("is-mobile-hidden");
  setHeaderScrollOffset(0);
 }

 function updateHeaderVisibility() {
  scrollFrame = null;
  var currentScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
  var scrollDelta = currentScrollY - lastScrollY;

  if (
   currentScrollY <= 24
   || root.classList.contains("header-menu-open")
   || root.classList.contains("header-search-open")
  ) {
   showHeader();
   lastScrollY = currentScrollY;
   return;
  }

  setHeaderScrollOffset(headerScrollOffset - scrollDelta);
  lastScrollY = currentScrollY;
 }

 function scheduleHeaderVisibilityUpdate() {
  if (scrollFrame === null) {
   scrollFrame = window.requestAnimationFrame(updateHeaderVisibility);
  }
 }

 window.addEventListener("scroll", scheduleHeaderVisibilityUpdate, { passive: true });
 header.addEventListener("focusin", showHeader);
 window.addEventListener("resize", function () {
  setHeaderScrollOffset(headerScrollOffset);
  lastScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
 }, { passive: true });
}

setupMobileAutoHideHeader();
