// Consentimento de cookies. O build.mjs minifica este arquivo e o coloca dentro do <head> de cada página,
// logo depois do <meta charset>, antes de qualquer outro script.
// Ordem garantida: 1) Consent Mode do Google começa negado; 2) a escolha guardada é lida;
// 3) só então, e só se a escolha permitir, o Google Tag Manager é carregado.
(() => {
  "use strict";
  const GTM_ID = "GTM-TNVC6P55";
  // false enquanto o contêiner do GTM disparar a tag da Meta e a coleta automática de dados fornecidos
  // pelo usuário sem respeitar o Consent Mode: nesse caso o GTM só carrega quando Marketing é aceito.
  // Depois de corrigir o contêiner, mude para true: o GTM passa a carregar com qualquer categoria aceita
  // e o Consent Mode leva exatamente a escolha da pessoa.
  const GTM_RESPECTS_CONSENT = false;
  // Aumente quando mudarem as finalidades ou os fornecedores: todos serão perguntados de novo.
  const VERSION = 1;
  const MAX_AGE = 365 * 24 * 60 * 60 * 1000;
  const KEY = "hb_consent";
  const LEGACY_KEYS = ["hb-metrics-choice-v1", "hb-google-tag-choice-v1"];
  const COOKIES = {
    analytics: [/^_ga$/, /^_ga_/, /^_gid$/, /^_gat/],
    marketing: [/^_gcl_/, /^_gac_/, /^_fbp$/, /^_fbc$/]
  };

  const script = document.currentScript;
  const tagsAllowed = script?.dataset.gtm !== "off" && !location.pathname.split("/").includes("formulario");
  const storage = (() => { try { return window.localStorage; } catch { return null; } })();
  const dataLayer = window.dataLayer = window.dataLayer || [];
  const gtag = window.gtag = window.gtag || function gtag() { dataLayer.push(arguments); };

  const signals = choice => ({
    analytics_storage: choice?.analytics ? "granted" : "denied",
    ad_storage: choice?.marketing ? "granted" : "denied",
    ad_user_data: choice?.marketing ? "granted" : "denied",
    ad_personalization: choice?.marketing ? "granted" : "denied"
  });

  function read() {
    try {
      for (const key of LEGACY_KEYS) storage?.removeItem(key);
      const saved = JSON.parse(storage?.getItem(KEY) ?? "null");
      const age = Date.now() - Number(saved?.date);
      if (saved?.version === VERSION && age >= 0 && age < MAX_AGE) {
        return { version: VERSION, date: saved.date, analytics: saved.analytics === true, marketing: saved.marketing === true };
      }
      storage?.removeItem(KEY);
    } catch {}
    return null;
  }

  function clearCookies(choice) {
    const patterns = [...(choice?.analytics ? [] : COOKIES.analytics), ...(choice?.marketing ? [] : COOKIES.marketing)];
    const names = document.cookie.split(";").map(part => part.split("=")[0].trim())
      .filter(name => patterns.some(pattern => pattern.test(name)));
    const parts = location.hostname.split(".");
    const domains = [""];
    for (let index = 0; index < parts.length - 1; index++) domains.push(`; domain=.${parts.slice(index).join(".")}`);
    for (const name of names) {
      for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
    }
  }

  const wantsGtm = choice => Boolean(choice) && tagsAllowed &&
    (GTM_RESPECTS_CONSENT ? choice.analytics || choice.marketing : choice.marketing);
  let gtmLoaded = false;
  function loadGtm() {
    if (gtmLoaded) return;
    gtmLoaded = true;
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    (document.head || document.documentElement).appendChild(tag);
  }

  let current = read();
  gtag("consent", "default", {
    ...signals(null),
    personalization_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted"
  });
  gtag("set", "ads_data_redaction", true);
  // Cookies antigos (de antes deste aviso) ou de categorias recusadas são apagados a cada visita.
  clearCookies(current);
  if (wantsGtm(current)) {
    gtag("consent", "update", signals(current));
    gtag("set", "ads_data_redaction", !current.marketing);
    loadGtm();
  }

  function save(analytics, marketing) {
    const previous = current;
    current = { version: VERSION, date: Date.now(), analytics: Boolean(analytics), marketing: Boolean(marketing) };
    try { storage?.setItem(KEY, JSON.stringify(current)); } catch {}
    gtag("consent", "update", signals(current));
    gtag("set", "ads_data_redaction", !current.marketing);
    clearCookies(current);
    const withdrawn = Boolean(previous) &&
      ((previous.analytics && !current.analytics) || (previous.marketing && !current.marketing));
    if (gtmLoaded && (withdrawn || !wantsGtm(current))) {
      // As tags já carregadas continuam na memória: recarregar garante que nada mais seja enviado.
      location.reload();
      return true;
    }
    if (wantsGtm(current)) loadGtm();
    return false;
  }

  window.hbConsent = {
    get: () => current && { ...current },
    save,
    tagsAllowed,
    isGtmLoaded: () => gtmLoaded,
    pendingOpen: null
  };
  // O aviso (assets/hb-metrics.js) troca esta função pela versão completa assim que carrega.
  window.hbOpenCookiePreferences = opener => {
    window.hbConsent.pendingOpen = opener || document.activeElement || true;
  };
})();
