// Botão de voltar da página 404.

function setupErrorPage() {
 var backLink = document.querySelector("[data-error-back]");
 if (!(backLink instanceof HTMLAnchorElement) || window.history.length <= 1) {
  return;
 }

 backLink.addEventListener("click", function (event) {
  event.preventDefault();
  window.history.back();
 });
}

setupErrorPage();
