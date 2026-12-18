// Abrir, fechar e enviar a busca do cabeçalho.
import {
  desktopSearchCloseMedia,
  header,
  mobileHeaderMenuMedia,
  mobileHeaderSearchMedia,
  searchButton,
  searchClearButton,
  searchCloseButton,
  searchForm,
  searchInput,
  searchPanel
} from "./elements.mjs";
import { getSitePath, normalizeSearchText, reducedMotionMedia, root } from "../shared/page.mjs";
import { updateHeaderSearchResults, updateHeaderSearchScrollbar } from "./search-index.mjs";
import { closeMobileMenu, setMobileSearchTriggerState } from "./mobile-menu.mjs";
import { setDefaultHeaderIndicator } from "./nav-indicator.mjs";

var headerSearchPausedAnimations = [];
var headerSearchAnimationPauseQueue = [];
var headerSearchAnimationPauseFrame = null;
var headerSearchCloseTimer = null;

function syncMobileHeaderSearchViewport() {
 if (!mobileHeaderSearchMedia.matches || !root.classList.contains("header-search-open")) {
  root.style.removeProperty("--header-search-viewport-height");
  return;
 }

 var viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
 if (viewportHeight > 0) {
  root.style.setProperty("--header-search-viewport-height", Math.round(viewportHeight) + "px");
 }
 window.requestAnimationFrame(updateHeaderSearchScrollbar);
}

function pauseHeaderSearchAnimationBatch() {
 headerSearchAnimationPauseFrame = null;

 headerSearchAnimationPauseQueue.splice(0, 6).forEach(function (animation) {
  if (animation.playState !== "running") {
   return;
  }

  try {
   animation.pause();
   headerSearchPausedAnimations.push(animation);
  } catch (error) {
   // Algumas animações já podem ter terminado entre a leitura e a pausa.
  }
 });

 if (headerSearchAnimationPauseQueue.length) {
  headerSearchAnimationPauseFrame = window.requestAnimationFrame(pauseHeaderSearchAnimationBatch);
 }
}

function pauseHeaderSearchBackgroundAnimations() {
 if (!header || typeof document.getAnimations !== "function") {
  return;
 }

 document.getAnimations().forEach(function (animation) {
  var target = animation.effect && animation.effect.target;
  if (
   !target
   || header.contains(target)
   || animation.playState !== "running"
   || headerSearchPausedAnimations.indexOf(animation) !== -1
   || headerSearchAnimationPauseQueue.indexOf(animation) !== -1
  ) {
   return;
  }

  headerSearchAnimationPauseQueue.push(animation);
 });

 if (headerSearchAnimationPauseFrame === null && headerSearchAnimationPauseQueue.length) {
  pauseHeaderSearchAnimationBatch();
 }
}

function resumeHeaderSearchBackgroundAnimations() {
 if (headerSearchAnimationPauseFrame !== null) {
  window.cancelAnimationFrame(headerSearchAnimationPauseFrame);
  headerSearchAnimationPauseFrame = null;
 }
 headerSearchAnimationPauseQueue.length = 0;

 var animations = headerSearchPausedAnimations.slice();
 headerSearchPausedAnimations.length = 0;

 animations.forEach(function (animation) {
  var target = animation.effect && animation.effect.target;
  if (!target || target.isConnected === false || animation.playState !== "paused") {
   return;
  }

  try {
   animation.play();
  } catch (error) {
   // Ignora animações removidas enquanto a busca estava aberta.
  }
 });
}

function openHeaderSearch() {
 if (!searchButton) {
  return;
 }

 if (headerSearchCloseTimer !== null) {
  window.clearTimeout(headerSearchCloseTimer);
  headerSearchCloseTimer = null;
 }
 pauseHeaderSearchBackgroundAnimations();
 root.classList.remove("header-search-no-transition");
 root.classList.remove("header-search-closing");
 root.classList.add("header-search-open");
 document.dispatchEvent(new CustomEvent("hbnets:header-search-change", {
  detail: { open: true }
 }));
 syncMobileHeaderSearchViewport();
 closeMobileMenu(false, false);
 if (mobileHeaderMenuMedia.matches) {
  setMobileSearchTriggerState(true);
 }
 searchButton.setAttribute("aria-expanded", "true");
 searchButton.setAttribute("aria-label", "Buscar");
 if (searchPanel) {
  searchPanel.removeAttribute("inert");
  searchPanel.setAttribute("aria-hidden", "false");
 }
 syncSearchClearButton();
 window.requestAnimationFrame(function () {
  pauseHeaderSearchBackgroundAnimations();
  setDefaultHeaderIndicator();
  if (mobileHeaderSearchMedia.matches) {
   updateHeaderSearchScrollbar();
  }
 });

 if (!mobileHeaderSearchMedia.matches) {
  window.setTimeout(updateHeaderSearchScrollbar, 280);
 }

 window.setTimeout(function () {
  if (!root.classList.contains("header-search-open") || root.classList.contains("header-search-closing")) {
   return;
  }

  if (searchInput && !mobileHeaderSearchMedia.matches) {
   searchInput.focus({ preventScroll: true });
  } else if (searchInput) {
   searchInput.blur();
  }
 }, 140);

 window.setTimeout(function () {
  setDefaultHeaderIndicator();
}, 190);
}

function performCloseHeaderSearch() {
 if (!root.classList.contains("header-search-open") || root.classList.contains("header-search-closing")) {
  return;
 }

 root.classList.add("header-search-closing");
 document.dispatchEvent(new CustomEvent("hbnets:header-search-change", {
  detail: { open: false }
 }));
 if (searchPanel && searchPanel.contains(document.activeElement)) {
  searchButton.focus({ preventScroll: true });
 }
 if (searchPanel) {
  searchPanel.setAttribute("aria-hidden", "true");
  searchPanel.setAttribute("inert", "");
 }
 searchButton.setAttribute("aria-expanded", "false");
 searchButton.setAttribute("aria-label", "Abrir busca");
 setMobileSearchTriggerState(false);
 syncSearchClearButton();

 var closeDelay = reducedMotionMedia.matches ? 0 : 160;
 headerSearchCloseTimer = window.setTimeout(function () {
  headerSearchCloseTimer = null;
  root.classList.remove("header-search-open", "header-search-closing");
  root.style.removeProperty("--header-search-viewport-height");
  resetHeaderSearchValue();
  setDefaultHeaderIndicator();
  resumeHeaderSearchBackgroundAnimations();
 }, closeDelay);
}

window.addEventListener("resize", syncMobileHeaderSearchViewport, { passive: true });
if (window.visualViewport) {
 window.visualViewport.addEventListener("resize", syncMobileHeaderSearchViewport, { passive: true });
}

function resetHeaderSearchValue() {
 if (!searchInput) {
  return;
 }

 searchInput.value = "";
 syncSearchClearButton();
 updateHeaderSearchResults();
}

export function closeHeaderSearch() {
 if (!searchButton) {
  return;
 }

 performCloseHeaderSearch();
}

function syncSearchClearButton() {
 if (!searchInput || !searchClearButton) {
  return;
 }

 var hasValue = Boolean(normalizeSearchText(searchInput.value || ""));
 var canClearSearch = root.classList.contains("header-search-open") && hasValue;
 if (searchForm) {
  searchForm.classList.toggle("has-value", hasValue);
 }
 searchClearButton.classList.toggle("is-visible", canClearSearch);
searchClearButton.disabled = !canClearSearch;
 // Fechada, a busca fica invisível: o campo e o "Fechar busca" saem da ordem do teclado
 // (o botão "Abrir busca" continua lá para abri-la).
 var searchIsOpen = root.classList.contains("header-search-open") && !root.classList.contains("header-search-closing");
 searchInput.tabIndex = searchIsOpen ? 0 : -1;
 if (searchCloseButton) {
  searchCloseButton.tabIndex = searchIsOpen ? 0 : -1;
 }
}
syncSearchClearButton();

function submitHeaderSearch() {
 if (!root.classList.contains("header-search-open")) {
  openHeaderSearch();
  return;
 }

 var submittedQuery = searchInput ? searchInput.value.trim() : "";
 if (!normalizeSearchText(submittedQuery)) {
  updateHeaderSearchResults();
  if (searchInput) {
   searchInput.focus({ preventScroll: true });
  }
  return;
 }

 window.location.href = getSitePath(
  "central-de-ajuda/index.html?busca=" + encodeURIComponent(submittedQuery)
 );
}

if (searchButton) {
 searchButton.addEventListener("click", function (event) {
  if (!root.classList.contains("header-search-open")) {
   event.preventDefault();
   openHeaderSearch();
  }
 });

 if (searchInput && searchClearButton) {
  searchInput.addEventListener("input", function () {
   syncSearchClearButton();
   updateHeaderSearchResults();
  });
  searchInput.addEventListener("search", function () {
   syncSearchClearButton();
   updateHeaderSearchResults();
  });
  searchInput.addEventListener("keydown", function (event) {
   if (event.key !== "Enter" || event.isComposing) {
    return;
   }

   event.preventDefault();
   submitHeaderSearch();
  });
  searchClearButton.addEventListener("click", function () {
   if (root.classList.contains("header-search-open")) {
    searchInput.value = "";
    searchInput.focus({ preventScroll: true });
    syncSearchClearButton();
    updateHeaderSearchResults();
    return;
   }

   syncSearchClearButton();
  });
  if (desktopSearchCloseMedia.addEventListener) {
   desktopSearchCloseMedia.addEventListener("change", syncSearchClearButton);
  } else if (desktopSearchCloseMedia.addListener) {
   desktopSearchCloseMedia.addListener(syncSearchClearButton);
  }
  syncSearchClearButton();
 }

 if (searchCloseButton) {
  searchCloseButton.addEventListener("click", function () {
   if (root.classList.contains("header-search-open")) {
    closeHeaderSearch();
    searchButton.focus({ preventScroll: true });
   }
  });
 }

 if (searchForm) {
  searchForm.addEventListener("submit", function (event) {
   event.preventDefault();
   submitHeaderSearch();
  });
 }

 document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && root.classList.contains("header-search-open")) {
   event.preventDefault();
   closeHeaderSearch();
   searchButton.focus({ preventScroll: true });
  }
 });

if (header) {
 function releaseTouchedHeaderControl(event) {
  if (event.pointerType !== "touch") {
   return;
  }

  var control = event.target && event.target.closest ? event.target.closest("a, button, summary, [role='button']") : null;
  if (control && typeof control.blur === "function") {
   window.requestAnimationFrame(function () {
    control.blur();
   });
  }
 }

 header.addEventListener("pointerup", releaseTouchedHeaderControl, { passive: true });
 header.addEventListener("pointercancel", releaseTouchedHeaderControl, { passive: true });

 header.addEventListener("click", function (event) {
  var link = event.target && event.target.closest ? event.target.closest(".header-search-panel a") : null;
   if (link) {
    closeHeaderSearch();
   }
  });
 }
}
