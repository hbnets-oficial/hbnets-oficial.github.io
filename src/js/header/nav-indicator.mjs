// Marca que acompanha o item do menu e o menu suspenso do computador.
import { headerShell, menu } from "./elements.mjs";
import { root } from "../shared/page.mjs";

var navLinks = menu ? Array.prototype.slice.call(menu.querySelectorAll(".nav-link")) : [];
var desktopNavMedia = window.matchMedia("(min-width: 1024px)");
var headerIndicatorTargets = navLinks.slice();

function getDefaultHeaderIndicatorTarget() {
 var explicitlyActiveTarget = headerIndicatorTargets.find(function (target) {
  return target.classList.contains("active") || target.getAttribute("aria-current") === "page";
 });
 if (explicitlyActiveTarget) {
  return explicitlyActiveTarget;
 }

 var currentPath = window.location.pathname.replace(/index\.html$/i, "").replace(/\/+$/, "") || "/";
 var sectionHref = null;
 if (currentPath === "/tv-e-streaming" || currentPath.indexOf("/tv-e-streaming/") === 0) {
  sectionHref = "/tv-e-streaming/";
 } else if (["/quem-somos", "/trabalhe-conosco", "/redes-sociais"].indexOf(currentPath) >= 0) {
  sectionHref = "/quem-somos/";
 } else if (["/central-de-ajuda", "/aplicativo-hbnets"].indexOf(currentPath) >= 0) {
  sectionHref = "/central-de-ajuda/";
 } else if (["/formulario"].indexOf(currentPath) >= 0 || currentPath === "/") {
  sectionHref = "/#combos";
 }

 if (sectionHref) {
  var sectionTarget = headerIndicatorTargets.find(function (target) {
   // Compara o endereço já resolvido: na página inicial o link vira "#combos" na montagem.
   return target.pathname + target.hash === sectionHref;
  });
  if (sectionTarget) {
   return sectionTarget;
  }
 }

 // Páginas fora do menu (Política, Termos, 404) não marcam nenhum item: antes o primeiro, "Planos", aparecia como página atual.
 return null;
}

function setHeaderIndicator(target, scale) {
 if (root.classList.contains("header-search-open")) {
  if (headerShell) {
   headerShell.style.setProperty("--header-indicator-opacity", "0");
  }
  return;
 }

 if (!headerShell || !target || !desktopNavMedia.matches) {
  if (headerShell) {
   headerShell.style.setProperty("--header-indicator-opacity", "0");
  }
  return;
 }

 var shellBox = headerShell.getBoundingClientRect();
 var targetBox = target.getBoundingClientRect();
 var indicatorWidth = targetBox.width * scale;
 var indicatorX = targetBox.left - shellBox.left + ((targetBox.width - indicatorWidth) / 2);

 headerShell.style.setProperty("--header-indicator-x", indicatorX + "px");
 headerShell.style.setProperty("--header-indicator-w", indicatorWidth + "px");
 headerShell.style.setProperty("--header-indicator-opacity", "1");
}

export function setDefaultHeaderIndicator() {
 setHeaderIndicator(getDefaultHeaderIndicatorTarget(), 1);
}

function getHeaderIndicatorTargetFromNode(node) {
 var target = node instanceof Element ? node : null;
 var navLink = target && target.closest ? target.closest(".nav-link") : null;
 if (navLink && headerShell && headerShell.contains(navLink)) {
  return navLink;
 }

 var sharedDropdown = target && target.closest ? target.closest(".nav-dropdown--shared") : null;
 if (!sharedDropdown || !sharedDropdown.classList.contains("is-open")) {
  return null;
 }

 var indicatorIndex = Number.parseInt(sharedDropdown.getAttribute("data-header-indicator-index"), 10);
 return Number.isInteger(indicatorIndex) ? headerIndicatorTargets[indicatorIndex] || null : null;
}

if (headerShell && headerIndicatorTargets.length) {
 headerIndicatorTargets.forEach(function (target) {
  target.addEventListener("mouseover", function () {
   setHeaderIndicator(target, 0.5);
  });

  target.addEventListener("mouseenter", function () {
   setHeaderIndicator(target, 0.5);
  });

  target.addEventListener("pointerenter", function () {
   setHeaderIndicator(target, 0.5);
  });

   target.addEventListener("focus", function () {
    setHeaderIndicator(target, 0.5);
   });

   target.addEventListener("pointerleave", function (event) {
    if (!event.relatedTarget || !target.contains(event.relatedTarget)) {
     var relatedIndicatorTarget = getHeaderIndicatorTargetFromNode(event.relatedTarget);
     if (relatedIndicatorTarget) {
      setHeaderIndicator(relatedIndicatorTarget, 0.5);
     } else {
      setDefaultHeaderIndicator();
     }
    }
   }, { passive: true });

   target.addEventListener("focusout", function (event) {
    if (!event.relatedTarget || !target.contains(event.relatedTarget)) {
     var relatedIndicatorTarget = getHeaderIndicatorTargetFromNode(event.relatedTarget);
     if (relatedIndicatorTarget) {
      setHeaderIndicator(relatedIndicatorTarget, 0.5);
     } else {
      setDefaultHeaderIndicator();
     }
    }
   });
  });

 headerShell.addEventListener("mousemove", function (event) {
  if (root.classList.contains("header-search-open")) {
   setDefaultHeaderIndicator();
   return;
  }

  var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
  if (indicatorTarget) {
   setHeaderIndicator(indicatorTarget, 0.5);
  } else {
   setDefaultHeaderIndicator();
  }
 });

 headerShell.addEventListener("pointerover", function (event) {
  var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
  if (indicatorTarget) {
   setHeaderIndicator(indicatorTarget, 0.5);
  }
 }, { passive: true });

 headerShell.addEventListener("focusin", function (event) {
  var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
  if (indicatorTarget) {
   setHeaderIndicator(indicatorTarget, 0.5);
  }
 });

 document.addEventListener("mousemove", function (event) {
  if (!headerShell.contains(event.target)) {
   setDefaultHeaderIndicator();
  }
 });

  headerShell.addEventListener("mouseleave", setDefaultHeaderIndicator);
  headerShell.addEventListener("pointerleave", setDefaultHeaderIndicator, { passive: true });
 headerShell.addEventListener("focusout", function () {
  window.requestAnimationFrame(function () {
   if (!headerShell.contains(document.activeElement)) {
    setDefaultHeaderIndicator();
   }
  });
 });

 window.addEventListener("resize", function () {
  setDefaultHeaderIndicator();
 });
 setDefaultHeaderIndicator();
 window.requestAnimationFrame(function () {
  headerShell.classList.add("nav-indicator-ready");
  setDefaultHeaderIndicator();
 });
}

function setupDesktopNavDropdownMorphing() {
 if (!menu) {
  return;
 }

 var desktopHoverMedia = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
 var navItems = Array.prototype.slice.call(menu.querySelectorAll(".nav-item")).filter(function (item) {
  return item.parentElement === menu && Array.prototype.some.call(item.children, function (child) {
   return child instanceof HTMLElement && child.classList.contains("nav-dropdown");
  });
 });
 var sharedDropdown = null;
 var activeItem = null;
 var closeTimer = null;
 var highlightedDropdownLink = null;
 var highlightIsActive = false;
 var highlightClearTimer = null;
 var lastHighlightDropdown = null;
 var highlightLeftAt = 0;

 if (!navItems.length) {
  return;
 }

 function reorderHbNetsDropdownLinks() {
  Array.prototype.forEach.call(menu.querySelectorAll(".nav-dropdown"), function (dropdown) {
   var addressLink = dropdown.querySelector('a[href*="resposta=endereco-hbnets"]');
   var aboutLink = dropdown.querySelector('a[href="/quem-somos/"]');
   var careerLink = dropdown.querySelector('a[href="/trabalhe-conosco/"]');
   var socialLink = dropdown.querySelector('a[href="/redes-sociais/"]');

   if (!addressLink || !aboutLink || !careerLink || !socialLink) {
    return;
   }

   [addressLink, aboutLink, careerLink, socialLink].forEach(function (link) {
    dropdown.appendChild(link);
   });

   var addressIcon = addressLink.querySelector(".nav-dropdown__icon");
   if (addressIcon && addressIcon !== addressLink.firstElementChild) {
    addressLink.insertBefore(addressIcon, addressLink.firstElementChild);
   }
  });
 }

 reorderHbNetsDropdownLinks();

 function cancelClose() {
  if (closeTimer !== null) {
   window.clearTimeout(closeTimer);
   closeTimer = null;
  }
 }

 function getSourceDropdown(item) {
  return Array.prototype.find.call(item.children, function (child) {
   return child instanceof HTMLElement && child.classList.contains("nav-dropdown");
  }) || null;
 }

 function ensureSharedDropdown() {
  if (sharedDropdown instanceof HTMLElement) {
   return sharedDropdown;
  }

  sharedDropdown = document.createElement("div");
  sharedDropdown.className = "nav-dropdown nav-dropdown--shared";
  sharedDropdown.setAttribute("aria-hidden", "true");
  menu.appendChild(sharedDropdown);
  sharedDropdown.addEventListener("pointerenter", cancelClose, { passive: true });
  sharedDropdown.addEventListener("pointerleave", function (event) {
   if (activeItem instanceof HTMLElement && event.relatedTarget && activeItem.contains(event.relatedTarget)) {
    return;
   }
   scheduleClose(event.relatedTarget);
  }, { passive: true });
  return sharedDropdown;
 }

 function isWithinDropdownZone(target) {
  if (!(target instanceof Node)) {
   return false;
  }

  return (activeItem instanceof HTMLElement && activeItem.contains(target))
   || (sharedDropdown instanceof HTMLElement && sharedDropdown.contains(target));
 }

 function scheduleClose(relatedTarget) {
  cancelClose();
  if (isWithinDropdownZone(relatedTarget)) {
   return;
  }

  closeTimer = window.setTimeout(function () {
   closeTimer = null;
   if (!isWithinDropdownZone(relatedTarget)) {
    closeSharedDropdown();
   }
  }, 80);
 }

 function measureDropdown(sourceDropdown) {
  var measurement = sourceDropdown.cloneNode(true);
  measurement.classList.add("nav-dropdown--shared", "is-open");
  measurement.classList.add("nav-dropdown--measurement");
  measurement.setAttribute("aria-hidden", "true");
  if (sourceDropdown.classList.contains("nav-dropdown--streaming")) {
   measurement.style.setProperty("min-width", window.getComputedStyle(sourceDropdown).minWidth, "important");
  }
  menu.appendChild(measurement);
  var rect = measurement.getBoundingClientRect();
  measurement.remove();
  return {
   width: Math.ceil(rect.width),
   height: Math.ceil(rect.height)
  };
 }

 function copyDropdownContent(sourceDropdown, targetDropdown) {
  lastHighlightDropdown = null;
  highlightLeftAt = 0;
  highlightedDropdownLink = null;
  highlightIsActive = false;
  targetDropdown.classList.remove("is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");

  while (targetDropdown.firstChild) {
   targetDropdown.removeChild(targetDropdown.firstChild);
  }

  Array.prototype.forEach.call(sourceDropdown.children, function (child) {
   targetDropdown.appendChild(child.cloneNode(true));
  });
 }

 function getDropdownLink(target) {
  var link = target && target.closest ? target.closest(".nav-dropdown > a") : null;
  if (!(link instanceof HTMLElement) || !menu.contains(link)) {
   return null;
  }
  return link;
 }

 function setDropdownHighlight(link) {
  if (!desktopHoverMedia.matches || !(link instanceof HTMLElement)) {
   return;
  }

  window.clearTimeout(highlightClearTimer);
  highlightClearTimer = null;
  var dropdown = link.parentElement;
  if (!(dropdown instanceof HTMLElement) || !dropdown.classList.contains("nav-dropdown")) {
   return;
  }

  if (link.matches('.streaming-menu-link--guide[href="/tv-e-streaming/"]')) {
   clearDropdownHighlight(dropdown);
   return;
  }

  var dropdownRect = dropdown.getBoundingClientRect();
  var linkRect = link.getBoundingClientRect();
  if (linkRect.width <= 0 || linkRect.height <= 0) {
   return;
  }

  var crossingGap = lastHighlightDropdown === dropdown && performance.now() - highlightLeftAt < 140;
  var appearInstantly = !highlightIsActive && !crossingGap;
  highlightedDropdownLink = link;
  if (appearInstantly) {
   dropdown.classList.add("is-nav-dropdown-highlight-appearing-instantly");
  } else {
   dropdown.classList.remove("is-nav-dropdown-highlight-appearing-instantly");
  }
  dropdown.style.setProperty("--nav-dropdown-highlight-x", (linkRect.left - dropdownRect.left).toFixed(1) + "px");
  dropdown.style.setProperty("--nav-dropdown-highlight-y", (linkRect.top - dropdownRect.top).toFixed(1) + "px");
  dropdown.style.setProperty("--nav-dropdown-highlight-w", linkRect.width.toFixed(1) + "px");
  dropdown.style.setProperty("--nav-dropdown-highlight-h", linkRect.height.toFixed(1) + "px");
  dropdown.classList.add("is-nav-dropdown-highlight-visible");
  if (appearInstantly) {
   void dropdown.offsetWidth;
   dropdown.classList.remove("is-nav-dropdown-highlight-appearing-instantly");
  }
  highlightIsActive = true;
 }

 function clearDropdownHighlight(dropdown) {
  if (!(dropdown instanceof HTMLElement)) {
   return;
  }

  if (highlightedDropdownLink && highlightedDropdownLink.parentElement !== dropdown) {
   return;
  }

  highlightedDropdownLink = null;
  lastHighlightDropdown = dropdown;
  highlightLeftAt = performance.now();
  highlightIsActive = false;
  dropdown.classList.remove("is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");
 }

 function setSharedGeometry(item, size) {
  var menuRect = menu.getBoundingClientRect();
  var itemRect = item.getBoundingClientRect();
  var viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  var viewportPadding = 12;
  var desiredLeft = itemRect.left - menuRect.left + ((itemRect.width - size.width) / 2);
  var minimumLeft = viewportPadding - menuRect.left;
  var maximumLeft = viewportWidth - viewportPadding - menuRect.left - size.width;
  var left = Math.max(minimumLeft, Math.min(maximumLeft, desiredLeft));

  sharedDropdown.style.setProperty("--nav-dropdown-x", left.toFixed(1) + "px");
  sharedDropdown.style.setProperty("--nav-dropdown-width", size.width + "px");
  sharedDropdown.style.setProperty("--nav-dropdown-height", size.height + "px");
 }

 function openFor(item) {
  if (!desktopHoverMedia.matches) {
   return;
  }

  var sourceDropdown = getSourceDropdown(item);
  if (!(sourceDropdown instanceof HTMLElement)) {
   return;
  }

  var targetDropdown = ensureSharedDropdown();
  cancelClose();
  var isAlreadyOpen = targetDropdown.classList.contains("is-open");
  if (!isAlreadyOpen) {
   targetDropdown.classList.add("is-position-resetting");
  }
  targetDropdown.hidden = false;
  targetDropdown.classList.remove("is-closing");

  if (activeItem === item && isAlreadyOpen) {
   return;
  }

  var isSwitching = isAlreadyOpen && activeItem instanceof HTMLElement && activeItem !== item;
  var previousIndex = activeItem instanceof HTMLElement ? navItems.indexOf(activeItem) : -1;
  var nextIndex = navItems.indexOf(item);
  var slideOffset = nextIndex < previousIndex ? -18 : 18;

  activeItem = item;
  menu.classList.add("is-nav-dropdown-morphing");
  var nextSize = measureDropdown(sourceDropdown);
  copyDropdownContent(sourceDropdown, targetDropdown);
  setSharedGeometry(item, nextSize);
  if (!isAlreadyOpen) {
   void targetDropdown.offsetWidth;
   targetDropdown.classList.remove("is-position-resetting");
  }
  var indicatorTarget = item.querySelector(".nav-link");
  var indicatorIndex = headerIndicatorTargets.indexOf(indicatorTarget);
  if (indicatorIndex >= 0) {
   targetDropdown.setAttribute("data-header-indicator-index", String(indicatorIndex));
  } else {
   targetDropdown.removeAttribute("data-header-indicator-index");
  }
  targetDropdown.setAttribute("aria-hidden", "false");
  targetDropdown.style.setProperty("--nav-dropdown-slide-x", slideOffset + "px");
  targetDropdown.classList.toggle("is-switching", isSwitching);
  targetDropdown.classList.remove("is-changing");
  void targetDropdown.offsetWidth;
  targetDropdown.classList.add("is-changing");

  if (targetDropdown.classList.contains("is-open")) {
   return;
  }

  window.requestAnimationFrame(function () {
   if (activeItem === item && desktopHoverMedia.matches) {
    targetDropdown.classList.add("is-open");
   }
  });
 }

 function closeSharedDropdown() {
  cancelClose();
  activeItem = null;
  highlightedDropdownLink = null;
  highlightIsActive = false;

  if (!(sharedDropdown instanceof HTMLElement)) {
   menu.classList.remove("is-nav-dropdown-morphing");
   return;
  }

  sharedDropdown.classList.add("is-closing");
  sharedDropdown.classList.remove("is-open", "is-changing", "is-switching", "is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");
  sharedDropdown.setAttribute("aria-hidden", "true");
  closeTimer = window.setTimeout(function () {
   if (activeItem === null) {
    sharedDropdown.classList.remove("is-closing");
    sharedDropdown.hidden = true;
    menu.classList.remove("is-nav-dropdown-morphing");
   }
   closeTimer = null;
  }, 300);
 }

 function resetForViewport() {
  cancelClose();
  activeItem = null;
  highlightIsActive = false;
  menu.classList.remove("is-nav-dropdown-morphing");
  if (sharedDropdown instanceof HTMLElement) {
   sharedDropdown.remove();
   sharedDropdown = null;
  }
 }

 navItems.forEach(function (item) {
  item.addEventListener("pointerenter", function () {
   openFor(item);
  }, { passive: true });
  item.addEventListener("pointerleave", function (event) {
   if (activeItem === item) {
    scheduleClose(event.relatedTarget);
   }
  }, { passive: true });
 });

 menu.addEventListener("pointerover", function (event) {
  var link = getDropdownLink(event.target);
  if (link && (!highlightIsActive || highlightedDropdownLink !== link)) {
   setDropdownHighlight(link);
  }
 });

 menu.addEventListener("pointerout", function (event) {
  var link = getDropdownLink(event.target);
  if (!link) {
   return;
  }

  var dropdown = link.parentElement;
  var nextLink = getDropdownLink(event.relatedTarget);
  if (nextLink && nextLink.parentElement === dropdown) {
   return;
  }
  window.clearTimeout(highlightClearTimer);
  highlightClearTimer = window.setTimeout(function () { clearDropdownHighlight(dropdown); }, 120);
 });

 menu.addEventListener("focusin", function (event) {
  var link = getDropdownLink(event.target);
  if (link) {
   setDropdownHighlight(link);
  }
 });

 menu.addEventListener("focusout", function (event) {
  var link = getDropdownLink(event.target);
  if (!link) {
   return;
  }

  var dropdown = link.parentElement;
  var nextLink = getDropdownLink(event.relatedTarget);
  if (nextLink && nextLink.parentElement === dropdown) {
   return;
  }
  if (event.relatedTarget && dropdown.contains(event.relatedTarget)) {
   return;
  }
  clearDropdownHighlight(dropdown);
 });

 window.addEventListener("resize", function () {
  if (highlightedDropdownLink && highlightedDropdownLink.isConnected) {
   setDropdownHighlight(highlightedDropdownLink);
  }
 });

 menu.addEventListener("pointerleave", closeSharedDropdown, { passive: true });
 menu.addEventListener("pointerleave", function () {
  lastHighlightDropdown = null;
  highlightLeftAt = 0;
 }, { passive: true });

 document.addEventListener("pointerdown", function (event) {
  if (!desktopHoverMedia.matches) {
   return;
  }

  var target = event.target instanceof Element ? event.target : null;
  var interactiveTarget = target ? target.closest(".nav-item, .nav-dropdown--shared") : null;
  if (interactiveTarget && menu.contains(interactiveTarget)) {
   return;
  }
  closeSharedDropdown();
 });

 if (typeof desktopHoverMedia.addEventListener === "function") {
  desktopHoverMedia.addEventListener("change", function (event) {
   if (!event.matches) {
    resetForViewport();
   }
  });
 } else if (typeof desktopHoverMedia.addListener === "function") {
  desktopHoverMedia.addListener(function (event) {
   if (!event.matches) {
    resetForViewport();
   }
  });
 }
}

setupDesktopNavDropdownMorphing();
