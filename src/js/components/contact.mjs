// Botão flutuante do WhatsApp e janela de contato do celular.
import { isMobileContactDevice } from "../shared/page.mjs";
import { closeHeaderSearch } from "../header/search.mjs";

var floatingWhatsapp = document.querySelector("[data-whatsapp-float]");
if (floatingWhatsapp) {
 var params = new URLSearchParams({
  phone: "5511969208983",
  type: "phone_number",
  app_absent: "0"
 });

 floatingWhatsapp.href = "https://api.whatsapp.com/send/?" + params.toString();

 // No celular o botão abre a janela de contato; no computador abre o WhatsApp em outra aba.
 // O que o leitor de tela anuncia acompanha o que o toque ou clique vai fazer.
 var syncFloatingWhatsapp = function () {
  if (isMobileContactDevice()) {
   floatingWhatsapp.setAttribute("aria-label", "Chamar HBnets no WhatsApp");
   floatingWhatsapp.setAttribute("aria-haspopup", "dialog");
   floatingWhatsapp.setAttribute("aria-controls", "contact-modal");
   if (!floatingWhatsapp.hasAttribute("aria-expanded")) floatingWhatsapp.setAttribute("aria-expanded", "false");
  } else {
   floatingWhatsapp.setAttribute("aria-label", "Chamar HBnets no WhatsApp (abre em nova aba)");
   floatingWhatsapp.removeAttribute("aria-haspopup");
   floatingWhatsapp.removeAttribute("aria-controls");
   floatingWhatsapp.removeAttribute("aria-expanded");
  }
 };
 syncFloatingWhatsapp();
 var floatingWhatsappQuery = window.matchMedia("(max-width: 767px)");
 if (floatingWhatsappQuery.addEventListener) floatingWhatsappQuery.addEventListener("change", syncFloatingWhatsapp);
}

var atendenteHumanoBtn = document.querySelector("#btn-atendente-humano");
var contactModal = document.querySelector("#contact-modal");
var contactModalLastTrigger = null;
var supportWhatsappUrl = "https://api.whatsapp.com/send/?phone=5511969208983&type=phone_number&app_absent=0";

function openContactModal(trigger) {
 if (!contactModal) {
  return false;
 }

 contactModalLastTrigger = trigger || null;
 contactModal.classList.add("is-active");
 contactModal.removeAttribute("inert");
 contactModal.setAttribute("aria-hidden", "false");
 document.documentElement.classList.add("contact-modal-open");

 if (contactModalLastTrigger) {
  contactModalLastTrigger.setAttribute("aria-expanded", "true");
 }

 window.requestAnimationFrame(function () {
  var firstAction = contactModal.querySelector(".modal-action-btn");
  if (firstAction) {
   firstAction.focus({ preventScroll: true });
  }
 });

 return true;
}

function getContactModalFocusable() {
 if (!contactModal) {
  return [];
 }

 return Array.prototype.slice.call(contactModal.querySelectorAll(
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
 )).filter(function (element) {
  return element.getClientRects().length > 0;
 });
}

function trapContactModalFocus(event) {
 if (!contactModal || !contactModal.classList.contains("is-active") || event.key !== "Tab") {
  return;
 }

 var focusable = getContactModalFocusable();
 if (!focusable.length) {
  event.preventDefault();
  return;
 }

 var firstFocusable = focusable[0];
 var lastFocusable = focusable[focusable.length - 1];
 if (event.shiftKey && document.activeElement === firstFocusable) {
  event.preventDefault();
  lastFocusable.focus({ preventScroll: true });
 } else if (!event.shiftKey && document.activeElement === lastFocusable) {
  event.preventDefault();
  firstFocusable.focus({ preventScroll: true });
 }
}

function closeContactModal() {
 if (!contactModal) {
  return;
 }

 contactModal.classList.remove("is-active");
 contactModal.setAttribute("aria-hidden", "true");
 contactModal.setAttribute("inert", "");
 document.documentElement.classList.remove("contact-modal-open");

 if (contactModalLastTrigger) {
  contactModalLastTrigger.setAttribute("aria-expanded", "false");
  if (document.contains(contactModalLastTrigger)) {
   contactModalLastTrigger.focus({ preventScroll: true });
  }
 }

 contactModalLastTrigger = null;
}

export function handleSupportContactClick(event) {
 if (event) {
  event.preventDefault();
  event.stopPropagation();
 }
 closeHeaderSearch();
 if (isMobileContactDevice()) {
  if (!openContactModal(atendenteHumanoBtn)) {
   window.location.href = supportWhatsappUrl;
  }
 } else {
  window.open(supportWhatsappUrl, "_blank", "noopener,noreferrer");
 }
}

if (atendenteHumanoBtn) {
 atendenteHumanoBtn.addEventListener("click", handleSupportContactClick);
}

if (floatingWhatsapp) {
 floatingWhatsapp.addEventListener("click", function (event) {
  if (!isMobileContactDevice()) {
   return;
  }

  event.preventDefault();
  event.stopPropagation();
  openContactModal(floatingWhatsapp);
 });
}

if (contactModal) {
 var contactWhatsappAction = contactModal.querySelector("[data-contact-whatsapp]");
 if (contactWhatsappAction && floatingWhatsapp) {
  contactWhatsappAction.href = floatingWhatsapp.href;
 }

 var closeElements = contactModal.querySelectorAll("[data-modal-close]");
 closeElements.forEach(function (el) {
  el.addEventListener("click", function () {
   closeContactModal();
  });
 });

 contactModal.querySelectorAll(".modal-action-btn").forEach(function (action) {
  action.addEventListener("click", closeContactModal);
 });

 document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && contactModal.classList.contains("is-active")) {
   closeContactModal();
   return;
  }
  trapContactModalFocus(event);
 });
}
