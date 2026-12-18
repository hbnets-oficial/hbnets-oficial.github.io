// Links que reabrem o aviso de cookies.

// Botão "Preferências de cookies" do rodapé: reabre a janela de escolha do aviso de cookies.
document.addEventListener("click", function (event) {
 var trigger = event.target && event.target.closest ? event.target.closest("[data-cookie-preferences]") : null;
 if (!trigger || typeof window.hbOpenCookiePreferences !== "function") {
  return;
 }
 event.preventDefault();
 window.hbOpenCookiePreferences();
});
