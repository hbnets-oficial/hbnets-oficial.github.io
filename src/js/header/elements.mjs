// Elementos e tamanhos de tela do cabeçalho, usados pelo menu, pela busca e pelo indicador.
import { getCombosHref } from "../shared/page.mjs";

export var menuButton = document.querySelector("[data-js-menu-trigger]");
export var menu = document.querySelector("[data-js-primary-nav]");
export var header = document.querySelector("[data-js-header]");
export var headerShell = document.querySelector(".header-shell");
export var searchButton = document.querySelector("[data-js-header-search-trigger]");
export var searchForm = document.querySelector("[data-js-header-search-form]");
export var searchPanel = document.querySelector("[data-js-header-search-panel]");
export var searchInput = document.querySelector("[data-js-header-search-input]");
export var searchClearButton = document.querySelector("[data-js-header-search-clear]");
export var searchCloseButton = document.querySelector("[data-js-header-search-close]");
export var desktopSearchCloseMedia = window.matchMedia("(min-width: 640px)");
export var mobileHeaderSearchMedia = window.matchMedia("(max-width: 639px)");
export var mobileHeaderMenuMedia = window.matchMedia("(max-width: 1023px)");
export var mobileNavigationMedia = window.matchMedia("(max-width: 1279px)");

if (menu && !menu.querySelector(".mobile-menu-actions")) {
 var mobileMenuActions = document.createElement("div");
 mobileMenuActions.className = "mobile-menu-actions";

 var mobileClientButton = document.createElement("a");
 mobileClientButton.className = "mobile-client-menu-btn";
 mobileClientButton.href = "https://central.hbnets.com.br/central_assinante_web/login";
 mobileClientButton.target = "_blank";
 mobileClientButton.rel = "noopener noreferrer";
 mobileClientButton.setAttribute("aria-label", "Acessar Área do cliente");
 mobileClientButton.innerHTML = [
  '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path></svg>',
  '<span>Área do cliente</span>'
 ].join("");

 var mobileSignupButton = document.createElement("a");
 mobileSignupButton.className = "mobile-signup-menu-btn";
 mobileSignupButton.href = getCombosHref();
 mobileSignupButton.setAttribute("aria-label", "Ver combos promocionais da HBnets");
 mobileSignupButton.innerHTML = [
  '<svg class="wifi-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z"></path></svg>',
  '<span>Ver planos de internet</span>'
 ].join("");

 mobileMenuActions.appendChild(mobileClientButton);
 mobileMenuActions.appendChild(mobileSignupButton);
 menu.insertBefore(mobileMenuActions, menu.firstChild);
}
