// Aviso de cookies (primeira camada) e preferências (segunda camada).
// A decisão sobre carregar o Google Tag Manager fica em src/js/consent.js, que roda antes, no <head>.
(() => {
  "use strict";
  const consent = window.hbConsent;
  if (!consent || document.querySelector(".hb-consent")) return;
  const form = location.pathname.split("/").includes("formulario");
  const gpc = navigator.globalPrivacyControl === true;
  const policy = '<a href="/politica-de-privacidade/#cookies">Política de Privacidade</a>';
  const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const banner = document.createElement("section");
  banner.className = "hb-consent";
  banner.setAttribute("aria-labelledby", "hb-consent-title");
  banner.hidden = true;
  banner.innerHTML = `<h2 id="hb-consent-title">Cookies e privacidade</h2>
<p>Usamos cookies essenciais para o site funcionar. Com a sua permissão, também usamos Google Analytics, Google Ads e Meta (Facebook e Instagram) para medir visitas e mostrar anúncios da HBnets. Essas empresas podem tratar os dados fora do Brasil. Você pode mudar sua escolha quando quiser. Saiba mais na ${policy}.</p>
<div class="hb-consent__actions">
<button type="button" class="hb-consent__button" data-consent="reject">Recusar</button>
<button type="button" class="hb-consent__button" data-consent="accept">Aceitar todos</button>
<button type="button" class="hb-consent__button hb-consent__button--quiet" data-consent="customize" aria-haspopup="dialog">Personalizar</button>
</div>`;

  const dialog = document.createElement("dialog");
  dialog.className = "hb-consent-dialog";
  dialog.setAttribute("aria-labelledby", "hb-consent-prefs-title");
  dialog.innerHTML = `<div class="hb-consent-dialog__body">
<div class="hb-consent-dialog__head">
<h2 id="hb-consent-prefs-title" tabindex="-1">Preferências de cookies</h2>
<button type="button" class="hb-consent-dialog__close" data-consent="close" aria-label="Fechar preferências de cookies">${closeIcon}</button>
</div>
<p>Escolha o que você permite. Sem a sua autorização, ficam ligados apenas os cookies essenciais, que o site precisa para funcionar.</p>
<div class="hb-consent-option">
<div class="hb-consent-option__head"><h3>Essenciais</h3><span class="hb-consent-option__always">Sempre ativos</span></div>
<p>Guardam a sua escolha sobre cookies e fazem o site funcionar com segurança. Não servem para anúncios.</p>
</div>
<div class="hb-consent-option">
<div class="hb-consent-option__head"><label for="hb-consent-analytics">Estatísticas</label><input id="hb-consent-analytics" type="checkbox" role="switch" aria-describedby="hb-consent-analytics-text" data-category="analytics"></div>
<p id="hb-consent-analytics-text">Google Analytics. Conta as visitas e mostra quais páginas são mais usadas, para melhorarmos o site.</p>
</div>
<div class="hb-consent-option">
<div class="hb-consent-option__head"><label for="hb-consent-marketing">Marketing</label><input id="hb-consent-marketing" type="checkbox" role="switch" aria-describedby="hb-consent-marketing-text" data-category="marketing"></div>
<p id="hb-consent-marketing-text">Google Ads e Meta (Facebook e Instagram). Medem quem chamou a HBnets no WhatsApp depois de ver um anúncio e permitem mostrar anúncios da HBnets para você em outros sites e redes sociais.</p>
</div>
<p class="hb-consent-dialog__note">Google e Meta podem tratar os dados fora do Brasil. Veja os detalhes na ${policy}.</p>
<div class="hb-consent__actions">
<button type="button" class="hb-consent__button" data-consent="reject">Recusar todos</button>
<button type="button" class="hb-consent__button" data-consent="accept">Aceitar todos</button>
<button type="button" class="hb-consent__button hb-consent__button--quiet" data-consent="save">Salvar minhas escolhas</button>
</div>
</div>`;

  const status = document.createElement("p");
  status.className = "hb-consent-status";
  status.setAttribute("role", "status");

  const toggles = Array.from(dialog.querySelectorAll("[data-category]"));
  const undecided = () => !consent.get() && !form && !gpc;
  let opener = null;

  function restoreFocus() {
    const target = opener;
    opener = null;
    if (target instanceof HTMLElement && target.isConnected && target.getClientRects().length) {
      target.focus({ preventScroll: true });
    }
  }

  function choose(analytics, marketing) {
    banner.hidden = true;
    if (dialog.open) dialog.close();
    if (consent.save(analytics, marketing)) return;
    status.textContent = "";
    setTimeout(() => { status.textContent = "Sua escolha sobre cookies foi salva."; }, 60);
  }

  function openPreferences(from) {
    if (dialog.open) return;
    if (from instanceof HTMLElement && from !== document.body) opener = from;
    const saved = consent.get();
    for (const toggle of toggles) toggle.checked = Boolean(saved?.[toggle.dataset.category]);
    dialog.showModal();
    dialog.querySelector("h2").focus({ preventScroll: true });
  }

  dialog.addEventListener("close", () => {
    if (undecided()) banner.hidden = false;
    restoreFocus();
  });
  dialog.addEventListener("click", event => {
    // Só o fundo escuro tem o próprio <dialog> como alvo: fecha sem salvar.
    if (event.target === dialog) dialog.close();
  });

  function handle(event) {
    const button = event.target.closest("[data-consent]");
    const action = button?.dataset.consent;
    if (action === "accept") choose(true, true);
    else if (action === "reject") choose(false, false);
    else if (action === "save") choose(toggles[0].checked, toggles[1].checked);
    else if (action === "close") dialog.close();
    else if (action === "customize") {
      banner.hidden = true;
      openPreferences(button);
    }
  }
  banner.addEventListener("click", handle);
  dialog.addEventListener("click", handle);

  function mount() {
    // Logo depois do "Pular para o conteúdo principal": no teclado, o atalho continua sendo o primeiro.
    const skipLink = document.querySelector("body > .skip-link");
    if (skipLink) skipLink.after(banner);
    else document.body.prepend(banner);
    document.body.append(dialog, status);
    // Botões da Política de Privacidade. O rodapé usa [data-cookie-preferences] e o script.js dele já
    // chama window.hbOpenCookiePreferences, por isso este arquivo não escuta esse atributo.
    for (const button of document.querySelectorAll("[data-consent-open]")) {
      button.hidden = false;
      button.addEventListener("click", () => openPreferences(button));
    }
    window.hbOpenCookiePreferences = from => {
      openPreferences(from instanceof HTMLElement ? from : document.activeElement);
    };
    const pending = consent.pendingOpen;
    consent.pendingOpen = null;
    if (pending) openPreferences(pending);
    else if (undecided()) banner.hidden = false;
  }

  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount, { once: true });
})();
