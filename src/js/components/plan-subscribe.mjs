// Botão Assinar: leva ao formulário ou ao WhatsApp com o plano escolhido.
import { getTimeGreeting } from "../shared/page.mjs";
import { bindPointerFollowGlow } from "./pointer-glow.mjs";

function initPlanSelectionFeedback() {
 var subscribeButtons = Array.prototype.slice.call(document.querySelectorAll("[data-js-plan-subscribe]"));
 if (!subscribeButtons.length) {
  return;
 }

 var whatsappDialog = null;
 var whatsappContinue = null;
 if (document.querySelector('body.home-page, #combos') && !document.body.classList.contains('form-page-body')) {
  whatsappDialog = document.createElement('dialog');
  whatsappDialog.className = 'plan-whatsapp-dialog';
  whatsappDialog.setAttribute('aria-labelledby', 'plan-whatsapp-title');
  whatsappDialog.setAttribute('aria-describedby', 'plan-whatsapp-description');
  whatsappDialog.innerHTML = '<button class="plan-whatsapp-dialog__close" type="button" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><h2 id="plan-whatsapp-title">Vamos continuar no WhatsApp</h2><p id="plan-whatsapp-description">A contratação é feita pelo WhatsApp. Continue para falar com nossa equipe sobre o plano escolhido.</p><a class="plan-whatsapp-dialog__continue" target="_blank" rel="noopener noreferrer">Continuar no WhatsApp<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M7 5h12v12"/></svg></a>';
  document.body.appendChild(whatsappDialog);
  whatsappContinue = whatsappDialog.querySelector('a');
  whatsappDialog.querySelector('button').addEventListener('click', function () { whatsappDialog.close(); });
  whatsappDialog.addEventListener('click', function (event) {
   if (event.target !== whatsappDialog) return;
   var bounds = whatsappDialog.getBoundingClientRect();
   if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) whatsappDialog.close();
  });
  whatsappContinue.addEventListener('click', function () { whatsappDialog.close(); });
 }

 function openPlanWhatsapp(button) {
  var href = button.href;
  var newWindow = window.open(href, "_blank");

  if (newWindow) {
   try {
    newWindow.opener = null;
   } catch (error) {
    // The browser may expose the new window as a read-only reference.
   }
   return;
  }

  window.location.assign(href);
 }

 function updatePlanWhatsappMessage(button) {
  var plan = button.closest("[data-js-plan]");
  var speed = plan ? plan.getAttribute("data-js-plan-speed") : "";

  if (!speed) {
   return;
  }

  var whatsappUrl = new URL(button.href, window.location.href);
  var comboName = plan.closest("#combos") && plan.hasAttribute("data-js-plan-combo")
   ? plan.querySelector(".hb-plan__combo-name")
   : null;
  var message;

  if (comboName) {
   var comboPrice = plan.querySelector(".hb-plan__price");
   var priceLabel = comboPrice ? comboPrice.getAttribute("aria-label") : "";

   if (!priceLabel && comboPrice) {
    var currency = comboPrice.querySelector(".hb-plan__currency");
    var amount = comboPrice.querySelector("strong");
    priceLabel = [currency ? currency.textContent.trim() : "R$", amount ? amount.textContent.trim() : ""]
     .filter(Boolean)
     .join(" ") + " por mês";
   }

   message = getTimeGreeting() + "! Vim do site e tenho interesse no " + comboName.textContent.trim() + " de " + speed + " Mega, no valor de " + priceLabel + ". Poderiam me dizer mais sobre como funciona?";
  } else {
   message = getTimeGreeting() + "! Vim do site e tenho interesse do plano de " + speed + " Mega. Poderiam me dizer mais sobre como funciona?";
  }

  whatsappUrl.searchParams.set("text", message);
  button.href = whatsappUrl.toString();
 }

 subscribeButtons.forEach(function (button) {
  var icon = button.querySelector(".hb-plan__subscribe-icon");
  var originalLabel = button.textContent.trim();
  var label = document.createElement("span");

  if (!icon || !originalLabel) {
   return;
  }

  updatePlanWhatsappMessage(button);
  label.className = "hb-plan__subscribe-label";
  label.setAttribute("aria-hidden", "true");
  label.textContent = originalLabel;
  button.replaceChildren(icon, label);
  button.setAttribute("aria-label", originalLabel);

  bindPointerFollowGlow(button);

  button.addEventListener("click", function (event) {
   event.preventDefault();

  updatePlanWhatsappMessage(button);
  if (whatsappDialog) {
   whatsappContinue.href = button.href;
   whatsappDialog.showModal();
  } else {
   openPlanWhatsapp(button);
  }
  });
 });
}

initPlanSelectionFeedback();
