// Menu do celular: abrir, fechar, travar a rolagem e acessibilidade.
import { reducedMotionMedia, root } from "../shared/page.mjs";
import { header, menu, menuButton, mobileHeaderMenuMedia, mobileNavigationMedia } from "./elements.mjs";
import { closeHeaderSearch } from "./search.mjs";

var mobileMenuCloseTimer = null;

var mobileMenuScrollPosition = 0;
var isMobileMenuScrollLocked = false;

function lockMobileMenuScroll() {
 if (isMobileMenuScrollLocked) return;

 mobileMenuScrollPosition = Math.max(0, window.scrollY || window.pageYOffset || 0);
 isMobileMenuScrollLocked = true;
}

function unlockMobileMenuScroll() {
 if (!isMobileMenuScrollLocked) return;

 var restorePosition = mobileMenuScrollPosition;
 var previousScrollBehavior = root.style.scrollBehavior;
 root.style.scrollBehavior = "auto";
 isMobileMenuScrollLocked = false;
 window.scrollTo(0, restorePosition);
 root.style.scrollBehavior = previousScrollBehavior;
}

function setMenuTriggerState(isOpen) {
 if (!menuButton) {
  return;
 }

 menuButton.setAttribute("aria-expanded", String(isOpen));
 menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

 var accessibleLabel = menuButton.querySelector(".sr-only");
 if (accessibleLabel) {
  accessibleLabel.textContent = isOpen ? "Fechar menu" : "Abrir menu";
 }
}

export function setMobileSearchTriggerState(isSearchOpen) {
 if (!menuButton) {
  return;
 }

 if (!isSearchOpen) {
  menuButton.setAttribute("aria-controls", "primary-nav");
  setMenuTriggerState(menu ? menu.classList.contains("is-open") : false);
  return;
 }

 menuButton.setAttribute("aria-expanded", "true");
 menuButton.setAttribute("aria-label", "Fechar busca");
 menuButton.setAttribute("aria-controls", "header-search-panel");

 var accessibleLabel = menuButton.querySelector(".sr-only");
 if (accessibleLabel) {
  accessibleLabel.textContent = "Fechar busca";
 }
}

function syncMobileMenuAccessibility(isOpen, restoreFocus) {
 if (!menu) {
  return;
 }

 if (!mobileNavigationMedia.matches) {
  menu.removeAttribute("aria-hidden");
  menu.removeAttribute("inert");
  return;
 }

 if (isOpen) {
  menu.setAttribute("aria-hidden", "false");
  menu.removeAttribute("inert");
  return;
 }

 if (menu.contains(document.activeElement) || restoreFocus) {
  menuButton.focus({ preventScroll: true });
 }

 menu.setAttribute("aria-hidden", "true");
 menu.setAttribute("inert", "");
}

function finishMobileMenuClose() {
 if (mobileMenuCloseTimer !== null) {
  window.clearTimeout(mobileMenuCloseTimer);
  mobileMenuCloseTimer = null;
 }

 if (menu) {
  menu.classList.remove("is-open");
 }
 root.classList.remove("header-menu-open", "header-menu-closing");
 setMenuTriggerState(false);
 syncMobileMenuAccessibility(false, false);
 unlockMobileMenuScroll();
}

export function closeMobileMenu(animateClose, restoreFocus) {
 if (!menu) {
   return;
 }

 var isOpen = menu.classList.contains("is-open");
 setMenuTriggerState(false);
 syncMobileMenuAccessibility(false, Boolean(restoreFocus));

 if (!isOpen) {
  return;
 }

 if (!animateClose || reducedMotionMedia.matches) {
  finishMobileMenuClose();
  return;
 }

 root.classList.add("header-menu-closing");
 mobileMenuCloseTimer = window.setTimeout(finishMobileMenuClose, 160);
}

function syncMobileMenuViewport() {
 if (!menu || !menuButton) {
  return;
 }

 if (!mobileNavigationMedia.matches) {
  finishMobileMenuClose();
  return;
 }

 var isOpen = menu.classList.contains("is-open");
 if (root.classList.contains("header-search-open") && mobileHeaderMenuMedia.matches) {
  setMobileSearchTriggerState(true);
 } else {
  setMenuTriggerState(isOpen);
 }
 syncMobileMenuAccessibility(isOpen, false);
}

if (menuButton && menu) {
 menuButton.addEventListener("pointerdown", function () {
  menuButton.classList.add("is-pointer-activated");
 });

 menuButton.addEventListener("pointercancel", function () {
  menuButton.classList.remove("is-pointer-activated");
 });

 menuButton.addEventListener("click", function () {
  if (root.classList.contains("header-search-open")) {
   closeHeaderSearch();
   if (menuButton.classList.contains("is-pointer-activated")) {
    menuButton.blur();
    menuButton.classList.remove("is-pointer-activated");
   }
   return;
  }

  var isOpen = !menu.classList.contains("is-open");
  if (isOpen) {
   if (mobileMenuCloseTimer !== null) {
    window.clearTimeout(mobileMenuCloseTimer);
    mobileMenuCloseTimer = null;
   }
   root.classList.remove("header-menu-closing");
   lockMobileMenuScroll();
   if (header) {
    header.classList.remove("is-mobile-hidden");
   }
   root.classList.add("header-menu-open");
   menu.classList.add("is-open");
   setMenuTriggerState(true);
   syncMobileMenuAccessibility(true, false);
  } else {
   closeMobileMenu(true, false);
  }

  if (menuButton.classList.contains("is-pointer-activated")) {
   menuButton.blur();
   menuButton.classList.remove("is-pointer-activated");
  }
 });

}

document.addEventListener("keydown", function (event) {
 if (
  event.key === "Escape"
  && root.classList.contains("header-menu-open")
  && !root.classList.contains("header-search-open")
 ) {
  event.preventDefault();
  closeMobileMenu(true, true);
 }
});

if (typeof mobileNavigationMedia.addEventListener === "function") {
 mobileNavigationMedia.addEventListener("change", syncMobileMenuViewport);
} else if (typeof mobileNavigationMedia.addListener === "function") {
 mobileNavigationMedia.addListener(syncMobileMenuViewport);
}

syncMobileMenuViewport();

// Fechar menu ou busca ao clicar fora do header
document.addEventListener("click", function (event) {
 if (header && !header.contains(event.target)) {
  if (root.classList.contains("header-search-open")) {
   closeHeaderSearch();
  }
  closeMobileMenu();
 }
});
