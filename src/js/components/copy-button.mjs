// Botões de copiar (telefone, e-mail, endereço) e o aviso de copiado.

function fallbackCopyText(value) {
 var textarea = document.createElement("textarea");
 textarea.value = value;
 textarea.setAttribute("readonly", "");
 textarea.style.position = "fixed";
 textarea.style.top = "-9999px";
 textarea.style.left = "-9999px";
 document.body.appendChild(textarea);
 textarea.select();

 var didCopy = false;
 try {
  didCopy = document.execCommand("copy");
 } catch (error) {
  didCopy = false;
 }

 document.body.removeChild(textarea);
 return didCopy;
}

function copyText(value) {
 if (navigator.clipboard && window.isSecureContext) {
  return navigator.clipboard.writeText(value).then(function () {
   return true;
  }).catch(function () {
   return fallbackCopyText(value);
  });
 }

return Promise.resolve(fallbackCopyText(value));
}

var copyFeedbackAnnouncer = document.createElement("span");
copyFeedbackAnnouncer.className = "sr-only";
copyFeedbackAnnouncer.setAttribute("aria-live", "polite");
copyFeedbackAnnouncer.setAttribute("aria-atomic", "true");
document.body.appendChild(copyFeedbackAnnouncer);

function showCopyFeedback(button) {
 var feedbackRow = button.closest(".footer-contact__row");
 var feedbackTarget = button.closest(".copy-value") || (feedbackRow && feedbackRow.querySelector(".copy-value")) || button;

 if (!button.dataset.copyAriaLabel) {
  button.dataset.copyAriaLabel = button.getAttribute("aria-label") || "Copiar";
 }

feedbackTarget.classList.add("is-copy-confirmed");
button.copyFeedbackTarget = feedbackTarget;
 if (!button.copyIconMarkup) {
  button.copyIconMarkup = button.innerHTML;
 }
 button.innerHTML = '<svg class="copy-button__icon copy-button__icon--check" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7.8"></path></svg>';
 button.classList.add("is-copied");
 button.setAttribute("aria-label", "Copiado!");
 copyFeedbackAnnouncer.textContent = "";
 window.setTimeout(function () {
  copyFeedbackAnnouncer.textContent = "Conteúdo copiado.";
 }, 20);

 if (button.copyFeedbackTimer) {
  window.clearTimeout(button.copyFeedbackTimer);
 }

 button.copyFeedbackTimer = window.setTimeout(function () {
  if (button.copyFeedbackTarget) {
   button.copyFeedbackTarget.classList.remove("is-copy-confirmed");
   button.copyFeedbackTarget = null;
  }
  button.classList.remove("is-copied");
  button.innerHTML = button.copyIconMarkup;
  button.setAttribute("aria-label", button.dataset.copyAriaLabel);
  button.copyFeedbackTimer = null;
 }, 1600);
}

var copyButtons = document.querySelectorAll(".copy-button");
copyButtons.forEach(function (button) {
 button.addEventListener("click", function (event) {
  event.preventDefault();
  event.stopPropagation();

  var value = button.getAttribute("data-copy") || "";
  if (value) {
   copyText(value).then(function () {
    showCopyFeedback(button);
   });
  }
 });
});
