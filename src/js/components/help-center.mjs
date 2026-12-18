// Central de Ajuda: busca, assuntos, perguntas e carrossel do celular.
import { escapeHTML, normalizeSearchText, reducedMotionMedia } from "../shared/page.mjs";

function initHelpCenter() {
 var helpInput = document.querySelector("[data-help-search]");
 var helpForm = document.querySelector("[data-help-search-form]");
 var helpClear = document.querySelector("[data-help-search-clear]");
 var quickSearchButtons = Array.prototype.slice.call(document.querySelectorAll("[data-help-quick-search]"));
 var helpLibraryShell = document.querySelector(".help-library-shell");
 var helpQuestionArea = document.querySelector(".help-question-area");
 var helpTopicNav = document.querySelector(".help-topic-nav");
 var helpTopicBack = document.querySelector("[data-help-topic-back]");
 var topicList = document.querySelector("[data-help-topic-list]");
 var topicButtons = topicList ? Array.prototype.slice.call(topicList.querySelectorAll("[data-help-topic]")) : [];
 var helpQuestionList = document.querySelector("[data-help-question-list]");
 var helpQuestionViewport = document.querySelector("[data-help-question-list-viewport]") || helpQuestionList;
 var questions = helpQuestionList ? Array.prototype.slice.call(helpQuestionList.querySelectorAll(".help-question")) : [];

 function prepareHelpAnswerContent(question) {
  var answer = question.querySelector(".help-answer");
  if (!answer || (answer.firstElementChild && answer.firstElementChild.classList.contains("help-answer__content"))) {
   return;
  }

  var content = document.createElement("div");
  content.className = "help-answer__content";
  var body = document.createElement("div");
  body.className = "help-answer__body";
  while (answer.firstChild) {
   body.appendChild(answer.firstChild);
  }
  content.appendChild(body);
  answer.appendChild(content);
 }

 questions.forEach(prepareHelpAnswerContent);

 var topicLabel = document.querySelector("[data-help-topic-label]");
 var resultCount = document.querySelector("[data-help-result-count]");
 var resultCountPrefix = resultCount ? resultCount.querySelector("[data-help-result-prefix]") : null;
 var resultCountNumber = resultCount ? resultCount.querySelector("[data-help-result-count-number]") : null;
 var resultCountSuffix = resultCount ? resultCount.querySelector("[data-help-result-suffix]") : null;
 var emptyState = document.querySelector("[data-help-empty]");
 var seeMoreBtn = document.getElementById("help-see-more-btn");
 var seeMoreLabel = seeMoreBtn ? seeMoreBtn.querySelector("[data-help-see-more-label]") : null;
 var seeLessBtn = document.getElementById("help-see-less-btn");
 var seeMoreControls = document.getElementById("help-see-more-controls");
 var supportResult = document.getElementById("help-support-result");

 if (helpQuestionList && supportResult) {
  helpQuestionList.insertBefore(supportResult, helpQuestionList.firstElementChild);
 }

 var visibleLimit = 10;
 var helpMatchingCount = 0;
 var activeTopic = "todos";
 var appliedHelpQuery = "";
 var helpSearchAnimationTimer = null;
 var helpMoreAnimationTimer = null;
 var helpTopicDrilldownTimer = null;
 var helpTopicReturnTimer = null;
 var helpSuppressClickAfterDrag = false;
 var helpMobileDrag = null;
 var helpMobileSlideProgress = 0;
 var helpQuestionScrollTop = 0;
 var helpMobileMedia = window.matchMedia("(max-width: 1023px)");
 var helpMobileSlideDuration = 380;
 var helpBoundaryPassDirection = "";
 var helpBoundaryPassUntil = 0;
 var helpBoundaryHideTimer = null;
 var helpBoundaryWheelTimer = null;
 var topicNames = {
  todos: "Todas as dúvidas",
  faturas: "Faturas e pagamentos",
  internet: "Internet e Wi-Fi",
  planos: "Planos e cobertura",
  streaming: "TV e streaming",
  aplicativo: "Aplicativo HBnets",
  suporte: "Suporte e atendimento",
  instalacao: "Instalação e visitas",
  tecnologia: "Entenda sua internet",
  seguranca: "Segurança e proteção",
  dispositivos: "Casa conectada e aparelhos",
  homeoffice: "Trabalho e estudo",
  empresas: "Empresas e link dedicado",
  hbnets: "Sobre a HBnets"
 };
 var quickSearchKeywordGroups = {
  pix: ["pix", "codigo pix", "copia e cola", "pagar fatura"],
  "segunda via boleto": ["segunda via", "2 via", "2a via", "codigo de barras", "fatura digital"],
  atendimento: ["falar atendimento", "atendimento humano", "atendente real", "whatsapp telefone", "loja fisica", "horarios de atendimento", "canais oficiais", "suporte tecnico"],
  "sem internet": ["sem internet", "conexao caiu", "queda de conexao", "los", "luz vermelha", "sinal da fibra", "reiniciar"],
  "trocar senha wifi": ["trocar senha", "senha wifi", "alterar senha", "nome rede", "senha forte", "proteger wifi"]
 };
 var quickSearchTags = {
  pix: "pix",
  "segunda via boleto": "segunda-via",
  atendimento: "atendimento",
  "sem internet": "sem-internet",
  "trocar senha wifi": "senha-wifi"
 };

 if (!questions.length) {
  return;
 }

 function getHelpSearchTerms(query) {
  if (!query) {
   return [];
  }

  if (quickSearchKeywordGroups[query]) {
   return quickSearchKeywordGroups[query].map(normalizeSearchText).filter(Boolean);
  }

  var words = query.split(/\s+/).filter(function (word) {
   return word.length > 2 || /\d/.test(word);
  });

  return words;
 }

 function isHelpAddressQuery(query) {
  if (!query || /\b(cobertura|mudar|mudanca|transferir|transferencia|meu|minha|ip|dns|mac)\b/.test(query)) {
   return false;
  }
  return /\b(endereco|localizacao|sede)\b/.test(query) ||
   (/\b(onde fica|como chegar)\b/.test(query) && /\b(hbnets|loja)\b/.test(query));
 }

 function questionMatches(question, query) {
  if (question.id === "endereco-hbnets" && isHelpAddressQuery(query)) {
   return true;
  }
  if (!query) {
   return true;
  }

  var summary = question.querySelector("summary");
  var searchableContent = question.textContent || "";
  var haystack = [
   summary ? summary.textContent : "",
   searchableContent,
   question.getAttribute("data-help-topic") || "",
   question.getAttribute("data-help-keywords") || ""
  ].join(" ");
  var normalizedHaystack = normalizeSearchText(haystack);
  var terms = getHelpSearchTerms(query);
  var quickTag = quickSearchTags[query];

  if (quickTag) {
   return normalizeSearchText(question.getAttribute("data-help-quick-tags") || "")
    .split(/\s+/)
    .indexOf(quickTag) !== -1;
  }

  if (quickSearchKeywordGroups[query]) {
   return terms.some(function (term) {
    return normalizedHaystack.indexOf(term) !== -1;
   });
  }

  return normalizedHaystack.indexOf(query) !== -1 || (terms.length > 0 && terms.every(function (term) {
   return normalizedHaystack.indexOf(term) !== -1;
  }));
 }

 function setHelpIndicator(target) {
  if (!topicList || !target) {
   return;
  }

  var listBox = topicList.getBoundingClientRect();
  var targetBox = target.getBoundingClientRect();

  // Evita atualizar posições se o botão estiver oculto ou sem dimensões válidas
  if (targetBox.height === 0 || targetBox.width === 0) {
   return;
  }

  topicList.style.setProperty("--help-topic-indicator-y", (targetBox.top - listBox.top) + "px");
  topicList.style.setProperty("--help-topic-indicator-h", targetBox.height + "px");
  topicList.style.setProperty("--help-topic-indicator-opacity", "1");
 }

 function getActiveTopicButton() {
  return topicButtons.find(function (button) {
   return button.classList.contains("is-active");
  }) || topicButtons[0];
 }

 function applyHelpFilter() {
  var query = appliedHelpQuery;
  var matchingCount = 0;
  var addressQuestion = isHelpAddressQuery(query) ? document.getElementById("endereco-hbnets") : null;
  var orderedQuestions = addressQuestion ? [addressQuestion].concat(questions.filter(function (question) {
   return question !== addressQuestion;
  })) : questions;

  if (helpQuestionList.firstElementChild !== orderedQuestions[0]) {
   orderedQuestions.forEach(function (question) {
    helpQuestionList.appendChild(question);
   });
  }

  orderedQuestions.forEach(function (question) {
   var topic = question.getAttribute("data-help-topic");
   // Se houver busca (query), busca em todos os tópicos/respostas
   var topicMatches = query ? true : (activeTopic === "todos" || topic === activeTopic);
   var isMatch = topicMatches && questionMatches(question, query);

   if (isMatch) {
    matchingCount++;
    var isVisible = matchingCount <= visibleLimit;
    question.hidden = !isVisible;
    if (question === addressQuestion && isVisible) {
     question.open = true;
    }
    if (!isVisible) {
     question.open = false;
    }
   } else {
    question.hidden = true;
    question.open = false;
   }
  });

  helpMatchingCount = matchingCount;
  var isShowingMore = visibleLimit > 10 && matchingCount > 10;
  var hasMoreAnswers = matchingCount > visibleLimit;
  if (seeMoreControls) {
   seeMoreControls.hidden = !hasMoreAnswers && !isShowingMore;
  }
  if (seeMoreBtn) {
   seeMoreBtn.hidden = !hasMoreAnswers;
   seeMoreBtn.classList.remove("is-help-list-expanded");
   seeMoreBtn.setAttribute("aria-expanded", isShowingMore ? "true" : "false");
   if (seeMoreLabel) {
    var currentSearch = helpInput ? helpInput.value.trim() : "";
    seeMoreLabel.innerHTML = query && currentSearch ? 'Ver mais sobre <span class="help-search-highlight">' + escapeHTML(currentSearch) + '</span>' : "Ver mais";
    seeMoreBtn.title = query && currentSearch ? "Ver mais resultados sobre " + currentSearch : "Ver mais respostas";
   }
  }
  if (seeLessBtn) {
   seeLessBtn.hidden = !isShowingMore;
   seeLessBtn.setAttribute("aria-expanded", isShowingMore ? "true" : "false");
   seeLessBtn.title = "Mostrar menos respostas";
  }

  // Show WhatsApp only for explicit human-support searches, not partial matches.
  var supportKeywords = ["atendente", "suporte", "ajuda", "whatsapp", "contato", "atendimento", "telefone", "humano", "sac"];
  var showSupportShortcut = false;
  if (query && query.length >= 3) {
   showSupportShortcut = supportKeywords.some(function (keyword) {
    return new RegExp("(^|\\s)" + keyword + "(?=\\s|$)").test(query);
   }) || /(^|\s)falar\s+com\s+(?:alguem|a\s+equipe|uma\s+pessoa|voces|voce)(?=\s|$)/.test(query);
  }
  if (supportResult) {
   supportResult.hidden = !showSupportShortcut;
  }
  var displayedResultCount = matchingCount + (showSupportShortcut ? 1 : 0);

  syncHelpSearchValue();
  if (topicLabel) {
   if (query) {
    var rawTerm = helpInput ? helpInput.value.trim() : "";
    topicLabel.innerHTML = 'Você pesquisou por <span class="help-search-highlight">' + escapeHTML(rawTerm) + '</span>';
   } else {
    topicLabel.textContent = topicNames[activeTopic];
   }
  }
  if (resultCount) {
   var resultTotal = query ? displayedResultCount : matchingCount;
   var resultSuffix = resultTotal === 1 ? (query ? " resultado" : " resposta") : (query ? " resultados" : " respostas");
   if (resultCountPrefix && resultCountNumber && resultCountSuffix) {
    resultCountPrefix.textContent = query ? "Presente em " : "";
    resultCountNumber.textContent = String(resultTotal);
    resultCountSuffix.textContent = resultSuffix;
   } else if (query) {
    resultCount.textContent = 'Presente em ' + resultTotal + resultSuffix;
   } else {
    resultCount.textContent = resultTotal + resultSuffix;
   }
  }
  if (emptyState) {
   emptyState.hidden = matchingCount !== 0 || showSupportShortcut;
  }
  setHelpIndicator(getActiveTopicButton());
  window.requestAnimationFrame(function () {
   updateHelpMobileHeight();
  });
 }

 function finishHelpMoreAnimation() {
  if (helpMoreAnimationTimer !== null) {
   window.clearTimeout(helpMoreAnimationTimer);
   helpMoreAnimationTimer = null;
  }

  if (!helpQuestionList || !helpQuestionViewport) {
   return;
  }

  helpQuestionViewport.classList.remove("is-help-list-expanding");
  helpQuestionViewport.style.height = "";
  helpQuestionViewport.style.overflow = "";
  helpQuestionList.style.height = "";
  helpQuestionList.style.overflow = "";
  Array.prototype.slice.call(helpQuestionList.querySelectorAll(".is-help-question-revealing")).forEach(function (question) {
   question.classList.remove("is-help-question-revealing");
  });

  if (seeLessBtn) {
   var isShowingMore = visibleLimit > 10 && helpMatchingCount > 10;
   seeLessBtn.hidden = !isShowingMore;
   seeLessBtn.setAttribute("aria-expanded", isShowingMore ? "true" : "false");
  }

 }

 function animateHelpMoreResults(previousHeight, revealedQuestions) {
  if (!helpQuestionList || !helpQuestionViewport || !revealedQuestions.length || reducedMotionMedia.matches) {
   finishHelpMoreAnimation();
   return;
  }

  // A lista permanece sempre com a altura natural. Apenas o viewport recebe
  // altura e overflow temporarios, evitando que o CSS Grid compacte os cards.
  helpQuestionViewport.style.height = "auto";
  helpQuestionViewport.style.overflow = "hidden";
  void helpQuestionViewport.offsetHeight;
  var expandedHeight = helpQuestionViewport.scrollHeight;
  helpQuestionViewport.style.height = previousHeight + "px";
  void helpQuestionViewport.offsetHeight;
  if (expandedHeight <= previousHeight + 1) {
   finishHelpMoreAnimation();
   return;
  }

  helpQuestionViewport.classList.add("is-help-list-expanding");
  revealedQuestions.forEach(function (question) {
   question.classList.add("is-help-question-revealing");
  });

  window.requestAnimationFrame(function () {
   helpQuestionViewport.style.height = expandedHeight + "px";
  });

  helpMoreAnimationTimer = window.setTimeout(function () {
   finishHelpMoreAnimation();
  }, 1640);
 }

 function animateHelpLessResults(previousHeight) {
  if (!helpQuestionViewport || previousHeight <= 0 || reducedMotionMedia.matches) {
   finishHelpMoreAnimation();
   return;
  }

  helpQuestionViewport.style.height = "auto";
  helpQuestionViewport.style.overflow = "hidden";
  void helpQuestionViewport.offsetHeight;
  var collapsedHeight = helpQuestionViewport.scrollHeight;
  helpQuestionViewport.style.height = previousHeight + "px";
  void helpQuestionViewport.offsetHeight;
  if (collapsedHeight >= previousHeight - 1) {
   finishHelpMoreAnimation();
   return;
  }

  helpQuestionViewport.classList.add("is-help-list-expanding");
  window.requestAnimationFrame(function () {
   helpQuestionViewport.style.height = collapsedHeight + "px";
  });

  helpMoreAnimationTimer = window.setTimeout(function () {
   finishHelpMoreAnimation();
  }, 460);
 }

 function collapseHelpQuestions(triggerButton) {
  var previousHeight = helpQuestionViewport ? helpQuestionViewport.getBoundingClientRect().height : 0;

  finishHelpMoreAnimation();
  if (helpQuestionViewport && previousHeight > 0) {
   helpQuestionViewport.classList.add("is-help-list-expanding");
   helpQuestionViewport.style.height = previousHeight + "px";
   helpQuestionViewport.style.overflow = "hidden";
   void helpQuestionViewport.offsetHeight;
  }

  if (triggerButton) {
   triggerButton.blur();
  }
  visibleLimit = 10;
  applyHelpFilter();
  animateHelpLessResults(previousHeight);
 }

 function syncHelpSearchValue() {
  if (helpForm && helpInput) {
   helpForm.classList.toggle("has-value", Boolean(normalizeSearchText(helpInput.value || "")));
   if (helpClear) {
    // O botão só aparece com texto no campo; antes disso ele fica fora da ordem do teclado.
    helpClear.tabIndex = helpForm.classList.contains("has-value") ? 0 : -1;
   }
  }
 }

 function runHelpSearch() {
  visibleLimit = 10;
  appliedHelpQuery = normalizeSearchText(helpInput ? helpInput.value : "");
  syncHelpSearchValue();

  if (!helpForm) {
   applyHelpFilter();
   return;
  }

  window.clearTimeout(helpSearchAnimationTimer);
  helpForm.classList.remove("is-searching");
  void helpForm.offsetWidth;
  helpForm.classList.add("is-searching");

  helpSearchAnimationTimer = window.setTimeout(function () {
   applyHelpFilter();
   var hasHelpQuery = Boolean(appliedHelpQuery);
   if (helpLibraryShell) {
    helpLibraryShell.classList.toggle("is-showing-search-results", hasHelpQuery);
   }
   if (hasHelpQuery && helpMobileMedia.matches) {
    openHelpMobileTopicView(true);
   } else {
    closeHelpMobileTopicView(false);
   }
   helpForm.classList.add("is-search-resetting");
   helpForm.classList.remove("is-searching");
   window.requestAnimationFrame(function () {
    helpForm.classList.remove("is-search-resetting");
   });
  }, 600);
 }

 function getHelpScrollOffset() {
  var rootStyles = window.getComputedStyle(document.documentElement);
  var headerHeight = parseFloat(rootStyles.getPropertyValue("--site-header-height")) || 0;
  return headerHeight + 10;
 }

 function clampHelpMobileSlide(value) {
  value = parseFloat(value);
  if (!isFinite(value)) {
   return 0;
  }
  return Math.max(0, Math.min(1, value));
 }

 function getHelpMobileSlideWidth() {
  if (!helpLibraryShell) {
   return Math.max(1, window.innerWidth || 1);
  }

  var shellWidth = helpLibraryShell.getBoundingClientRect().width || window.innerWidth || 1;
  var shellStyles = window.getComputedStyle(helpLibraryShell);
  var panelGap = parseFloat(shellStyles.getPropertyValue("--help-mobile-panel-gap")) || 0;
  return Math.max(1, shellWidth + panelGap);
 }

 function getHelpMobilePanelMaxHeight() {
  var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  var maxHeight = viewportHeight - getHelpScrollOffset();
  return Math.max(320, maxHeight);
 }

 function scrollHelpWindowInstantly(targetTop) {
  var root = document.documentElement;
  var body = document.body;
  var rootScrollBehavior = root ? root.style.scrollBehavior : "";
  var bodyScrollBehavior = body ? body.style.scrollBehavior : "";

  if (root) {
   root.style.scrollBehavior = "auto";
  }
  if (body) {
   body.style.scrollBehavior = "auto";
  }

  window.scrollTo(0, Math.max(0, targetTop));

  if (root) {
   root.style.scrollBehavior = rootScrollBehavior;
  }
  if (body) {
   body.style.scrollBehavior = bodyScrollBehavior;
  }
 }

 function positionHelpQuestionInstantly(question) {
  if (!question) {
   return;
  }

  question.open = true;

  if (helpMobileMedia.matches && helpLibraryShell && helpQuestionArea) {
   helpLibraryShell.classList.add("is-topic-drilldown");
   renderHelpMobileSlide(1, helpQuestionArea);
   updateHelpMobileHeight(helpQuestionArea);

   var questionHead = helpQuestionArea.querySelector(".help-question-head");
   var questionHeadHeight = questionHead ? questionHead.offsetHeight + 12 : 0;
   helpQuestionArea.scrollTop = Math.max(0, question.offsetTop - questionHeadHeight);
   scrollHelpPanelToTop();
   return;
  }

  var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  var questionBox = question.getBoundingClientRect();
  var questionTop = questionBox.top + window.pageYOffset;
  var centeredQuestionTop = Math.max(
   getHelpScrollOffset(),
   (viewportHeight - questionBox.height) / 2
  );
  var targetTop = questionTop - centeredQuestionTop;
  var questionHead = helpQuestionArea ? helpQuestionArea.querySelector(".help-question-head") : null;

  if (questionHead) {
   var questionHeadTop = questionHead.getBoundingClientRect().top + window.pageYOffset;
   var maximumScrollWithSearchVisible = questionHeadTop - getHelpScrollOffset();
   targetTop = Math.min(targetTop, maximumScrollWithSearchVisible);
  }

  scrollHelpWindowInstantly(targetTop);
 }

 function revealDirectHelpQuestion(question) {
  window.requestAnimationFrame(function () {
   positionHelpQuestionInstantly(question);
   document.documentElement.classList.remove("help-direct-opening");
  });
 }

 function scrollHelpPanelToTop() {
  if (!helpMobileMedia.matches || !helpLibraryShell) {
   return;
  }

  var targetTop = helpLibraryShell.getBoundingClientRect().top + window.pageYOffset - getHelpScrollOffset();
  scrollHelpWindowInstantly(targetTop);
 }

 function scrollHelpAnswersToTop() {
  scrollHelpPanelToTop();
 }

 function getHelpMobileActivePanel(progress) {
  if (typeof progress !== "number") {
   progress = helpMobileSlideProgress;
  }

  return progress >= 0.5 ? helpQuestionArea : helpTopicNav;
 }

 function updateHelpMobileHeight(panel) {
  if (!helpLibraryShell) {
   return;
  }

  if (!helpMobileMedia.matches) {
   helpLibraryShell.style.height = "";
   helpLibraryShell.style.removeProperty("--help-mobile-panel-max-h");
   return;
  }

  helpLibraryShell.classList.add("is-help-carousel-ready");
  panel = panel || (helpLibraryShell.classList.contains("is-topic-drilldown") ? helpQuestionArea : getHelpMobileActivePanel());

  if (panel) {
   var panelHeight = Math.max(panel.scrollHeight || 0, panel.offsetHeight || 0);
   var topicPanelHeight = helpTopicNav ? Math.max(helpTopicNav.scrollHeight || 0, helpTopicNav.offsetHeight || 0) : 0;
   var shellHeight = topicPanelHeight || Math.min(panelHeight, getHelpMobilePanelMaxHeight());

   helpLibraryShell.style.setProperty("--help-mobile-panel-max-h", shellHeight + "px");
   helpLibraryShell.style.height = shellHeight + "px";
  }
 }

 function renderHelpMobileSlide(progress, panel) {
  if (!helpLibraryShell || !helpMobileMedia.matches) {
   return;
  }

  progress = clampHelpMobileSlide(progress);
  helpMobileSlideProgress = progress;

  var width = getHelpMobileSlideWidth();
  helpLibraryShell.classList.add("is-help-carousel-ready");
  helpLibraryShell.classList.toggle("is-help-answer-peeking", progress > 0.02);
  helpLibraryShell.style.setProperty("--help-topic-panel-x", (-progress * width).toFixed(2) + "px");
  helpLibraryShell.style.setProperty("--help-question-panel-x", ((1 - progress) * width).toFixed(2) + "px");
  updateHelpMobileHeight(panel || getHelpMobileActivePanel(progress));
 }

 function snapHelpMobileSlide(progress, panel) {
  if (!helpLibraryShell || !helpMobileMedia.matches) {
   return;
  }

  helpLibraryShell.classList.add("is-help-dragging");
  renderHelpMobileSlide(progress, panel);
  window.requestAnimationFrame(function () {
   if (!helpMobileDrag) {
    helpLibraryShell.classList.remove("is-help-dragging");
   }
  });
 }

 function resetHelpMobileCarouselStyles() {
  if (!helpLibraryShell) {
   return;
  }

  helpMobileSlideProgress = 0;
  helpLibraryShell.classList.remove("is-help-carousel-ready", "is-help-dragging", "is-help-answer-peeking", "is-topic-returning", "is-help-limit-top", "is-help-limit-bottom");
  helpLibraryShell.style.height = "";
  helpLibraryShell.style.removeProperty("--help-topic-panel-x");
  helpLibraryShell.style.removeProperty("--help-question-panel-x");
 }

 function refreshHelpMobileCarousel() {
  if (!helpLibraryShell) {
   return;
  }

  if (!helpMobileMedia.matches) {
   helpLibraryShell.classList.remove("is-topic-drilldown");
   resetHelpMobileCarouselStyles();
   return;
  }

  var isShowingAnswers = helpLibraryShell.classList.contains("is-topic-drilldown");
  snapHelpMobileSlide(isShowingAnswers ? 1 : 0, isShowingAnswers ? helpQuestionArea : helpTopicNav);
 }

 function settleHelpMobileSlide(showAnswers, shouldScrollAfter) {
  if (!helpLibraryShell || !helpMobileMedia.matches) {
   return;
  }

  window.clearTimeout(helpTopicDrilldownTimer);
  window.clearTimeout(helpTopicReturnTimer);
  if (!showAnswers && helpQuestionArea && helpLibraryShell.classList.contains("is-topic-drilldown")) {
   helpQuestionScrollTop = helpQuestionArea.scrollTop;
  }
  helpLibraryShell.classList.remove("is-help-dragging", "is-topic-returning");
  helpLibraryShell.classList.toggle("is-topic-drilldown", showAnswers);

  renderHelpMobileSlide(showAnswers ? 1 : 0, showAnswers ? helpQuestionArea : helpTopicNav);

  if (showAnswers && !shouldScrollAfter && helpQuestionArea) {
   helpQuestionArea.scrollTop = helpQuestionScrollTop;
   window.requestAnimationFrame(function () {
    helpQuestionArea.scrollTop = helpQuestionScrollTop;
   });
  }

  helpTopicReturnTimer = window.setTimeout(function () {
   updateHelpMobileHeight(showAnswers ? helpQuestionArea : helpTopicNav);
   if (showAnswers && !shouldScrollAfter && helpQuestionArea) {
    helpQuestionArea.scrollTop = helpQuestionScrollTop;
   }
  }, helpMobileSlideDuration + 40);
 }

 function openHelpMobileTopicView(shouldScrollToAnswers) {
  window.clearTimeout(helpTopicDrilldownTimer);
  window.clearTimeout(helpTopicReturnTimer);

  if (helpLibraryShell) {
   helpLibraryShell.classList.remove("is-topic-returning");
  }

  if (!helpLibraryShell || !helpMobileMedia.matches) {
   return;
  }

  if (shouldScrollToAnswers !== false) {
   helpQuestionScrollTop = 0;
   if (helpQuestionArea) {
    helpQuestionArea.scrollTop = 0;
   }
   scrollHelpAnswersToTop();
  }

  settleHelpMobileSlide(true, shouldScrollToAnswers !== false);
 }

 function closeHelpMobileTopicView(resetTopic) {
  window.clearTimeout(helpTopicDrilldownTimer);
  window.clearTimeout(helpTopicReturnTimer);

  if (helpLibraryShell) {
   if (helpMobileMedia.matches && helpLibraryShell.classList.contains("is-help-carousel-ready")) {
    settleHelpMobileSlide(false, false);
   } else {
    helpLibraryShell.classList.remove("is-topic-returning");
   }
   if (resetTopic) {
    helpLibraryShell.classList.remove("is-showing-search-results");
   }
  }
  if (resetTopic) {
   activeTopic = "todos";
   topicButtons.forEach(function (button) {
    button.classList.toggle("is-active", button.getAttribute("data-help-topic") === activeTopic);
   });
   applyHelpFilter();
  }

  // Recalcula a posição da barra indicadora à medida que a barra lateral reaparece
  var delays = [50, 100, 150, 200, 260, 320, 400];
  delays.forEach(function (d) {
   window.setTimeout(function () {
    setHelpIndicator(getActiveTopicButton());
   }, d);
  });
 }

 function startHelpMobileDrag(event) {
  if (!helpLibraryShell || !helpMobileMedia.matches || !window.PointerEvent) {
   return;
  }

  if (event.button !== undefined && event.button !== 0) {
   return;
  }

  if (event.target && event.target.closest && event.target.closest("input, textarea, select, a")) {
   return;
  }

  helpMobileDrag = {
   pointerId: event.pointerId,
   startX: event.clientX,
   startY: event.clientY,
   lastX: event.clientX,
   lastTime: Date.now(),
   velocityX: 0,
   startProgress: helpLibraryShell.classList.contains("is-topic-drilldown") ? 1 : 0,
   isDragging: false,
   axis: "pending",
   boundaryDirection: "",
   boundaryBlocked: false,
   boundaryPassed: false
  };

  if (helpLibraryShell.setPointerCapture) {
   try {
    helpLibraryShell.setPointerCapture(event.pointerId);
   } catch (error) {
    // O navegador pode assumir o gesto nativo antes da captura.
   }
  }
 }

 function moveHelpMobileDrag(event) {
  if (!helpMobileDrag || event.pointerId !== helpMobileDrag.pointerId || !helpLibraryShell) {
   return;
  }

  var dx = event.clientX - helpMobileDrag.startX;
  var dy = event.clientY - helpMobileDrag.startY;
  var absX = Math.abs(dx);
  var absY = Math.abs(dy);

  if (helpMobileDrag.axis === "vertical") {
   handleHelpBoundaryPointerMove(event, dy);
   return;
  }

  if (!helpMobileDrag.isDragging) {
   if (absX < 8 && absY < 8) {
    return;
   }

   if (absY > absX * 1.15) {
    helpMobileDrag.axis = "vertical";
    handleHelpBoundaryPointerMove(event, dy);
    return;
   }

   if ((helpMobileDrag.startProgress <= 0 && dx > 0) || (helpMobileDrag.startProgress >= 1 && dx < 0)) {
    return;
   }

   helpMobileDrag.isDragging = true;
   helpMobileDrag.axis = "horizontal";
   helpLibraryShell.classList.add("is-help-dragging");
  }

  event.preventDefault();

  var now = Date.now();
  var elapsed = Math.max(1, now - helpMobileDrag.lastTime);
  helpMobileDrag.velocityX = (event.clientX - helpMobileDrag.lastX) / elapsed;
  helpMobileDrag.lastX = event.clientX;
  helpMobileDrag.lastTime = now;

  renderHelpMobileSlide(helpMobileDrag.startProgress - (dx / getHelpMobileSlideWidth()));
 }

 function endHelpMobileDrag(event) {
  if (!helpMobileDrag || event.pointerId !== helpMobileDrag.pointerId || !helpLibraryShell) {
   return;
  }

  var drag = helpMobileDrag;

  if (drag.axis === "vertical") {
   if (drag.boundaryBlocked && drag.boundaryDirection) {
    helpBoundaryPassDirection = drag.boundaryDirection;
   }
   hideHelpBoundaryIndicator();
   releaseHelpMobilePointer(drag.pointerId);
   helpMobileDrag = null;
   return;
  }

  var dx = event.clientX - drag.startX;
  var shouldOpen = helpMobileSlideProgress > 0.5;
  var decisiveDistance = Math.min(120, getHelpMobileSlideWidth() * 0.22);
  var fastSwipe = Math.abs(drag.velocityX) > 0.45;

  if (drag.isDragging) {
   event.preventDefault();
   helpSuppressClickAfterDrag = true;
   window.setTimeout(function () {
    helpSuppressClickAfterDrag = false;
   }, 140);

   if (drag.startProgress >= 1) {
    shouldOpen = !(dx > decisiveDistance || (fastSwipe && drag.velocityX > 0));
   } else {
    shouldOpen = dx < -decisiveDistance || (fastSwipe && drag.velocityX < 0) || helpMobileSlideProgress > 0.35;
   }
  }

  releaseHelpMobilePointer(drag.pointerId);

  helpMobileDrag = null;

  if (drag.isDragging) {
   settleHelpMobileSlide(shouldOpen, false);
  }
 }

 function cancelHelpMobileDrag(event) {
  if (!helpMobileDrag || event.pointerId !== helpMobileDrag.pointerId || !helpLibraryShell) {
   return;
  }

  helpMobileDrag = null;
  helpLibraryShell.classList.remove("is-help-dragging");
  renderHelpMobileSlide(helpLibraryShell.classList.contains("is-topic-drilldown") ? 1 : 0);
 }

 function releaseHelpMobilePointer(pointerId) {
  if (!helpLibraryShell || !helpLibraryShell.releasePointerCapture) {
   return;
  }

  try {
   helpLibraryShell.releasePointerCapture(pointerId);
  } catch (error) {
   // A captura pode já ter sido liberada pelo navegador.
  }
 }

 function getHelpBoundaryDirection(delta) {
  if (!helpQuestionArea || !helpMobileMedia.matches || !helpLibraryShell || !helpLibraryShell.classList.contains("is-topic-drilldown")) {
   return "";
  }

  var atTop = helpQuestionArea.scrollTop <= 2;
  var atBottom = helpQuestionArea.scrollTop + helpQuestionArea.clientHeight >= helpQuestionArea.scrollHeight - 2;

  if (delta < 0 && atTop) {
   return "top";
  }
  if (delta > 0 && atBottom) {
   return "bottom";
  }
  return "";
 }

 function showHelpBoundaryIndicator(direction) {
  if (!helpLibraryShell || !direction) {
   return;
  }

  window.clearTimeout(helpBoundaryHideTimer);
  helpLibraryShell.classList.toggle("is-help-limit-top", direction === "top");
  helpLibraryShell.classList.toggle("is-help-limit-bottom", direction === "bottom");
 }

 function hideHelpBoundaryIndicator() {
  if (!helpLibraryShell) {
   return;
  }

  window.clearTimeout(helpBoundaryHideTimer);
  helpBoundaryHideTimer = window.setTimeout(function () {
   helpLibraryShell.classList.remove("is-help-limit-top", "is-help-limit-bottom");
  }, 240);
 }

 function handleHelpBoundaryPointerMove(event, fingerDeltaY) {
  if (!helpMobileDrag || helpMobileDrag.boundaryPassed) {
   return;
  }

  var scrollDelta = -fingerDeltaY;
  var direction = getHelpBoundaryDirection(scrollDelta);
  if (!direction) {
   helpBoundaryPassDirection = "";
   return;
  }

  if (helpBoundaryPassDirection === direction) {
   helpMobileDrag.boundaryPassed = true;
   helpBoundaryPassDirection = "";
   return;
  }

  event.preventDefault();
  helpMobileDrag.boundaryBlocked = true;
  helpMobileDrag.boundaryDirection = direction;
  showHelpBoundaryIndicator(direction);
 }

 function handleHelpBoundaryWheel(event) {
  var direction = getHelpBoundaryDirection(event.deltaY);
  if (!direction) {
   helpBoundaryPassDirection = "";
   return;
  }

  if (helpBoundaryPassDirection === direction || Date.now() < helpBoundaryPassUntil) {
   helpBoundaryPassDirection = "";
   helpBoundaryPassUntil = Date.now() + 420;
   return;
  }

  event.preventDefault();
  showHelpBoundaryIndicator(direction);
  window.clearTimeout(helpBoundaryWheelTimer);
  helpBoundaryWheelTimer = window.setTimeout(function () {
   helpBoundaryPassDirection = direction;
   hideHelpBoundaryIndicator();
  }, 160);
 }

 function resetHelpSearch() {
  visibleLimit = 10;
  if (helpInput) {
   helpInput.value = "";
  }
  appliedHelpQuery = "";
  syncHelpSearchValue();
  if (helpLibraryShell) {
   helpLibraryShell.classList.remove("is-showing-search-results");
  }
 }

 function setTopic(topic) {
  visibleLimit = 10;
  activeTopic = topic || "todos";
  topicButtons.forEach(function (button) {
   button.classList.toggle("is-active", button.getAttribute("data-help-topic") === activeTopic);
  });
  applyHelpFilter();
 }

 topicButtons.forEach(function (button) {
  button.addEventListener("click", function () {
   resetHelpSearch();
   setTopic(button.getAttribute("data-help-topic"));
   openHelpMobileTopicView(true);
  });
  button.addEventListener("mouseenter", function () {
   setHelpIndicator(button);
  });
  button.addEventListener("focus", function () {
   setHelpIndicator(button);
  });
 });

 if (topicList) {
  topicList.addEventListener("mouseleave", function () {
   setHelpIndicator(getActiveTopicButton());
  });
 }

 if (helpInput) {
  helpInput.addEventListener("input", syncHelpSearchValue);
  helpInput.addEventListener("search", syncHelpSearchValue);
 }

 quickSearchButtons.forEach(function (button) {
  button.addEventListener("click", function () {
   if (!helpInput) {
    return;
   }

   helpInput.value = button.getAttribute("data-help-quick-search") || "";
   if (helpMobileMedia.matches) {
    helpInput.blur();
   }
   runHelpSearch();
  });
 });

 if (helpForm) {
  helpForm.addEventListener("click", function (event) {
   if (event.target && event.target.closest && event.target.closest("[data-help-search-clear]")) {
    return;
   }
   if (event.target && event.target.closest && event.target.closest(".help-search-submit")) {
    return;
   }
   if (helpInput) {
    helpInput.focus();
   }
  });

  helpForm.addEventListener("submit", function (event) {
   event.preventDefault();
   if (helpMobileMedia.matches && helpInput) {
    helpInput.blur();
   }
   runHelpSearch();
  });
 }

 if (helpClear && helpInput) {
  helpClear.addEventListener("click", function () {
   var wasFocused = document.activeElement === helpInput;

   visibleLimit = 10;
   helpInput.value = "";
   appliedHelpQuery = "";
   syncHelpSearchValue();
   applyHelpFilter();
   if (helpLibraryShell) {
    helpLibraryShell.classList.remove("is-showing-search-results");
   }
   closeHelpMobileTopicView(false);
   if (wasFocused) {
    helpInput.focus({ preventScroll: true });
   }
  });
 }

 if (helpTopicBack) {
  helpTopicBack.addEventListener("click", function () {
   closeHelpMobileTopicView(false);
  });
 }

 if (helpLibraryShell && window.PointerEvent) {
  helpLibraryShell.addEventListener("pointerdown", startHelpMobileDrag);
  helpLibraryShell.addEventListener("pointermove", moveHelpMobileDrag, { passive: false });
  helpLibraryShell.addEventListener("pointerup", endHelpMobileDrag);
  helpLibraryShell.addEventListener("pointercancel", cancelHelpMobileDrag);
  helpLibraryShell.addEventListener("lostpointercapture", cancelHelpMobileDrag);
  helpLibraryShell.addEventListener("click", function (event) {
   if (!helpSuppressClickAfterDrag) {
    return;
   }

   event.preventDefault();
   event.stopPropagation();
   helpSuppressClickAfterDrag = false;
  }, true);
 }

 if (helpQuestionArea) {
  helpQuestionArea.addEventListener("wheel", handleHelpBoundaryWheel, { passive: false });
  helpQuestionArea.addEventListener("scroll", function () {
   if (helpLibraryShell.classList.contains("is-topic-drilldown")) {
    helpQuestionScrollTop = helpQuestionArea.scrollTop;
   }
   helpBoundaryPassDirection = "";
   helpBoundaryPassUntil = 0;
   helpLibraryShell.classList.remove("is-help-limit-top", "is-help-limit-bottom");
  }, { passive: true });
 }

 if (seeMoreBtn) {
  seeMoreBtn.addEventListener("click", function () {
   var previouslyHiddenQuestions = questions.filter(function (question) {
    return question.hidden;
   });
   var previousHeight = helpQuestionViewport ? helpQuestionViewport.getBoundingClientRect().height : 0;

   finishHelpMoreAnimation();
   if (helpQuestionViewport && previousHeight > 0) {
    helpQuestionViewport.classList.add("is-help-list-expanding");
    helpQuestionViewport.style.height = previousHeight + "px";
    helpQuestionViewport.style.overflow = "hidden";
    void helpQuestionViewport.offsetHeight;
   }

   seeMoreBtn.blur();
   visibleLimit += 10;
   applyHelpFilter();

   var revealedQuestions = questions.filter(function (question) {
    return previouslyHiddenQuestions.indexOf(question) !== -1 && !question.hidden;
   });
   animateHelpMoreResults(previousHeight, revealedQuestions);
  });
 }

 if (seeLessBtn) {
  seeLessBtn.addEventListener("click", function () {
   collapseHelpQuestions(seeLessBtn);
  });
 }

 var externalHelpQuery = "";
 var directHelpTargetId = "";
 var shouldOpenHelpDirectly = false;
 try {
  var helpUrlParams = new URLSearchParams(window.location.search);
  externalHelpQuery = helpUrlParams.get("busca") || "";
  directHelpTargetId = helpUrlParams.get("resposta") || "";
  shouldOpenHelpDirectly = helpUrlParams.get("direto") === "1";
 } catch (error) {
  externalHelpQuery = "";
  directHelpTargetId = "";
  shouldOpenHelpDirectly = false;
 }

 if (externalHelpQuery && helpInput) {
  helpInput.value = externalHelpQuery;
  appliedHelpQuery = normalizeSearchText(externalHelpQuery);
  visibleLimit = 10;

  var exactQuestion = directHelpTargetId
   ? document.getElementById(directHelpTargetId)
   : questions.find(function (question) {
    var summary = question.querySelector("summary");
    return summary && normalizeSearchText(summary.textContent) === appliedHelpQuery;
   });

  if (exactQuestion && exactQuestion.classList.contains("help-question")) {
   var exactMatchingIndex = 0;
   questions.some(function (question) {
    if (questionMatches(question, appliedHelpQuery)) {
     exactMatchingIndex++;
    }
    return question === exactQuestion;
   });
   if (exactMatchingIndex > visibleLimit) {
    visibleLimit = Math.ceil(exactMatchingIndex / 10) * 10;
   }
  } else {
   exactQuestion = null;
  }

  applyHelpFilter();
  if (helpLibraryShell) {
   helpLibraryShell.classList.add("is-showing-search-results");
  }
  if (helpMobileMedia.matches) {
   openHelpMobileTopicView(false);
  }

  if (exactQuestion) {
   exactQuestion.open = true;
   if (shouldOpenHelpDirectly) {
    revealDirectHelpQuestion(exactQuestion);
   }
  } else if (shouldOpenHelpDirectly) {
   document.documentElement.classList.remove("help-direct-opening");
  }

 } else if (window.location.hash) {
  var hashedQuestion = document.querySelector(window.location.hash);
  if (hashedQuestion && hashedQuestion.classList.contains("help-question")) {
   var topic = hashedQuestion.getAttribute("data-help-topic");
   activeTopic = topic || "todos";
   topicButtons.forEach(function (button) {
    button.classList.toggle("is-active", button.getAttribute("data-help-topic") === activeTopic);
   });

   var matchingIndex = 0;
   var foundIndex = -1;
   questions.forEach(function (q) {
    var qTopic = q.getAttribute("data-help-topic");
    var topicMatches = activeTopic === "todos" || qTopic === activeTopic;
    if (topicMatches) {
     matchingIndex++;
     if (q === hashedQuestion) {
      foundIndex = matchingIndex;
     }
    }
   });

   if (foundIndex !== -1 && foundIndex > visibleLimit) {
    visibleLimit = Math.ceil(foundIndex / 10) * 10;
   }

   openHelpMobileTopicView(false);
   applyHelpFilter();
   hashedQuestion.open = true;

   revealDirectHelpQuestion(hashedQuestion);
  } else {
   applyHelpFilter();
   document.documentElement.classList.remove("help-direct-opening");
  }
 } else {
  applyHelpFilter();
  document.documentElement.classList.remove("help-direct-opening");
 }

 var helpQuestionAnimationDuration = reducedMotionMedia.matches ? 0 : 420;
 var helpQuestionStates = new WeakMap();
 var activeHelpQuestion = null;

 function getHelpAnswer(question) {
  return question.querySelector(".help-answer");
 }

 function getHelpQuestionState(question) {
  var state = helpQuestionStates.get(question);
  if (state) {
   return state;
  }

  state = {
   cleanup: null,
   frame: null,
   running: false,
   targetExpanded: false,
   timer: null,
   token: 0
  };
  helpQuestionStates.set(question, state);
  return state;
 }

 function setHelpQuestionInstant(question, expanded) {
  var answer = getHelpAnswer(question);
  if (!answer) {
   return;
  }

  var state = getHelpQuestionState(question);
  if (state.cleanup) {
   state.cleanup();
  }
  state.running = false;
  state.targetExpanded = expanded;
  state.token += 1;

  question.dataset.helpExpanded = String(expanded);
  question.open = expanded;
  answer.style.removeProperty("--help-answer-height");
  answer.style.removeProperty("max-height");
  answer.style.removeProperty("transition");
 }

 function animateHelpQuestion(question, expanded) {
  var answer = getHelpAnswer(question);
  if (!answer) {
   return;
  }

  var state = getHelpQuestionState(question);
  if (state.targetExpanded === expanded) {
   return;
  }

  if (!helpQuestionAnimationDuration || (!expanded && !question.open)) {
   setHelpQuestionInstant(question, expanded);
   return;
  }

  if (state.cleanup) {
   state.cleanup();
  }
  state.running = true;
  state.targetExpanded = expanded;
  state.token += 1;
  var animationToken = state.token;
  var wasOpen = question.open;
  var finished = false;

  question.open = true;

  function cleanup() {
   answer.removeEventListener("transitionend", handleTransitionEnd);
   if (state.frame !== null) {
    window.cancelAnimationFrame(state.frame);
    state.frame = null;
   }
   if (state.timer !== null) {
    window.clearTimeout(state.timer);
    state.timer = null;
   }
   if (state.cleanup === cleanup) {
    state.cleanup = null;
   }
  }

  function finish() {
   if (finished || state.token !== animationToken) {
    return;
   }
   finished = true;
   cleanup();
   state.running = false;

   if (expanded) {
    question.open = true;
    question.dataset.helpExpanded = "true";
   } else {
    question.open = false;
    question.dataset.helpExpanded = "false";
   }

   if (helpMobileMedia.matches) {
    window.requestAnimationFrame(function () {
     updateHelpMobileHeight(helpQuestionArea);
    });
   }
  }

  function handleTransitionEnd(event) {
   if (event.target === answer && event.propertyName === "grid-template-rows") {
    finish();
   }
  }

  state.cleanup = cleanup;
  answer.addEventListener("transitionend", handleTransitionEnd);

  if (expanded && !wasOpen) {
   question.dataset.helpExpanded = "false";
   state.frame = window.requestAnimationFrame(function () {
    state.frame = window.requestAnimationFrame(function () {
     state.frame = null;
     if (state.token === animationToken && state.targetExpanded) {
      question.dataset.helpExpanded = "true";
     }
    });
   });
  } else {
   question.dataset.helpExpanded = String(expanded);
  }

  state.timer = window.setTimeout(finish, helpQuestionAnimationDuration + 100);
 }

 var firstOpenHelpQuestion = questions.find(function (question) {
  return question.open;
 });

 questions.forEach(function (question) {
  setHelpQuestionInstant(question, question === firstOpenHelpQuestion);
 });
 activeHelpQuestion = firstOpenHelpQuestion || null;

 questions.forEach(function (question) {
  var summary = question.querySelector("summary");
  if (!summary) {
   return;
  }

  summary.addEventListener("click", function (event) {
   event.preventDefault();
   var state = getHelpQuestionState(question);
   var shouldExpand = !state.targetExpanded;

   if (shouldExpand && activeHelpQuestion && activeHelpQuestion !== question) {
    animateHelpQuestion(activeHelpQuestion, false);
   }

   activeHelpQuestion = shouldExpand ? question : null;

   animateHelpQuestion(question, shouldExpand);
  });
 });

 questions.forEach(function (question) {
  question.addEventListener("toggle", function () {
   var state = getHelpQuestionState(question);

   if (question.open) {
    if (!state.targetExpanded && !state.running) {
     state.targetExpanded = true;
     question.dataset.helpExpanded = "true";
    }
    if (activeHelpQuestion && activeHelpQuestion !== question) {
     animateHelpQuestion(activeHelpQuestion, false);
    }
    activeHelpQuestion = question;
   } else {
    if (state.cleanup) {
     state.cleanup();
    }
    state.running = false;
    state.targetExpanded = false;
    state.token += 1;
    question.dataset.helpExpanded = "false";
    if (activeHelpQuestion === question) {
     activeHelpQuestion = null;
    }
   }

   if (helpMobileMedia.matches) {
    window.requestAnimationFrame(function () {
     updateHelpMobileHeight(helpQuestionArea);
    });
   }
  });
 });

 window.addEventListener("resize", function () {
  refreshHelpMobileCarousel();
  setHelpIndicator(getActiveTopicButton());
 });

 refreshHelpMobileCarousel();
}

initHelpCenter();
