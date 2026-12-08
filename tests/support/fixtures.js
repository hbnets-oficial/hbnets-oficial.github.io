const base = require("@playwright/test");

// Escolha de cookies que o site grava em localStorage (src/js/consent.js).
const CONSENT_KEY = "hb_consent";
const CONSENT_VERSION = 1;

// Grava, antes de qualquer script da página, a escolha de quem recusou os cookies: o aviso não
// aparece e nenhum rastreador é carregado. Nunca grave um aceite aqui: com Marketing aceito o
// site carrega o Google Tag Manager de verdade.
async function seedRejectedConsent(target) {
  await target.addInitScript(({ key, version }) => {
    try {
      if (window.localStorage.getItem(key) === null) {
        window.localStorage.setItem(key, JSON.stringify({ version, date: Date.now(), analytics: false, marketing: false }));
      }
    } catch (error) {
      // Sem localStorage, a página continua mostrando o aviso.
    }
  }, { key: CONSENT_KEY, version: CONSENT_VERSION });
}

// Por padrão, cada teste abre as páginas como quem já recusou os cookies, para o aviso (fixo no
// canto inferior e logo depois do atalho "Pular para o conteúdo") não cobrir nem mudar a ordem do
// que é testado. Use test.use({ consentSeeded: false }) para abrir como na primeira visita.
const test = base.test.extend({
  consentSeeded: [true, { option: true }],
  page: async ({ page, consentSeeded }, use) => {
    if (consentSeeded) await seedRejectedConsent(page);
    await use(page);
  }
});

module.exports = {
  CONSENT_KEY,
  expect: base.expect,
  seedRejectedConsent,
  test
};
