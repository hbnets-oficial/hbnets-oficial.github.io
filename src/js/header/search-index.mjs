// Busca do cabeçalho: lista de assuntos, resultados e painel.
import { escapeHTML, getCombosHref, getSitePath, normalizeSearchText, root } from "../shared/page.mjs";
import { searchButton, searchInput, searchPanel } from "./elements.mjs";

var lastHeaderSearchRenderKey = null;

function getDirectHelpHref(title, targetId) {
 var href = "central-de-ajuda/index.html?busca=" + encodeURIComponent(title) + "&direto=1";
 if (targetId) {
  href += "&resposta=" + encodeURIComponent(targetId);
 }
 return href;
}

var helpSearchItems = [
 {
  title: "2ª via de boleto",
  category: "Faturas",
  description: "Emita boleto, consulte vencimento e acompanhe pagamentos.",
  keywords: "boleto fatura segunda via pagamento vencimento pix",
  href: getDirectHelpHref("2ª via de boleto", "faq-segunda-via"),
  icon: "billing"
 },
 {
  title: "Internet sem conexão",
  category: "Internet",
  description: "Veja os primeiros testes quando a internet cair.",
  keywords: "sem internet conexao caiu modem roteador los suporte",
  href: getDirectHelpHref("Internet sem conexão", "faq-sem-internet"),
  icon: "offline"
 },
 {
  title: "Endereço da HBnets",
  category: "Atendimento",
  description: "Visite nossa loja no Sacomã, na Rua do Pacificador, 267.",
  keywords: "endereco endereço loja sede atendimento presencial sacoma sacomã rua do pacificador cep mapa maps como chegar localizacao localização",
  href: getDirectHelpHref("Endereço da HBnets", "endereco-hbnets"),
  icon: "location"
 },
 {
  title: "Trocar velocidade do plano",
  category: "Planos",
  description: "Peça upgrade ou revise seu plano atual com a equipe.",
  keywords: "trocar plano upgrade velocidade cobertura",
  href: getDirectHelpHref("Trocar velocidade do plano", "faq-trocar-plano"),
  icon: "speed"
 },
 {
  title: "Aplicativo HBnets",
  category: "Aplicativo",
  description: "Consulte contrato, faturas e dados do plano pelo celular.",
  keywords: "app aplicativo central assinante login fatura plano",
  href: getDirectHelpHref("Aplicativo HBnets", "faq-aplicativo-hbnets"),
  icon: "app"
 },
 {
  title: "Planos residenciais",
  category: "Planos",
  description: "Veja opções de internet fibra para sua casa.",
  keywords: "planos residencial fibra internet contratar",
  href: "/#combos",
  icon: "plans"
 }
];
var defaultHeaderSearchItems = helpSearchItems.slice();

var helpSearchTopicMeta = {
 faturas: { category: "Faturas e pagamentos", icon: "billing" },
 internet: { category: "Internet e Wi-Fi", icon: "wifi" },
 planos: { category: "Planos e cobertura", icon: "plans" },
 streaming: { category: "TV e streaming", icon: "app" },
 aplicativo: { category: "Aplicativo HBnets", icon: "app" },
 suporte: { category: "Suporte e atendimento", icon: "support" },
 instalacao: { category: "Instalação e visitas", icon: "default" },
 tecnologia: { category: "Entenda sua internet", icon: "speed" },
 seguranca: { category: "Segurança e proteção", icon: "lock" },
 dispositivos: { category: "Casa conectada e aparelhos", icon: "wifi" },
 homeoffice: { category: "Trabalho e estudo", icon: "default" },
 empresas: { category: "Empresas e link dedicado", icon: "plans" },
 hbnets: { category: "Sobre a HBnets", icon: "default" }
};

function getHeaderSearchIconMarkup(kind) {
 var icons = {
  billing: '<svg class="credit-card-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M4 4h16a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm0 1h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"></path><path d="M1 9h22v3H1z"></path><path d="M4 15h7v2H4z"></path></svg>',
  offline: '<svg class="wifi-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z"></path></svg>',
  wifi: '<svg class="wifi-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z"></path></svg>',
  speed: '<svg class="speedtest-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.1 18.9a9.75 9.75 0 1 1 13.8 0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="butt"></path><path d="m10.1 13.5 6.5-6.5 1.8 1.8-6.5 6.5z" fill="currentColor"></path></svg>',
  location: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 10c0 5.4-8 11-8 11S4 15.4 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle></svg>',
  building: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V4.5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1V20"></path><path d="M15 8h4v12"></path><path d="M2.5 20h19"></path><path d="M7 7.5h1.5M11 7.5h1.5M7 11.5h1.5M11 11.5h1.5M7 15.5h1.5M11 15.5h1.5M17 11h1M17 14.5h1"></path></svg>',
  app: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="3.25" width="10" height="17.5" rx="2.2"></rect><path d="M10.25 18h3.5"></path></svg>',
  support: '<span class="support-icon" aria-hidden="true"></span>',
  plans: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 17.5h14"></path><path d="M7.5 17.5V14"></path><path d="M12 17.5V10.5"></path><path d="M16.5 17.5V7.5"></path></svg>',
  lock: '<svg class="lock-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 10V7a4 4 0 0 1 8 0v3"></path><rect x="5" y="10" width="14" height="10" rx="1.8"></rect><circle cx="12" cy="14" r="1.1" fill="currentColor" stroke="none"></circle><path d="M12 15.1v2"></path></svg>',
  default: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4.5h10A2.5 2.5 0 0 1 19.5 7v10A2.5 2.5 0 0 1 17 19.5H7A2.5 2.5 0 0 1 4.5 17V7A2.5 2.5 0 0 1 7 4.5Z"></path></svg>'
 };

 return icons[kind] || icons.default;
}

function getHeaderSearchArrowMarkup() {
 return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7"></path><path d="M9 7h8v8"></path></svg>';
}

function buildHeaderHelpSearchItems(sourceDocument) {
 if (!sourceDocument || !sourceDocument.querySelectorAll) {
  return [];
 }

 return Array.prototype.slice.call(sourceDocument.querySelectorAll("[data-help-question-list] .help-question")).map(function (question) {
  var summary = question.querySelector("summary");
  var answer = question.querySelector(".help-answer");
  var title = summary ? summary.textContent.trim() : "";
  var topic = question.getAttribute("data-help-topic") || "hbnets";
  var meta = helpSearchTopicMeta[topic] || helpSearchTopicMeta.hbnets;
  var icon = question.getAttribute("data-help-search-icon") || meta.icon;
  var answerText = answer ? answer.textContent.replace(/\s+/g, " ").trim() : "";
  var questionId = question.id || "";
  var href = getDirectHelpHref(title, questionId);

  return {
   title: title,
   category: meta.category,
   description: answerText,
   keywords: question.getAttribute("data-help-keywords") || "",
   href: href,
   icon: icon
  };
 }).filter(function (item) {
  return Boolean(item.title);
 });
}

function mergeHeaderHelpSearchItems(questionItems) {
 var seenTitles = Object.create(null);
 helpSearchItems = questionItems.concat(helpSearchItems).filter(function (item) {
  var key = normalizeSearchText(item.title);
  if (!key || seenTitles[key]) {
   return false;
  }
  seenTitles[key] = true;
  return true;
 });

 lastHeaderSearchRenderKey = null;
 if (root.classList.contains("header-search-open")) {
  updateHeaderSearchResults();
 }
}

function loadHeaderHelpSearchItems() {
 var localQuestionItems = buildHeaderHelpSearchItems(document);
 if (localQuestionItems.length) {
  mergeHeaderHelpSearchItems(localQuestionItems);
  return;
 }

 if (!window.fetch || !window.DOMParser) {
  return;
 }

 window.fetch(getSitePath("central-de-ajuda/index.html"), { credentials: "same-origin" })
  .then(function (response) {
   if (!response.ok) {
    throw new Error("Não foi possível carregar a Central de Ajuda.");
   }
   return response.text();
  })
  .then(function (html) {
   var parsedDocument = new window.DOMParser().parseFromString(html, "text/html");
   mergeHeaderHelpSearchItems(buildHeaderHelpSearchItems(parsedDocument));
  })
  .catch(function () {
   // Mantém os atalhos essenciais caso a página esteja indisponível.
  });
}

function getHeaderSearchResults(query) {
 var normalizedQuery = normalizeSearchText(query);
 if (!normalizedQuery) {
  return defaultHeaderSearchItems.slice(0, 5);
 }

 var queryTerms = normalizedQuery.split(/\s+/).filter(Boolean);

 return helpSearchItems.map(function (item) {
  var normalizedTitle = normalizeSearchText(item.title);
  var normalizedKeywords = normalizeSearchText(item.keywords);
  var haystack = normalizeSearchText([item.title, item.category, item.description, item.keywords].join(" "));
  var matches = haystack.indexOf(normalizedQuery) !== -1 || queryTerms.every(function (term) {
   return haystack.indexOf(term) !== -1;
  });
  var score = 0;

  if (normalizedTitle === normalizedQuery) score += 120;
  if (normalizedTitle.indexOf(normalizedQuery) !== -1) score += 80;
  if (queryTerms.every(function (term) { return normalizedTitle.indexOf(term) !== -1; })) score += 45;
  if (normalizedKeywords.indexOf(normalizedQuery) !== -1) score += 30;
  queryTerms.forEach(function (term) {
   if (normalizedTitle.indexOf(term) !== -1) score += 8;
   if (normalizedKeywords.indexOf(term) !== -1) score += 4;
  });

  return { item: item, matches: matches, score: score };
 }).filter(function (entry) {
  return entry.matches;
 }).sort(function (a, b) {
  return b.score - a.score || a.item.title.localeCompare(b.item.title, "pt-BR");
 }).map(function (entry) {
  return entry.item;
 });
}

function renderHeaderSearchPanel() {
 if (!searchPanel) {
  return;
 }

 var actions = searchPanel.querySelector(".header-search-actions");
 var content = searchPanel.querySelector(".header-search-content");

  if (actions) {
   actions.innerHTML = [
    '<a class="search-action-btn search-action-btn--subscribe" href="' + getCombosHref() + '">',
     '<svg class="wifi-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z"></path></svg>',
     '<span><strong>Ver planos de internet</strong></span>',
    '</a>',
    '<button class="search-action-btn search-action-btn--whatsapp" id="btn-atendente-humano" type="button">',
     '<svg class="whatsapp-mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M16.02 3.2c-7.07 0-12.82 5.72-12.82 12.76 0 2.25.59 4.45 1.72 6.39L3.1 29l6.83-1.79a12.82 12.82 0 0 0 6.08 1.53h.01c7.07 0 12.82-5.72 12.82-12.77S23.09 3.2 16.02 3.2Zm0 23.39h-.01c-1.91 0-3.78-.51-5.42-1.48l-.39-.23-4.05 1.06 1.08-3.94-.25-.4a10.55 10.55 0 0 1-1.63-5.64c0-5.84 4.78-10.59 10.67-10.59 2.85 0 5.53 1.1 7.54 3.1a10.5 10.5 0 0 1 3.12 7.5c0 5.84-4.79 10.62-10.66 10.62Zm5.85-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.58-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.14-.29-.22-.61-.38Z"></path></svg>',
     '<span><strong>WhatsApp HBnets</strong></span>',
    '</button>'
   ].join("");
  }

 if (content) {
  content.innerHTML = [
   '<div class="header-search-results">',
  '<div class="header-search-results__head">',
   '<h2 data-header-search-title>Mais acessados</h2>',
  '</div>',
  '<div class="header-search-results__viewport">',
   '<div class="header-search-results__list" data-header-search-results></div>',
   '<span class="header-search-scrollbar" data-header-search-scrollbar aria-hidden="true" hidden><span></span></span>',
  '</div>',
 '</div>',
    '<div class="header-search-aside">',
     '<h2>Atalhos</h2>',
     '<a href="' + getSitePath("central-de-ajuda/index.html") + '"><span class="header-search-aside__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M9.5 9a2.6 2.6 0 0 1 5 1.1c0 1.8-2.5 2-2.5 3.6"></path><path d="M12 17h.01"></path></svg></span><span class="header-search-aside__text"><strong>Central de ajuda</strong></span><span class="header-search-aside__arrow" aria-hidden="true">' + getHeaderSearchArrowMarkup() + '</span></a>',
     '<a href="' + getSitePath("redes-sociais/index.html") + '"><span class="header-search-aside__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><path d="M17.5 6.5h.01"></path></svg></span><span class="header-search-aside__text"><strong>Redes sociais</strong></span><span class="header-search-aside__arrow" aria-hidden="true">' + getHeaderSearchArrowMarkup() + '</span></a>',
    '</div>'
   ].join("");

  var resultsList = content.querySelector("[data-header-search-results]");
  if (resultsList) {
   resultsList.addEventListener("scroll", updateHeaderSearchScrollbar, { passive: true });
  }
  }

 updateHeaderSearchResults();
}

export function updateHeaderSearchScrollbar() {
 if (!searchPanel) {
  return;
 }

 var list = searchPanel.querySelector("[data-header-search-results]");
 var scrollbar = searchPanel.querySelector("[data-header-search-scrollbar]");
 if (!list || !scrollbar) {
  return;
 }

 var maximumScroll = Math.max(0, list.scrollHeight - list.clientHeight);
 var isScrollable = maximumScroll > 1;
 list.classList.toggle("has-custom-scrollbar", isScrollable);
 scrollbar.hidden = !isScrollable;

 if (!isScrollable) {
  scrollbar.style.removeProperty("--header-search-thumb-height");
  scrollbar.style.removeProperty("--header-search-thumb-y");
  return;
 }

 var trackHeight = scrollbar.clientHeight;
 var thumbHeight = Math.max(28, Math.round(trackHeight * (list.clientHeight / list.scrollHeight)));
 thumbHeight = Math.min(trackHeight, thumbHeight);
 var thumbTravel = Math.max(0, trackHeight - thumbHeight);
 var thumbY = maximumScroll ? Math.round((list.scrollTop / maximumScroll) * thumbTravel) : 0;
 scrollbar.style.setProperty("--header-search-thumb-height", thumbHeight + "px");
 scrollbar.style.setProperty("--header-search-thumb-y", thumbY + "px");
}

export function updateHeaderSearchResults() {
 if (!searchPanel) {
  return;
 }

 var query = searchInput ? searchInput.value : "";
 var normalizedQuery = normalizeSearchText(query);
 var renderKey = normalizedQuery || "__default__";
 var results = getHeaderSearchResults(query);
 var list = searchPanel.querySelector("[data-header-search-results]");
 var title = searchPanel.querySelector("[data-header-search-title]");

 if (list && lastHeaderSearchRenderKey === renderKey && list.children.length) {
  window.requestAnimationFrame(updateHeaderSearchScrollbar);
  return;
 }

 if (title) {
  title.textContent = normalizedQuery ? "Resultados relacionados" : "Mais acessados";
 }
 if (!list) {
  return;
 }

 if (!results.length) {
   list.innerHTML = '<div class="header-search-empty"><strong>Nenhum resultado encontrado</strong></div>';
  list.scrollTop = 0;
  lastHeaderSearchRenderKey = renderKey;
  window.requestAnimationFrame(updateHeaderSearchScrollbar);
  return;
 }

 var resultLimit = window.matchMedia("(max-width: 639px)").matches ? 8 : 10;
 var visibleResults = normalizedQuery ? results.slice(0, resultLimit) : results;
 var hasMoreResults = Boolean(normalizedQuery && results.length > visibleResults.length);

 list.innerHTML = visibleResults.map(function (item) {
  return [
    '<a class="header-search-result" href="' + getSitePath(item.href) + '">',
     '<span class="header-search-result__icon" aria-hidden="true">' + getHeaderSearchIconMarkup(item.icon) + '</span>',
     '<strong title="' + escapeHTML(item.title) + '">' + escapeHTML(item.title) + '</strong>',
     '<span class="header-search-result__arrow" aria-hidden="true">' + getHeaderSearchArrowMarkup() + '</span>',
    '</a>'
  ].join("");
 }).join("") + (hasMoreResults ? [
  '<a class="header-search-more" href="' + getSitePath("central-de-ajuda/index.html?busca=" + encodeURIComponent(query.trim())) + '">',
   '<span>Ver mais</span>',
   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"></path><path d="M9 7h8v8"></path></svg>',
  '</a>'
 ].join("") : "");
 list.scrollTop = 0;
 lastHeaderSearchRenderKey = renderKey;
 window.requestAnimationFrame(updateHeaderSearchScrollbar);
}

renderHeaderSearchPanel();

// As perguntas da Central de Ajuda só são baixadas quando a pessoa chega perto da busca,
// para não pesar a abertura de todas as páginas. Na própria Central elas já estão na página.
var headerHelpIndexRequested = false;
function requestHeaderHelpSearchItems() {
 if (headerHelpIndexRequested) {
  return;
 }
 headerHelpIndexRequested = true;
 loadHeaderHelpSearchItems();
}

if (document.querySelector("[data-help-question-list]")) {
 requestHeaderHelpSearchItems();
} else {
 [searchButton, searchInput].forEach(function (element) {
  if (!element) {
   return;
  }
  ["pointerenter", "pointerdown", "focus"].forEach(function (type) {
   element.addEventListener(type, requestHeaderHelpSearchItems, { once: true, passive: true });
  });
 });
}
