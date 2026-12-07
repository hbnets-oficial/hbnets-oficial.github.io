(function () {
 var root = document.documentElement;
 var menuButton = document.querySelector("[data-js-menu-trigger]");
 var menu = document.querySelector("[data-js-primary-nav]");
 var header = document.querySelector("[data-js-header]");
 var headerShell = document.querySelector(".header-shell");
 var searchButton = document.querySelector("[data-js-header-search-trigger]");
 var searchForm = document.querySelector("[data-js-header-search-form]");
 var searchPanel = document.querySelector("[data-js-header-search-panel]");
 var searchInput = document.querySelector("[data-js-header-search-input]");
 var searchClearButton = document.querySelector("[data-js-header-search-clear]");
 var searchCloseButton = document.querySelector("[data-js-header-search-close]");
 var lastHeaderSearchRenderKey = null;
 var desktopSearchCloseMedia = window.matchMedia("(min-width: 640px)");
 var mobileHeaderSearchMedia = window.matchMedia("(max-width: 639px)");
 var mobileHeaderMenuMedia = window.matchMedia("(max-width: 1023px)");
 var mobileNavigationMedia = window.matchMedia("(max-width: 1279px)");
 var reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
 var headerSearchPausedAnimations = [];
 var headerSearchAnimationPauseQueue = [];
 var headerSearchAnimationPauseFrame = null;
 var headerSearchCloseTimer = null;
 var mobileMenuCloseTimer = null;
 var instagramProfileUrl = "https://www.instagram.com/hbnetsoficial/";
 var instagramAppUrl = "instagram://user?username=hbnetsoficial";
 var planBeamSpeedFactors = [0.96, 1.03, 0.985, 1.05, 0.97, 1.02, 0.955, 1.04, 0.99, 1];
 var planBeamLayerStates = new WeakMap();
 var planBeamSchedulers = [];
 var planBeamIntersectionObserver = null;
 var planBeamMutationObserver = null;
 var planBeamBootstrapping = true;
 var planBeamResumeNextAt = 0;
 var planBeamResumeGap = 100;

 function getPlanBeamLayerDuration(layer) {
  var duration = parseFloat(window.getComputedStyle(layer).getPropertyValue("--beam-duration"));
  return isFinite(duration) && duration > 0 ? duration : 2.4;
 }

 function canRunPlanBeamLayer(state) {
  return !reducedMotionMedia.matches && document.visibilityState !== "hidden" && state.layer.isConnected &&
   window.getComputedStyle(state.layer).visibility !== "hidden" &&
   (!state.layer.closest || !state.layer.closest("[inert]")) && state.isIntersecting;
 }

 function isPlanBeamLayerInViewport(layer) {
  var bounds = layer.getBoundingClientRect();
  var viewportWidth = window.innerWidth || root.clientWidth;
  var viewportHeight = window.innerHeight || root.clientHeight;
  return bounds.width > 0 && bounds.height > 0 && bounds.right > 0 && bounds.left < viewportWidth &&
   bounds.bottom > 0 && bounds.top < viewportHeight && window.getComputedStyle(layer).visibility !== "hidden";
 }

 function getPlanBeamInterval(state) {
  var layer = state.layer;
  var duration = getPlanBeamLayerDuration(layer);
  var speedBoost = parseFloat(window.getComputedStyle(layer).getPropertyValue("--beam-speed-boost")) || 1;
  var count = Math.max(1, state.beams.length);
  var flightDuration = duration / Math.max(1, speedBoost);
  return Math.max(16, (flightDuration / count) * (0.68 + Math.random() * 1.04) * 1000);
 }

 function getPlanBeamHeight(layer, beam) {
  var layerHeight = layer.clientHeight || layer.getBoundingClientRect().height;
  var beamHeight = beam.offsetHeight || parseFloat(window.getComputedStyle(beam).height) || 6;
  if (!layerHeight || layerHeight <= beamHeight) return (Math.random() * 90).toFixed(2) + "%";

  var maxTopPercent = ((layerHeight - beamHeight) / layerHeight) * 100;
  var shift = parseFloat(window.getComputedStyle(layer).getPropertyValue("--beam-y-shift")) || 0;
  var min = Math.max(0, -shift);
  var max = Math.max(min, maxTopPercent - shift);
  return (min + Math.random() * (max - min)).toFixed(2) + "%";
 }

 function pausePlanBeamLayer(state) {
  if (state.timer !== null) {
   window.clearTimeout(state.timer);
   state.timer = null;
  }
  state.waitingForBeam = false;
  state.running = false;
  state.activeBeams.forEach(function (beam) {
   beam.classList.add("is-beam-waiting");
  });
  state.activeBeams.length = 0;
  state.primeNextBeam = true;
  state.resumeStaggerPending = false;
 }

 function suspendPlanBeamLayer(state) {
  if (state.timer !== null) {
   window.clearTimeout(state.timer);
   state.timer = null;
  }
  state.waitingForBeam = false;
  state.running = false;
  state.primeNextBeam = true;
  state.resumeStaggerPending = true;
 }

 function schedulePlanBeam(state, delay) {
  if (!state.running || state.timer !== null) return;
  var startDelay = Math.max(0, delay);
  if (state.resumeStaggerPending) {
   var now = window.performance.now();
   var scheduledAt = Math.max(now + startDelay, planBeamResumeNextAt);
   startDelay = scheduledAt - now;
   planBeamResumeNextAt = scheduledAt + planBeamResumeGap;
   state.resumeStaggerPending = false;
  }

  var startBeam = function () {
   state.timer = null;
   if (!state.running || !canRunPlanBeamLayer(state)) {
    syncPlanBeamLayer(state);
    return;
   }

   var available = state.beams.filter(function (beam) {
    return state.activeBeams.indexOf(beam) === -1;
   });
   if (!available.length) {
    state.waitingForBeam = true;
    return;
   }

   var beam = available[Math.floor(Math.random() * available.length)];
   var beamIndex = state.beams.indexOf(beam);
   var speedFactor = planBeamSpeedFactors[beamIndex % planBeamSpeedFactors.length] || 1;
   var variance = 0.97 + Math.random() * 0.06;
   var rate = parseFloat(window.getComputedStyle(state.layer).getPropertyValue("--beam-speed-boost")) || 1;
   var beamDuration = getPlanBeamLayerDuration(state.layer) * speedFactor * variance / Math.max(1, rate);

   beam.style.setProperty("--beam-y", getPlanBeamHeight(state.layer, beam));
   beam.style.setProperty("--beam-duration", beamDuration.toFixed(3) + "s");
   if (state.primeNextBeam) {
    var progress = 0.42 + (beamIndex % 3) * 0.04;
    beam.style.animationDelay = "-" + (beamDuration * progress).toFixed(3) + "s";
    state.primeNextBeam = false;
   } else {
    beam.style.animationDelay = "0s";
   }
   state.activeBeams.push(beam);
   beam.classList.remove("is-beam-waiting");
   schedulePlanBeam(state, getPlanBeamInterval(state));
  };

  if (startDelay === 0) {
   startBeam();
   return;
  }
  state.timer = window.setTimeout(startBeam, startDelay);
 }

 function syncPlanBeamLayer(state, delayOverride) {
  var shouldRun = canRunPlanBeamLayer(state);
  if (!shouldRun) {
   if (document.visibilityState === "hidden") {
    suspendPlanBeamLayer(state);
   } else if (state.running) {
    pausePlanBeamLayer(state);
   }
   return;
  }
  if (state.running) return;
  state.running = true;
  var delay = typeof delayOverride === "number"
   ? delayOverride
   : state.primeNextBeam ? 0 : Math.random() * Math.min(140, getPlanBeamInterval(state));
  schedulePlanBeam(state, delay);
 }

 function registerPlanBeamLayer(layer) {
  if (planBeamLayerStates.has(layer)) return;
  var beams = Array.prototype.slice.call(layer.querySelectorAll(".hb-plan__beam"));
  if (!beams.length) return;

  var state = {
   layer: layer,
   beams: beams,
   activeBeams: [],
   timer: null,
   running: false,
   waitingForBeam: false,
   isIntersecting: !planBeamIntersectionObserver || isPlanBeamLayerInViewport(layer),
   primeNextBeam: true,
   resumeStaggerPending: planBeamBootstrapping,
   onAnimationEnd: null
  };
  state.onAnimationEnd = function (event) {
   if (event.animationName !== "hb-plan-beam-flow") return;
   var index = state.activeBeams.indexOf(event.target);
   if (index === -1) return;
   state.activeBeams.splice(index, 1);
   event.target.classList.add("is-beam-waiting");
   if (state.waitingForBeam && state.running && canRunPlanBeamLayer(state)) {
    state.waitingForBeam = false;
    schedulePlanBeam(state, Math.random() * Math.min(36, getPlanBeamInterval(state) * 0.12));
   }
  };

  planBeamLayerStates.set(layer, state);
  planBeamSchedulers.push(state);
  layer.classList.add("is-beam-managed");
  beams.forEach(function (beam) {
   beam.classList.add("is-beam-waiting");
  });
  layer.addEventListener("animationend", state.onAnimationEnd);
  if (planBeamIntersectionObserver) planBeamIntersectionObserver.observe(layer);
  syncPlanBeamLayer(state);
 }

 function visitPlanBeamLayers(node, callback) {
  if (!node || node.nodeType !== 1) return;
  if (node.matches && node.matches(".hb-plan__beams")) callback(node);
  if (!node.querySelectorAll) return;
  Array.prototype.forEach.call(node.querySelectorAll(".hb-plan__beams"), callback);
 }

 function removePlanBeamLayer(layer) {
  var state = planBeamLayerStates.get(layer);
  if (!state) return;
  pausePlanBeamLayer(state);
  layer.removeEventListener("animationend", state.onAnimationEnd);
  if (planBeamIntersectionObserver) planBeamIntersectionObserver.unobserve(layer);
  planBeamLayerStates.delete(layer);
  var index = planBeamSchedulers.indexOf(state);
  if (index !== -1) planBeamSchedulers.splice(index, 1);
 }

 function randomizePlanBeams() {
  if ("IntersectionObserver" in window) {
   planBeamIntersectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
     var state = planBeamLayerStates.get(entry.target);
     if (!state) return;
     var wasIntersecting = state.isIntersecting;
     state.isIntersecting = entry.isIntersecting && entry.intersectionRatio > 0;
     if (state.isIntersecting && !wasIntersecting && !state.activeBeams.length) {
      state.primeNextBeam = true;
     }
     syncPlanBeamLayer(state);
    });
   }, { threshold: 0.01 });
  }

  if ("MutationObserver" in window && document.body) {
   planBeamMutationObserver = new MutationObserver(function (records) {
    records.forEach(function (record) {
     if (record.type === "attributes") {
      planBeamSchedulers.slice().forEach(function (state) {
       if (record.attributeName === "aria-hidden" && record.target.contains(state.layer)) {
        var wasIntersecting = state.isIntersecting;
        state.isIntersecting = isPlanBeamLayerInViewport(state.layer);
        if (state.isIntersecting && !wasIntersecting && !state.activeBeams.length) {
         state.primeNextBeam = true;
        }
       }
       syncPlanBeamLayer(state);
      });
      return;
     }
     Array.prototype.forEach.call(record.removedNodes, function (node) {
      visitPlanBeamLayers(node, function (layer) {
       if (!layer.isConnected) removePlanBeamLayer(layer);
      });
     });
     Array.prototype.forEach.call(record.addedNodes, function (node) {
      visitPlanBeamLayers(node, registerPlanBeamLayer);
     });
    });
   });
   planBeamMutationObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["inert", "aria-hidden"]
   });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".hb-plan__beams"), registerPlanBeamLayer);
  planBeamBootstrapping = false;
  document.addEventListener("visibilitychange", function () {
   if (document.visibilityState === "hidden") {
    planBeamResumeNextAt = window.performance.now();
    planBeamSchedulers.slice().forEach(suspendPlanBeamLayer);
    return;
   }
   planBeamSchedulers.slice().forEach(function (state) {
    state.isIntersecting = isPlanBeamLayerInViewport(state.layer);
    syncPlanBeamLayer(state);
   });
  });
  var onMotionPreferenceChange = function () {
   planBeamSchedulers.slice().forEach(syncPlanBeamLayer);
  };
  if (reducedMotionMedia.addEventListener) {
   reducedMotionMedia.addEventListener("change", onMotionPreferenceChange);
  } else if (reducedMotionMedia.addListener) {
   reducedMotionMedia.addListener(onMotionPreferenceChange);
  }
 }

 randomizePlanBeams();

 function getTimeGreeting() {
  var hour = new Date().getHours();

  if (hour >= 5 && hour < 12) {
   return "Bom dia";
  }

  if (hour >= 12 && hour < 18) {
   return "Boa tarde";
  }

  return "Boa noite";
 }

 function setupProofCounters() {
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-js-count-to]"));
  var proofStrip = document.querySelector("[data-js-proof]");

  if (!counters.length || !proofStrip) {
   return;
  }

  var duration = 3000;
  var hasStarted = false;

  if (window.matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)").matches) {
   proofStrip.classList.add("is-proof-counter-ready");
   return;
  }

  function formatValue(value) {
   return Math.round(value).toLocaleString("pt-BR");
  }

  function renderValue(counter, value) {
   counter.textContent = formatValue(value);
  }

  function renderFinalValues() {
   counters.forEach(function (counter) {
    var target = Number(counter.getAttribute("data-js-count-to"));
    if (isFinite(target)) {
     renderValue(counter, target);
    }
   });
  }

  function animateCounters() {
   if (hasStarted) {
    return;
   }

   hasStarted = true;

   if (reducedMotionMedia.matches) {
    renderFinalValues();
    proofStrip.classList.add("is-proof-counter-ready");
    return;
   }

   counters.forEach(function (counter) {
    renderValue(counter, 0);
   });
   proofStrip.classList.add("is-proof-counter-ready");

   var startTime = null;

   function renderFrame(timestamp) {
    if (startTime === null) {
     startTime = timestamp;
    }

    var progress = Math.min(1, (timestamp - startTime) / duration);
    var easedProgress = 1 - Math.pow(1 - progress, 3);

    counters.forEach(function (counter) {
     var target = Number(counter.getAttribute("data-js-count-to"));
     if (isFinite(target)) {
      renderValue(counter, target * easedProgress);
     }
    });

    if (progress < 1) {
     window.requestAnimationFrame(renderFrame);
    } else {
     renderFinalValues();
    }
   }

   window.requestAnimationFrame(renderFrame);
  }

  if (reducedMotionMedia.matches || !("IntersectionObserver" in window)) {
   animateCounters();
   return;
  }

  var visibilityObserver = new IntersectionObserver(function (entries, observer) {
   var isVisible = entries.some(function (entry) {
    return entry.isIntersecting;
   });

   if (isVisible) {
    observer.disconnect();
    animateCounters();
   }
  }, {
   rootMargin: "0px 0px -10% 0px",
   threshold: 0.15
  });

  visibilityObserver.observe(proofStrip);
 }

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
 setupProofCounters();

 if (menu && !menu.querySelector(".mobile-menu-actions")) {
  var mobileMenuActions = document.createElement("div");
  mobileMenuActions.className = "mobile-menu-actions";

  var mobileClientButton = document.createElement("a");
  mobileClientButton.className = "mobile-client-menu-btn";
  mobileClientButton.href = "https://central.hbnets.com.br/central_assinante_web/login";
  mobileClientButton.target = "_blank";
  mobileClientButton.rel = "noopener noreferrer";
  mobileClientButton.setAttribute("aria-label", "Acessar Área do cliente");
  mobileClientButton.innerHTML = [
   '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path></svg>',
   '<span>Área do cliente</span>'
  ].join("");

  var mobileSignupButton = document.createElement("a");
  mobileSignupButton.className = "mobile-signup-menu-btn";
  mobileSignupButton.href = getCombosHref();
  mobileSignupButton.setAttribute("aria-label", "Ver combos promocionais da HBnets");
  mobileSignupButton.innerHTML = [
   '<svg class="wifi-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.07 2.93 1 9Zm8 8 3 3 3-3c-1.66-1.66-4.34-1.66-6 0Zm-4-4 2 2c2.76-2.76 7.24-2.76 10 0l2-2c-3.86-3.86-10.14-3.86-14 0Z"></path></svg>',
   '<span>Ver planos de internet</span>'
  ].join("");

  mobileMenuActions.appendChild(mobileClientButton);
  mobileMenuActions.appendChild(mobileSignupButton);
  menu.insertBefore(mobileMenuActions, menu.firstChild);
 }

 function isMobileDevice() {
  return window.matchMedia("(max-width: 767px)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 }

 function openHbnetInstagram() {
  if (!isMobileDevice()) {
   window.open(instagramProfileUrl, "_blank", "noopener,noreferrer");
   return;
  }

  var fallbackTimer = null;
  var appOpened = false;
  var cancelFallback = function () {
   appOpened = true;
   if (fallbackTimer !== null) {
    window.clearTimeout(fallbackTimer);
   }
   document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
  var handleVisibilityChange = function () {
   if (document.visibilityState === "hidden") {
    cancelFallback();
   }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.location.href = instagramAppUrl;
  fallbackTimer = window.setTimeout(function () {
   if (!appOpened && document.visibilityState !== "hidden") {
    window.location.assign(instagramProfileUrl);
   }
   cancelFallback();
  }, 700);
 }

 function setupInstagramAppLinks() {
  var instagramLinks = Array.prototype.slice.call(document.querySelectorAll('a[href^="https://www.instagram.com/hbnetsoficial"]'));

  instagramLinks.forEach(function (link) {
   link.addEventListener("click", function (event) {
    if (!isMobileDevice()) {
     return;
    }

    event.preventDefault();
    openHbnetInstagram();
   });
  });
 }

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

 function normalizeSearchText(value) {
  return String(value || "")
   .normalize("NFD")
   .replace(/[\u0300-\u036f]/g, "")
   .toLowerCase()
   .trim();
 }

 function escapeHTML(str) {
  return String(str || "")
   .replace(/&/g, "&amp;")
   .replace(/</g, "&lt;")
   .replace(/>/g, "&gt;")
   .replace(/"/g, "&quot;")
   .replace(/'/g, "&#039;");
 }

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

 // Endereços internos sempre a partir da raiz do site ("/central-de-ajuda/"), em qualquer página.
 // Antes eram relativos e quebravam nas páginas de TV e streaming, que ficam duas pastas abaixo.
 function getSitePath(path) {
  return ("/" + String(path || "").replace(/^\/+/, "")).replace(/(^|\/)index\.html(?=$|[?#])/, "$1");
 }

 function getCombosHref() {
  return document.getElementById("combos") ? "#combos" : "/#combos";
 }

 var plansNavigationStorageKey = "hb-plans-confetti-navigation";
 var plansNavigationStorageMaxAge = 15000;

 function rememberPlansNavigation() {
  try {
   window.sessionStorage.setItem(plansNavigationStorageKey, String(Date.now()));
  } catch (error) {
   // A navegação normal continua funcionando mesmo se o armazenamento estiver indisponível.
  }
 }

 function consumePlansNavigation() {
  try {
   var timestamp = Number(window.sessionStorage.getItem(plansNavigationStorageKey));
   window.sessionStorage.removeItem(plansNavigationStorageKey);
   return Number.isFinite(timestamp) && Date.now() - timestamp <= plansNavigationStorageMaxAge;
  } catch (error) {
   return false;
  }
 }

 function isPrimaryPlansNavigationClick(event, link) {
  return (!event.button || event.button === 0)
   && !event.metaKey
   && !event.ctrlKey
   && !event.shiftKey
   && !event.altKey
   && !link.hasAttribute("download")
   && (!link.target || link.target === "_self");
 }

 function isCombosDestinationLink(link) {
  if (!(link instanceof HTMLAnchorElement)) {
   return false;
  }

  var href = link.getAttribute("href");
  if (!href) {
   return false;
  }

  try {
   var linkUrl = new URL(href, window.location.href);
   return linkUrl.origin === window.location.origin && linkUrl.hash === "#combos";
  } catch (error) {
   return false;
  }
 }

 function isHomePagePath(pathname) {
  var normalizedPath = String(pathname || "/").replace(/\/+$/, "") || "/";
  return normalizedPath === "/" || normalizedPath === "/index.html";
 }

 function isSameDocumentCombosLink(link) {
  if (!isCombosDestinationLink(link) || !document.getElementById("combos")) {
   return false;
  }

  try {
   var linkUrl = new URL(link.getAttribute("href"), window.location.href);
   var currentPath = window.location.pathname;
   var samePath = linkUrl.pathname === currentPath || (isHomePagePath(linkUrl.pathname) && isHomePagePath(currentPath));
   return samePath;
  } catch (error) {
   return false;
  }
 }

 function getCombosScrollTop() {
  var combos = document.getElementById("combos");
  if (!combos) {
   return null;
  }

  var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
  var pageOffset = window.pageYOffset || document.documentElement.scrollTop || 0;
  var headerHeight = parseFloat(window.getComputedStyle(root).getPropertyValue("--site-header-height")) || 0;
  var heading = combos.querySelector(".hb-plans-header");
  var target = heading || combos;
  var targetTop = target.getBoundingClientRect().top + pageOffset - headerHeight;

  var maximumScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);
  return Math.max(0, Math.min(maximumScroll, Math.round(targetTop)));
 }

 function waitForCombosArrival(callback) {
  var combos = document.getElementById("combos");
  if (!combos || typeof callback !== "function") {
   return;
  }

  var target = combos.querySelector(".hb-plans-header") || combos;
  var startedAt = window.performance && typeof window.performance.now === "function"
   ? window.performance.now()
   : Date.now();

  function isTargetVisible() {
   var targetBox = target.getBoundingClientRect();
   var viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
   return targetBox.height > 0 && targetBox.top >= -12 && targetBox.bottom <= viewportHeight + 12;
  }

  function checkArrival() {
   var now = window.performance && typeof window.performance.now === "function"
    ? window.performance.now()
    : Date.now();
   if (isTargetVisible()) {
    callback();
    return;
   }
   if (now - startedAt >= 3000) {
    return;
   }
   window.requestAnimationFrame(checkArrival);
  }

  window.requestAnimationFrame(checkArrival);
 }

 function notifyPlansArrived() {
  window.dispatchEvent(new CustomEvent("hb:plans-arrived"));
 }

 function scrollToCombos(options) {
  var targetTop = getCombosScrollTop();
  if (targetTop === null) {
   return false;
  }

  options = options || {};
  if (options.updateHash && window.location.hash !== "#combos") {
   window.history.pushState(null, "", "#combos");
  }

  window.scrollTo({
   top: targetTop,
   behavior: options.behavior || (reducedMotionMedia.matches ? "auto" : "smooth")
  });
  if (typeof options.onArrive === "function") {
   waitForCombosArrival(options.onArrive);
  }
  return true;
 }

 function waitForPlanLayout(callback) {
  // The plan markup is already available; unrelated images must not delay arrival.
  window.requestAnimationFrame(callback);
 }

 function positionCombosFromHash(wasNavigationRequested) {
  if (window.location.hash !== "#combos") {
   return;
  }

  waitForPlanLayout(function () {
   window.requestAnimationFrame(function () {
    if (window.location.hash === "#combos") {
     scrollToCombos({
      behavior: "auto",
      onArrive: wasNavigationRequested ? notifyPlansArrived : null
     });
    }
   });
  });
 }

 function initComboScrollLinks() {
  document.addEventListener("click", function (event) {
   var link = event.target instanceof Element ? event.target.closest("a[href]") : null;
   if (!link || event.defaultPrevented || !isCombosDestinationLink(link) || !isPrimaryPlansNavigationClick(event, link)) {
    return;
   }

   if (!isSameDocumentCombosLink(link)) {
    rememberPlansNavigation();
    return;
   }

   event.preventDefault();
   var searchWasOpen = root.classList.contains("header-search-open");
   if (searchWasOpen) {
    closeHeaderSearch();
   }
   closeMobileMenu(false, false);

   var scroll = function () {
    scrollToCombos({
     updateHash: true,
     onArrive: notifyPlansArrived
    });
   };
   if (searchWasOpen && !reducedMotionMedia.matches) {
    window.setTimeout(scroll, 180);
   } else {
    scroll();
   }
  });

  if (window.location.hash === "#combos") {
   positionCombosFromHash(consumePlansNavigation());
  }

  window.addEventListener("hashchange", function () {
   positionCombosFromHash(false);
  });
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

 function updateHeaderSearchScrollbar() {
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

 function updateHeaderSearchResults() {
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

 // Botão "Preferências de cookies" do rodapé: reabre a janela de escolha do aviso de cookies.
 document.addEventListener("click", function (event) {
  var trigger = event.target && event.target.closest ? event.target.closest("[data-cookie-preferences]") : null;
  if (!trigger || typeof window.hbOpenCookiePreferences !== "function") {
   return;
  }
  event.preventDefault();
  window.hbOpenCookiePreferences();
 });

 var mobileMenuScrollPosition = 0;
 var isMobileMenuScrollLocked = false;

 function lockMobileMenuScroll() {
  if (isMobileMenuScrollLocked) return;

  mobileMenuScrollPosition = Math.max(0, window.scrollY || window.pageYOffset || 0);
  isMobileMenuScrollLocked = true;
 }

 function unlockMobileMenuScroll() {
  if (!isMobileMenuScrollLocked) return;

  var restorePosition = mobileMenuScrollPosition;
  var previousScrollBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  isMobileMenuScrollLocked = false;
  window.scrollTo(0, restorePosition);
  root.style.scrollBehavior = previousScrollBehavior;
 }

 function setMenuTriggerState(isOpen) {
  if (!menuButton) {
   return;
  }

  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");

  var accessibleLabel = menuButton.querySelector(".sr-only");
  if (accessibleLabel) {
   accessibleLabel.textContent = isOpen ? "Fechar menu" : "Abrir menu";
  }
 }

 function setMobileSearchTriggerState(isSearchOpen) {
  if (!menuButton) {
   return;
  }

  if (!isSearchOpen) {
   menuButton.setAttribute("aria-controls", "primary-nav");
   setMenuTriggerState(menu ? menu.classList.contains("is-open") : false);
   return;
  }

  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Fechar busca");
  menuButton.setAttribute("aria-controls", "header-search-panel");

  var accessibleLabel = menuButton.querySelector(".sr-only");
  if (accessibleLabel) {
   accessibleLabel.textContent = "Fechar busca";
  }
 }

 function syncMobileMenuAccessibility(isOpen, restoreFocus) {
  if (!menu) {
   return;
  }

  if (!mobileNavigationMedia.matches) {
   menu.removeAttribute("aria-hidden");
   menu.removeAttribute("inert");
   return;
  }

  if (isOpen) {
   menu.setAttribute("aria-hidden", "false");
   menu.removeAttribute("inert");
   return;
  }

  if (menu.contains(document.activeElement) || restoreFocus) {
   menuButton.focus({ preventScroll: true });
  }

  menu.setAttribute("aria-hidden", "true");
  menu.setAttribute("inert", "");
 }

 function finishMobileMenuClose() {
  if (mobileMenuCloseTimer !== null) {
   window.clearTimeout(mobileMenuCloseTimer);
   mobileMenuCloseTimer = null;
  }

  if (menu) {
   menu.classList.remove("is-open");
  }
  root.classList.remove("header-menu-open", "header-menu-closing");
  setMenuTriggerState(false);
  syncMobileMenuAccessibility(false, false);
  unlockMobileMenuScroll();
 }

 function closeMobileMenu(animateClose, restoreFocus) {
  if (!menu) {
    return;
  }

  var isOpen = menu.classList.contains("is-open");
  setMenuTriggerState(false);
  syncMobileMenuAccessibility(false, Boolean(restoreFocus));

  if (!isOpen) {
   return;
  }

  if (!animateClose || reducedMotionMedia.matches) {
   finishMobileMenuClose();
   return;
  }

  root.classList.add("header-menu-closing");
  mobileMenuCloseTimer = window.setTimeout(finishMobileMenuClose, 160);
 }

 function syncMobileMenuViewport() {
  if (!menu || !menuButton) {
   return;
  }

  if (!mobileNavigationMedia.matches) {
   finishMobileMenuClose();
   return;
  }

  var isOpen = menu.classList.contains("is-open");
  if (root.classList.contains("header-search-open") && mobileHeaderMenuMedia.matches) {
   setMobileSearchTriggerState(true);
  } else {
   setMenuTriggerState(isOpen);
  }
  syncMobileMenuAccessibility(isOpen, false);
 }

 if (menuButton && menu) {
  menuButton.addEventListener("pointerdown", function () {
   menuButton.classList.add("is-pointer-activated");
  });

  menuButton.addEventListener("pointercancel", function () {
   menuButton.classList.remove("is-pointer-activated");
  });

  menuButton.addEventListener("click", function () {
   if (root.classList.contains("header-search-open")) {
    closeHeaderSearch();
    if (menuButton.classList.contains("is-pointer-activated")) {
     menuButton.blur();
     menuButton.classList.remove("is-pointer-activated");
    }
    return;
   }

   var isOpen = !menu.classList.contains("is-open");
   if (isOpen) {
    if (mobileMenuCloseTimer !== null) {
     window.clearTimeout(mobileMenuCloseTimer);
     mobileMenuCloseTimer = null;
    }
    root.classList.remove("header-menu-closing");
    lockMobileMenuScroll();
    if (header) {
     header.classList.remove("is-mobile-hidden");
    }
    root.classList.add("header-menu-open");
    menu.classList.add("is-open");
    setMenuTriggerState(true);
    syncMobileMenuAccessibility(true, false);
   } else {
    closeMobileMenu(true, false);
   }

   if (menuButton.classList.contains("is-pointer-activated")) {
    menuButton.blur();
    menuButton.classList.remove("is-pointer-activated");
   }
  });

 }

 document.addEventListener("keydown", function (event) {
  if (
   event.key === "Escape"
   && root.classList.contains("header-menu-open")
   && !root.classList.contains("header-search-open")
  ) {
   event.preventDefault();
   closeMobileMenu(true, true);
  }
 });

 if (typeof mobileNavigationMedia.addEventListener === "function") {
  mobileNavigationMedia.addEventListener("change", syncMobileMenuViewport);
 } else if (typeof mobileNavigationMedia.addListener === "function") {
  mobileNavigationMedia.addListener(syncMobileMenuViewport);
 }

 syncMobileMenuViewport();

 // Fechar menu ou busca ao clicar fora do header
 document.addEventListener("click", function (event) {
  if (header && !header.contains(event.target)) {
   if (root.classList.contains("header-search-open")) {
    closeHeaderSearch();
   }
   closeMobileMenu();
  }
 });

 var navLinks = menu ? Array.prototype.slice.call(menu.querySelectorAll(".nav-link")) : [];
 var desktopNavMedia = window.matchMedia("(min-width: 1024px)");
 var headerIndicatorTargets = navLinks.slice();

 function getDefaultHeaderIndicatorTarget() {
  var explicitlyActiveTarget = headerIndicatorTargets.find(function (target) {
   return target.classList.contains("active") || target.getAttribute("aria-current") === "page";
  });
  if (explicitlyActiveTarget) {
   return explicitlyActiveTarget;
  }

  var currentPath = window.location.pathname.replace(/index\.html$/i, "").replace(/\/+$/, "") || "/";
  var sectionHref = null;
  if (currentPath === "/tv-e-streaming" || currentPath.indexOf("/tv-e-streaming/") === 0) {
   sectionHref = "/tv-e-streaming/";
  } else if (["/quem-somos", "/trabalhe-conosco", "/redes-sociais"].indexOf(currentPath) >= 0) {
   sectionHref = "/quem-somos/";
  } else if (["/central-de-ajuda", "/aplicativo-hbnets"].indexOf(currentPath) >= 0) {
   sectionHref = "/central-de-ajuda/";
  } else if (["/formulario"].indexOf(currentPath) >= 0 || currentPath === "/") {
   sectionHref = "/#combos";
  }

  if (sectionHref) {
   var sectionTarget = headerIndicatorTargets.find(function (target) {
    // Compara o endereço já resolvido: na página inicial o link vira "#combos" na montagem.
    return target.pathname + target.hash === sectionHref;
   });
   if (sectionTarget) {
    return sectionTarget;
   }
  }

  // Páginas fora do menu (Política, Termos, 404) não marcam nenhum item: antes o primeiro, "Planos", aparecia como página atual.
  return null;
 }

 function setHeaderIndicator(target, scale) {
  if (root.classList.contains("header-search-open")) {
   if (headerShell) {
    headerShell.style.setProperty("--header-indicator-opacity", "0");
   }
   return;
  }

  if (!headerShell || !target || !desktopNavMedia.matches) {
   if (headerShell) {
    headerShell.style.setProperty("--header-indicator-opacity", "0");
   }
   return;
  }

  var shellBox = headerShell.getBoundingClientRect();
  var targetBox = target.getBoundingClientRect();
  var indicatorWidth = targetBox.width * scale;
  var indicatorX = targetBox.left - shellBox.left + ((targetBox.width - indicatorWidth) / 2);

  headerShell.style.setProperty("--header-indicator-x", indicatorX + "px");
  headerShell.style.setProperty("--header-indicator-w", indicatorWidth + "px");
  headerShell.style.setProperty("--header-indicator-opacity", "1");
 }

 function setDefaultHeaderIndicator() {
  setHeaderIndicator(getDefaultHeaderIndicatorTarget(), 1);
 }

 function getHeaderIndicatorTargetFromNode(node) {
  var target = node instanceof Element ? node : null;
  var navLink = target && target.closest ? target.closest(".nav-link") : null;
  if (navLink && headerShell && headerShell.contains(navLink)) {
   return navLink;
  }

  var sharedDropdown = target && target.closest ? target.closest(".nav-dropdown--shared") : null;
  if (!sharedDropdown || !sharedDropdown.classList.contains("is-open")) {
   return null;
  }

  var indicatorIndex = Number.parseInt(sharedDropdown.getAttribute("data-header-indicator-index"), 10);
  return Number.isInteger(indicatorIndex) ? headerIndicatorTargets[indicatorIndex] || null : null;
 }

 if (headerShell && headerIndicatorTargets.length) {
  headerIndicatorTargets.forEach(function (target) {
   target.addEventListener("mouseover", function () {
    setHeaderIndicator(target, 0.5);
   });

   target.addEventListener("mouseenter", function () {
    setHeaderIndicator(target, 0.5);
   });

   target.addEventListener("pointerenter", function () {
    setHeaderIndicator(target, 0.5);
   });

    target.addEventListener("focus", function () {
     setHeaderIndicator(target, 0.5);
    });

    target.addEventListener("pointerleave", function (event) {
     if (!event.relatedTarget || !target.contains(event.relatedTarget)) {
      var relatedIndicatorTarget = getHeaderIndicatorTargetFromNode(event.relatedTarget);
      if (relatedIndicatorTarget) {
       setHeaderIndicator(relatedIndicatorTarget, 0.5);
      } else {
       setDefaultHeaderIndicator();
      }
     }
    }, { passive: true });

    target.addEventListener("focusout", function (event) {
     if (!event.relatedTarget || !target.contains(event.relatedTarget)) {
      var relatedIndicatorTarget = getHeaderIndicatorTargetFromNode(event.relatedTarget);
      if (relatedIndicatorTarget) {
       setHeaderIndicator(relatedIndicatorTarget, 0.5);
      } else {
       setDefaultHeaderIndicator();
      }
     }
    });
   });

  headerShell.addEventListener("mousemove", function (event) {
   if (root.classList.contains("header-search-open")) {
    setDefaultHeaderIndicator();
    return;
   }

   var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
   if (indicatorTarget) {
    setHeaderIndicator(indicatorTarget, 0.5);
   } else {
    setDefaultHeaderIndicator();
   }
  });

  headerShell.addEventListener("pointerover", function (event) {
   var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
   if (indicatorTarget) {
    setHeaderIndicator(indicatorTarget, 0.5);
   }
  }, { passive: true });

  headerShell.addEventListener("focusin", function (event) {
   var indicatorTarget = getHeaderIndicatorTargetFromNode(event.target);
   if (indicatorTarget) {
    setHeaderIndicator(indicatorTarget, 0.5);
   }
  });

  document.addEventListener("mousemove", function (event) {
   if (!headerShell.contains(event.target)) {
    setDefaultHeaderIndicator();
   }
  });

   headerShell.addEventListener("mouseleave", setDefaultHeaderIndicator);
   headerShell.addEventListener("pointerleave", setDefaultHeaderIndicator, { passive: true });
  headerShell.addEventListener("focusout", function () {
   window.requestAnimationFrame(function () {
    if (!headerShell.contains(document.activeElement)) {
     setDefaultHeaderIndicator();
    }
   });
  });

  window.addEventListener("resize", function () {
   setDefaultHeaderIndicator();
  });
  setDefaultHeaderIndicator();
  window.requestAnimationFrame(function () {
   headerShell.classList.add("nav-indicator-ready");
   setDefaultHeaderIndicator();
  });
 }

 function setupDesktopNavDropdownMorphing() {
  if (!menu) {
   return;
  }

  var desktopHoverMedia = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  var navItems = Array.prototype.slice.call(menu.querySelectorAll(".nav-item")).filter(function (item) {
   return item.parentElement === menu && Array.prototype.some.call(item.children, function (child) {
    return child instanceof HTMLElement && child.classList.contains("nav-dropdown");
   });
  });
  var sharedDropdown = null;
  var activeItem = null;
  var closeTimer = null;
  var highlightedDropdownLink = null;
  var highlightIsActive = false;
  var highlightClearTimer = null;
  var lastHighlightDropdown = null;
  var highlightLeftAt = 0;

  if (!navItems.length) {
   return;
  }

  function reorderHbNetsDropdownLinks() {
   Array.prototype.forEach.call(menu.querySelectorAll(".nav-dropdown"), function (dropdown) {
    var addressLink = dropdown.querySelector('a[href*="resposta=endereco-hbnets"]');
    var aboutLink = dropdown.querySelector('a[href="/quem-somos/"]');
    var careerLink = dropdown.querySelector('a[href="/trabalhe-conosco/"]');
    var socialLink = dropdown.querySelector('a[href="/redes-sociais/"]');

    if (!addressLink || !aboutLink || !careerLink || !socialLink) {
     return;
    }

    [addressLink, aboutLink, careerLink, socialLink].forEach(function (link) {
     dropdown.appendChild(link);
    });

    var addressIcon = addressLink.querySelector(".nav-dropdown__icon");
    if (addressIcon && addressIcon !== addressLink.firstElementChild) {
     addressLink.insertBefore(addressIcon, addressLink.firstElementChild);
    }
   });
  }

  reorderHbNetsDropdownLinks();

  function cancelClose() {
   if (closeTimer !== null) {
    window.clearTimeout(closeTimer);
    closeTimer = null;
   }
  }

  function getSourceDropdown(item) {
   return Array.prototype.find.call(item.children, function (child) {
    return child instanceof HTMLElement && child.classList.contains("nav-dropdown");
   }) || null;
  }

  function ensureSharedDropdown() {
   if (sharedDropdown instanceof HTMLElement) {
    return sharedDropdown;
   }

   sharedDropdown = document.createElement("div");
   sharedDropdown.className = "nav-dropdown nav-dropdown--shared";
   sharedDropdown.setAttribute("aria-hidden", "true");
   menu.appendChild(sharedDropdown);
   sharedDropdown.addEventListener("pointerenter", cancelClose, { passive: true });
   sharedDropdown.addEventListener("pointerleave", function (event) {
    if (activeItem instanceof HTMLElement && event.relatedTarget && activeItem.contains(event.relatedTarget)) {
     return;
    }
    scheduleClose(event.relatedTarget);
   }, { passive: true });
   return sharedDropdown;
  }

  function isWithinDropdownZone(target) {
   if (!(target instanceof Node)) {
    return false;
   }

   return (activeItem instanceof HTMLElement && activeItem.contains(target))
    || (sharedDropdown instanceof HTMLElement && sharedDropdown.contains(target));
  }

  function scheduleClose(relatedTarget) {
   cancelClose();
   if (isWithinDropdownZone(relatedTarget)) {
    return;
   }

   closeTimer = window.setTimeout(function () {
    closeTimer = null;
    if (!isWithinDropdownZone(relatedTarget)) {
     closeSharedDropdown();
    }
   }, 80);
  }

  function measureDropdown(sourceDropdown) {
   var measurement = sourceDropdown.cloneNode(true);
   measurement.classList.add("nav-dropdown--shared", "is-open");
   measurement.classList.add("nav-dropdown--measurement");
   measurement.setAttribute("aria-hidden", "true");
   if (sourceDropdown.classList.contains("nav-dropdown--streaming")) {
    measurement.style.setProperty("min-width", window.getComputedStyle(sourceDropdown).minWidth, "important");
   }
   menu.appendChild(measurement);
   var rect = measurement.getBoundingClientRect();
   measurement.remove();
   return {
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height)
   };
  }

  function copyDropdownContent(sourceDropdown, targetDropdown) {
   lastHighlightDropdown = null;
   highlightLeftAt = 0;
   highlightedDropdownLink = null;
   highlightIsActive = false;
   targetDropdown.classList.remove("is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");

   while (targetDropdown.firstChild) {
    targetDropdown.removeChild(targetDropdown.firstChild);
   }

   Array.prototype.forEach.call(sourceDropdown.children, function (child) {
    targetDropdown.appendChild(child.cloneNode(true));
   });
  }

  function getDropdownLink(target) {
   var link = target && target.closest ? target.closest(".nav-dropdown > a") : null;
   if (!(link instanceof HTMLElement) || !menu.contains(link)) {
    return null;
   }
   return link;
  }

  function setDropdownHighlight(link) {
   if (!desktopHoverMedia.matches || !(link instanceof HTMLElement)) {
    return;
   }

   window.clearTimeout(highlightClearTimer);
   highlightClearTimer = null;
   var dropdown = link.parentElement;
   if (!(dropdown instanceof HTMLElement) || !dropdown.classList.contains("nav-dropdown")) {
    return;
   }

   if (link.matches('.streaming-menu-link--guide[href="/tv-e-streaming/"]')) {
    clearDropdownHighlight(dropdown);
    return;
   }

   var dropdownRect = dropdown.getBoundingClientRect();
   var linkRect = link.getBoundingClientRect();
   if (linkRect.width <= 0 || linkRect.height <= 0) {
    return;
   }

   var crossingGap = lastHighlightDropdown === dropdown && performance.now() - highlightLeftAt < 140;
   var appearInstantly = !highlightIsActive && !crossingGap;
   highlightedDropdownLink = link;
   if (appearInstantly) {
    dropdown.classList.add("is-nav-dropdown-highlight-appearing-instantly");
   } else {
    dropdown.classList.remove("is-nav-dropdown-highlight-appearing-instantly");
   }
   dropdown.style.setProperty("--nav-dropdown-highlight-x", (linkRect.left - dropdownRect.left).toFixed(1) + "px");
   dropdown.style.setProperty("--nav-dropdown-highlight-y", (linkRect.top - dropdownRect.top).toFixed(1) + "px");
   dropdown.style.setProperty("--nav-dropdown-highlight-w", linkRect.width.toFixed(1) + "px");
   dropdown.style.setProperty("--nav-dropdown-highlight-h", linkRect.height.toFixed(1) + "px");
   dropdown.classList.add("is-nav-dropdown-highlight-visible");
   if (appearInstantly) {
    void dropdown.offsetWidth;
    dropdown.classList.remove("is-nav-dropdown-highlight-appearing-instantly");
   }
   highlightIsActive = true;
  }

  function clearDropdownHighlight(dropdown) {
   if (!(dropdown instanceof HTMLElement)) {
    return;
   }

   if (highlightedDropdownLink && highlightedDropdownLink.parentElement !== dropdown) {
    return;
   }

   highlightedDropdownLink = null;
   lastHighlightDropdown = dropdown;
   highlightLeftAt = performance.now();
   highlightIsActive = false;
   dropdown.classList.remove("is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");
  }

  function setSharedGeometry(item, size) {
   var menuRect = menu.getBoundingClientRect();
   var itemRect = item.getBoundingClientRect();
   var viewportWidth = document.documentElement.clientWidth || window.innerWidth;
   var viewportPadding = 12;
   var desiredLeft = itemRect.left - menuRect.left + ((itemRect.width - size.width) / 2);
   var minimumLeft = viewportPadding - menuRect.left;
   var maximumLeft = viewportWidth - viewportPadding - menuRect.left - size.width;
   var left = Math.max(minimumLeft, Math.min(maximumLeft, desiredLeft));

   sharedDropdown.style.setProperty("--nav-dropdown-x", left.toFixed(1) + "px");
   sharedDropdown.style.setProperty("--nav-dropdown-width", size.width + "px");
   sharedDropdown.style.setProperty("--nav-dropdown-height", size.height + "px");
  }

  function openFor(item) {
   if (!desktopHoverMedia.matches) {
    return;
   }

   var sourceDropdown = getSourceDropdown(item);
   if (!(sourceDropdown instanceof HTMLElement)) {
    return;
   }

   var targetDropdown = ensureSharedDropdown();
   cancelClose();
   var isAlreadyOpen = targetDropdown.classList.contains("is-open");
   if (!isAlreadyOpen) {
    targetDropdown.classList.add("is-position-resetting");
   }
   targetDropdown.hidden = false;
   targetDropdown.classList.remove("is-closing");

   if (activeItem === item && isAlreadyOpen) {
    return;
   }

   var isSwitching = isAlreadyOpen && activeItem instanceof HTMLElement && activeItem !== item;
   var previousIndex = activeItem instanceof HTMLElement ? navItems.indexOf(activeItem) : -1;
   var nextIndex = navItems.indexOf(item);
   var slideOffset = nextIndex < previousIndex ? -18 : 18;

   activeItem = item;
   menu.classList.add("is-nav-dropdown-morphing");
   var nextSize = measureDropdown(sourceDropdown);
   copyDropdownContent(sourceDropdown, targetDropdown);
   setSharedGeometry(item, nextSize);
   if (!isAlreadyOpen) {
    void targetDropdown.offsetWidth;
    targetDropdown.classList.remove("is-position-resetting");
   }
   var indicatorTarget = item.querySelector(".nav-link");
   var indicatorIndex = headerIndicatorTargets.indexOf(indicatorTarget);
   if (indicatorIndex >= 0) {
    targetDropdown.setAttribute("data-header-indicator-index", String(indicatorIndex));
   } else {
    targetDropdown.removeAttribute("data-header-indicator-index");
   }
   targetDropdown.setAttribute("aria-hidden", "false");
   targetDropdown.style.setProperty("--nav-dropdown-slide-x", slideOffset + "px");
   targetDropdown.classList.toggle("is-switching", isSwitching);
   targetDropdown.classList.remove("is-changing");
   void targetDropdown.offsetWidth;
   targetDropdown.classList.add("is-changing");

   if (targetDropdown.classList.contains("is-open")) {
    return;
   }

   window.requestAnimationFrame(function () {
    if (activeItem === item && desktopHoverMedia.matches) {
     targetDropdown.classList.add("is-open");
    }
   });
  }

  function closeSharedDropdown() {
   cancelClose();
   activeItem = null;
   highlightedDropdownLink = null;
   highlightIsActive = false;

   if (!(sharedDropdown instanceof HTMLElement)) {
    menu.classList.remove("is-nav-dropdown-morphing");
    return;
   }

   sharedDropdown.classList.add("is-closing");
   sharedDropdown.classList.remove("is-open", "is-changing", "is-switching", "is-nav-dropdown-highlight-visible", "is-nav-dropdown-highlight-appearing-instantly");
   sharedDropdown.setAttribute("aria-hidden", "true");
   closeTimer = window.setTimeout(function () {
    if (activeItem === null) {
     sharedDropdown.classList.remove("is-closing");
     sharedDropdown.hidden = true;
     menu.classList.remove("is-nav-dropdown-morphing");
    }
    closeTimer = null;
   }, 300);
  }

  function resetForViewport() {
   cancelClose();
   activeItem = null;
   highlightIsActive = false;
   menu.classList.remove("is-nav-dropdown-morphing");
   if (sharedDropdown instanceof HTMLElement) {
    sharedDropdown.remove();
    sharedDropdown = null;
   }
  }

  navItems.forEach(function (item) {
   item.addEventListener("pointerenter", function () {
    openFor(item);
   }, { passive: true });
   item.addEventListener("pointerleave", function (event) {
    if (activeItem === item) {
     scheduleClose(event.relatedTarget);
    }
   }, { passive: true });
  });

  menu.addEventListener("pointerover", function (event) {
   var link = getDropdownLink(event.target);
   if (link && (!highlightIsActive || highlightedDropdownLink !== link)) {
    setDropdownHighlight(link);
   }
  });

  menu.addEventListener("pointerout", function (event) {
   var link = getDropdownLink(event.target);
   if (!link) {
    return;
   }

   var dropdown = link.parentElement;
   var nextLink = getDropdownLink(event.relatedTarget);
   if (nextLink && nextLink.parentElement === dropdown) {
    return;
   }
   window.clearTimeout(highlightClearTimer);
   highlightClearTimer = window.setTimeout(function () { clearDropdownHighlight(dropdown); }, 120);
  });

  menu.addEventListener("focusin", function (event) {
   var link = getDropdownLink(event.target);
   if (link) {
    setDropdownHighlight(link);
   }
  });

  menu.addEventListener("focusout", function (event) {
   var link = getDropdownLink(event.target);
   if (!link) {
    return;
   }

   var dropdown = link.parentElement;
   var nextLink = getDropdownLink(event.relatedTarget);
   if (nextLink && nextLink.parentElement === dropdown) {
    return;
   }
   if (event.relatedTarget && dropdown.contains(event.relatedTarget)) {
    return;
   }
   clearDropdownHighlight(dropdown);
  });

  window.addEventListener("resize", function () {
   if (highlightedDropdownLink && highlightedDropdownLink.isConnected) {
    setDropdownHighlight(highlightedDropdownLink);
   }
  });

  menu.addEventListener("pointerleave", closeSharedDropdown, { passive: true });
  menu.addEventListener("pointerleave", function () {
   lastHighlightDropdown = null;
   highlightLeftAt = 0;
  }, { passive: true });

  document.addEventListener("pointerdown", function (event) {
   if (!desktopHoverMedia.matches) {
    return;
   }

   var target = event.target instanceof Element ? event.target : null;
   var interactiveTarget = target ? target.closest(".nav-item, .nav-dropdown--shared") : null;
   if (interactiveTarget && menu.contains(interactiveTarget)) {
    return;
   }
   closeSharedDropdown();
  });

  if (typeof desktopHoverMedia.addEventListener === "function") {
   desktopHoverMedia.addEventListener("change", function (event) {
    if (!event.matches) {
     resetForViewport();
    }
   });
  } else if (typeof desktopHoverMedia.addListener === "function") {
   desktopHoverMedia.addListener(function (event) {
    if (!event.matches) {
     resetForViewport();
    }
   });
  }
 }

 setupDesktopNavDropdownMorphing();

 function syncMobileHeaderSearchViewport() {
  if (!mobileHeaderSearchMedia.matches || !root.classList.contains("header-search-open")) {
   root.style.removeProperty("--header-search-viewport-height");
   return;
  }

  var viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  if (viewportHeight > 0) {
   root.style.setProperty("--header-search-viewport-height", Math.round(viewportHeight) + "px");
  }
  window.requestAnimationFrame(updateHeaderSearchScrollbar);
 }

 function pauseHeaderSearchAnimationBatch() {
  headerSearchAnimationPauseFrame = null;

  headerSearchAnimationPauseQueue.splice(0, 6).forEach(function (animation) {
   if (animation.playState !== "running") {
    return;
   }

   try {
    animation.pause();
    headerSearchPausedAnimations.push(animation);
   } catch (error) {
    // Algumas animações já podem ter terminado entre a leitura e a pausa.
   }
  });

  if (headerSearchAnimationPauseQueue.length) {
   headerSearchAnimationPauseFrame = window.requestAnimationFrame(pauseHeaderSearchAnimationBatch);
  }
 }

 function pauseHeaderSearchBackgroundAnimations() {
  if (!header || typeof document.getAnimations !== "function") {
   return;
  }

  document.getAnimations().forEach(function (animation) {
   var target = animation.effect && animation.effect.target;
   if (
    !target
    || header.contains(target)
    || animation.playState !== "running"
    || headerSearchPausedAnimations.indexOf(animation) !== -1
    || headerSearchAnimationPauseQueue.indexOf(animation) !== -1
   ) {
    return;
   }

   headerSearchAnimationPauseQueue.push(animation);
  });

  if (headerSearchAnimationPauseFrame === null && headerSearchAnimationPauseQueue.length) {
   pauseHeaderSearchAnimationBatch();
  }
 }

 function resumeHeaderSearchBackgroundAnimations() {
  if (headerSearchAnimationPauseFrame !== null) {
   window.cancelAnimationFrame(headerSearchAnimationPauseFrame);
   headerSearchAnimationPauseFrame = null;
  }
  headerSearchAnimationPauseQueue.length = 0;

  var animations = headerSearchPausedAnimations.slice();
  headerSearchPausedAnimations.length = 0;

  animations.forEach(function (animation) {
   var target = animation.effect && animation.effect.target;
   if (!target || target.isConnected === false || animation.playState !== "paused") {
    return;
   }

   try {
    animation.play();
   } catch (error) {
    // Ignora animações removidas enquanto a busca estava aberta.
   }
  });
 }

function openHeaderSearch() {
  if (!searchButton) {
   return;
  }

  if (headerSearchCloseTimer !== null) {
   window.clearTimeout(headerSearchCloseTimer);
   headerSearchCloseTimer = null;
  }
  pauseHeaderSearchBackgroundAnimations();
  root.classList.remove("header-search-no-transition");
  root.classList.remove("header-search-closing");
  root.classList.add("header-search-open");
  document.dispatchEvent(new CustomEvent("hbnets:header-search-change", {
   detail: { open: true }
  }));
  syncMobileHeaderSearchViewport();
  closeMobileMenu(false, false);
  if (mobileHeaderMenuMedia.matches) {
   setMobileSearchTriggerState(true);
  }
  searchButton.setAttribute("aria-expanded", "true");
  searchButton.setAttribute("aria-label", "Buscar");
  if (searchPanel) {
   searchPanel.removeAttribute("inert");
   searchPanel.setAttribute("aria-hidden", "false");
  }
  syncSearchClearButton();
  window.requestAnimationFrame(function () {
   pauseHeaderSearchBackgroundAnimations();
   setDefaultHeaderIndicator();
   if (mobileHeaderSearchMedia.matches) {
    updateHeaderSearchScrollbar();
   }
  });

  if (!mobileHeaderSearchMedia.matches) {
   window.setTimeout(updateHeaderSearchScrollbar, 280);
  }

  window.setTimeout(function () {
   if (!root.classList.contains("header-search-open") || root.classList.contains("header-search-closing")) {
    return;
   }

   if (searchInput && !mobileHeaderSearchMedia.matches) {
    searchInput.focus({ preventScroll: true });
   } else if (searchInput) {
    searchInput.blur();
   }
  }, 140);

  window.setTimeout(function () {
   setDefaultHeaderIndicator();
 }, 190);
}

function performCloseHeaderSearch() {
  if (!root.classList.contains("header-search-open") || root.classList.contains("header-search-closing")) {
   return;
  }

  root.classList.add("header-search-closing");
  document.dispatchEvent(new CustomEvent("hbnets:header-search-change", {
   detail: { open: false }
  }));
  if (searchPanel && searchPanel.contains(document.activeElement)) {
   searchButton.focus({ preventScroll: true });
  }
  if (searchPanel) {
   searchPanel.setAttribute("aria-hidden", "true");
   searchPanel.setAttribute("inert", "");
  }
  searchButton.setAttribute("aria-expanded", "false");
  searchButton.setAttribute("aria-label", "Abrir busca");
  setMobileSearchTriggerState(false);
  syncSearchClearButton();

  var closeDelay = reducedMotionMedia.matches ? 0 : 160;
  headerSearchCloseTimer = window.setTimeout(function () {
   headerSearchCloseTimer = null;
   root.classList.remove("header-search-open", "header-search-closing");
   root.style.removeProperty("--header-search-viewport-height");
   resetHeaderSearchValue();
   setDefaultHeaderIndicator();
   resumeHeaderSearchBackgroundAnimations();
  }, closeDelay);
 }

 window.addEventListener("resize", syncMobileHeaderSearchViewport, { passive: true });
 if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncMobileHeaderSearchViewport, { passive: true });
 }

 function resetHeaderSearchValue() {
  if (!searchInput) {
   return;
  }

  searchInput.value = "";
  syncSearchClearButton();
  updateHeaderSearchResults();
 }

 function closeHeaderSearch() {
  if (!searchButton) {
   return;
  }

  performCloseHeaderSearch();
 }

 function syncSearchClearButton() {
  if (!searchInput || !searchClearButton) {
   return;
  }

  var hasValue = Boolean(normalizeSearchText(searchInput.value || ""));
  var canClearSearch = root.classList.contains("header-search-open") && hasValue;
  if (searchForm) {
   searchForm.classList.toggle("has-value", hasValue);
  }
  searchClearButton.classList.toggle("is-visible", canClearSearch);
 searchClearButton.disabled = !canClearSearch;
  // Fechada, a busca fica invisível: o campo e o "Fechar busca" saem da ordem do teclado
  // (o botão "Abrir busca" continua lá para abri-la).
  var searchIsOpen = root.classList.contains("header-search-open") && !root.classList.contains("header-search-closing");
  searchInput.tabIndex = searchIsOpen ? 0 : -1;
  if (searchCloseButton) {
   searchCloseButton.tabIndex = searchIsOpen ? 0 : -1;
  }
 }
 syncSearchClearButton();

 function submitHeaderSearch() {
  if (!root.classList.contains("header-search-open")) {
   openHeaderSearch();
   return;
  }

  var submittedQuery = searchInput ? searchInput.value.trim() : "";
  if (!normalizeSearchText(submittedQuery)) {
   updateHeaderSearchResults();
   if (searchInput) {
    searchInput.focus({ preventScroll: true });
   }
   return;
  }

  window.location.href = getSitePath(
   "central-de-ajuda/index.html?busca=" + encodeURIComponent(submittedQuery)
  );
 }

 if (searchButton) {
  searchButton.addEventListener("click", function (event) {
   if (!root.classList.contains("header-search-open")) {
    event.preventDefault();
    openHeaderSearch();
   }
  });

  if (searchInput && searchClearButton) {
   searchInput.addEventListener("input", function () {
    syncSearchClearButton();
    updateHeaderSearchResults();
   });
   searchInput.addEventListener("search", function () {
    syncSearchClearButton();
    updateHeaderSearchResults();
   });
   searchInput.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" || event.isComposing) {
     return;
    }

    event.preventDefault();
    submitHeaderSearch();
   });
   searchClearButton.addEventListener("click", function () {
    if (root.classList.contains("header-search-open")) {
     searchInput.value = "";
     searchInput.focus({ preventScroll: true });
     syncSearchClearButton();
     updateHeaderSearchResults();
     return;
    }

    syncSearchClearButton();
   });
   if (desktopSearchCloseMedia.addEventListener) {
    desktopSearchCloseMedia.addEventListener("change", syncSearchClearButton);
   } else if (desktopSearchCloseMedia.addListener) {
    desktopSearchCloseMedia.addListener(syncSearchClearButton);
   }
   syncSearchClearButton();
  }

  if (searchCloseButton) {
   searchCloseButton.addEventListener("click", function () {
    if (root.classList.contains("header-search-open")) {
     closeHeaderSearch();
     searchButton.focus({ preventScroll: true });
    }
   });
  }

  if (searchForm) {
   searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    submitHeaderSearch();
   });
  }

  document.addEventListener("keydown", function (event) {
   if (event.key === "Escape" && root.classList.contains("header-search-open")) {
    event.preventDefault();
    closeHeaderSearch();
    searchButton.focus({ preventScroll: true });
   }
  });

 if (header) {
  function releaseTouchedHeaderControl(event) {
   if (event.pointerType !== "touch") {
    return;
   }

   var control = event.target && event.target.closest ? event.target.closest("a, button, summary, [role='button']") : null;
   if (control && typeof control.blur === "function") {
    window.requestAnimationFrame(function () {
     control.blur();
    });
   }
  }

  header.addEventListener("pointerup", releaseTouchedHeaderControl, { passive: true });
  header.addEventListener("pointercancel", releaseTouchedHeaderControl, { passive: true });

  header.addEventListener("click", function (event) {
   var link = event.target && event.target.closest ? event.target.closest(".header-search-panel a") : null;
    if (link) {
     closeHeaderSearch();
    }
   });
  }
 }

 function setupMobileAutoHideHeader() {
  if (!(header instanceof HTMLElement)) {
   return;
  }

  var lastScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
  var headerScrollOffset = 0;
  var scrollFrame = null;

  function getHeaderHeight() {
   var measuredHeight = header.getBoundingClientRect().height;
   if (measuredHeight > 0) {
    return measuredHeight;
   }

   return parseFloat(window.getComputedStyle(root).getPropertyValue("--site-header-height")) || 0;
  }

  function setHeaderScrollOffset(offset) {
   var maximumOffset = -getHeaderHeight();
   headerScrollOffset = Math.max(maximumOffset, Math.min(0, offset));
   header.style.setProperty("--header-scroll-offset", headerScrollOffset.toFixed(2) + "px");
  }

  function showHeader() {
   header.classList.remove("is-mobile-hidden");
   setHeaderScrollOffset(0);
  }

  function updateHeaderVisibility() {
   scrollFrame = null;
   var currentScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
   var scrollDelta = currentScrollY - lastScrollY;

   if (
    currentScrollY <= 24
    || root.classList.contains("header-menu-open")
    || root.classList.contains("header-search-open")
   ) {
    showHeader();
    lastScrollY = currentScrollY;
    return;
   }

   setHeaderScrollOffset(headerScrollOffset - scrollDelta);
   lastScrollY = currentScrollY;
  }

  function scheduleHeaderVisibilityUpdate() {
   if (scrollFrame === null) {
    scrollFrame = window.requestAnimationFrame(updateHeaderVisibility);
   }
  }

  window.addEventListener("scroll", scheduleHeaderVisibilityUpdate, { passive: true });
  header.addEventListener("focusin", showHeader);
  window.addEventListener("resize", function () {
   setHeaderScrollOffset(headerScrollOffset);
   lastScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
  }, { passive: true });
 }

 setupMobileAutoHideHeader();
 initComboScrollLinks();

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

 function initLegalSummary() {
  var legalNav = document.querySelector(".legal-summary nav");
  if (!legalNav) {
   return;
  }

  var legalLinks = Array.prototype.slice.call(legalNav.querySelectorAll("a"));
  if (!legalLinks.length) {
   return;
  }

  var activeLegalLink = legalLinks.find(function (link) {
   return link.getAttribute("href") === window.location.hash;
  }) || legalLinks[0];

  function setLegalIndicator(target) {
   if (!target) {
    return;
   }

   var navBox = legalNav.getBoundingClientRect();
   var targetBox = target.getBoundingClientRect();
   if (!targetBox.width || !targetBox.height) {
    return;
   }

   legalNav.style.setProperty("--legal-summary-indicator-y", (targetBox.top - navBox.top) + "px");
   legalNav.style.setProperty("--legal-summary-indicator-h", targetBox.height + "px");
   legalNav.style.setProperty("--legal-summary-indicator-opacity", "1");
  }

  function setActiveLegalLink(target) {
   activeLegalLink = target;
   legalLinks.forEach(function (link) {
    link.classList.toggle("is-active", link === activeLegalLink);
   });
   setLegalIndicator(activeLegalLink);
  }

  legalLinks.forEach(function (link) {
   link.addEventListener("mouseenter", function () {
    setLegalIndicator(link);
   });
   link.addEventListener("focus", function () {
    setLegalIndicator(link);
   });
   link.addEventListener("click", function () {
    setActiveLegalLink(link);
   });
  });

  legalNav.addEventListener("mouseleave", function () {
   setLegalIndicator(activeLegalLink);
  });

  window.addEventListener("hashchange", function () {
   var hashLink = legalLinks.find(function (link) {
    return link.getAttribute("href") === window.location.hash;
   });
   if (hashLink) {
    setActiveLegalLink(hashLink);
   }
  });

  window.addEventListener("resize", function () {
   setLegalIndicator(activeLegalLink);
  });

  setActiveLegalLink(activeLegalLink);
 }

 initLegalSummary();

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

 var atendenteHumanoBtn = document.querySelector("#btn-atendente-humano");
 var contactModal = document.querySelector("#contact-modal");
 var contactModalLastTrigger = null;
 var supportWhatsappUrl = "https://api.whatsapp.com/send/?phone=5511969208983&type=phone_number&app_absent=0";

 function isMobileContactDevice() {
  return window.matchMedia("(max-width: 767px)").matches
   || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
 }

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

 function handleSupportContactClick(event) {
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

 function setupCoverageChecker() {
  var checker = document.querySelector("[data-js-coverage]");
  if (!(checker instanceof HTMLElement)) {
   return;
  }

  var form = checker.querySelector("[data-js-coverage-form]");
  var cepInput = checker.querySelector("[data-js-coverage-cep]");
  var streetInput = checker.querySelector("[data-js-coverage-street]");
  var numberInput = checker.querySelector("[data-js-coverage-number]");
  var submitButton = checker.querySelector("[data-js-coverage-submit]");
  var errorMessage = checker.querySelector("[data-js-coverage-error]");
  var headline = checker.querySelector("[data-js-coverage-headline]");
  var editView = checker.querySelector("[data-js-coverage-edit-view]");
  var confirmationView = checker.querySelector("[data-js-coverage-confirmation]");
  var coverageCard = form.querySelector(".hb-coverage-form__card");
  var confirmationAddress = checker.querySelector("[data-js-coverage-address]");
  var confirmationAddressMeta = checker.querySelector("[data-js-coverage-address-meta]");
  var confirmButton = checker.querySelector("[data-js-coverage-confirm]");
  var editButton = checker.querySelector("[data-js-coverage-edit]");

  if (
   !(form instanceof HTMLFormElement)
   || !(cepInput instanceof HTMLInputElement)
   || !(streetInput instanceof HTMLInputElement)
   || !(numberInput instanceof HTMLInputElement)
   || !(submitButton instanceof HTMLButtonElement)
   || !(errorMessage instanceof HTMLElement)
   || !(headline instanceof HTMLElement)
   || !(editView instanceof HTMLElement)
   || !(confirmationView instanceof HTMLElement)
   || !(coverageCard instanceof HTMLElement)
   || !(confirmationAddress instanceof HTMLElement)
   || !(confirmationAddressMeta instanceof HTMLElement)
   || !(confirmButton instanceof HTMLButtonElement)
   || !(editButton instanceof HTMLButtonElement)
  ) {
   return;
  }

  bindPointerFollowGlow(submitButton);

  var coverageAddressCache = Object.create(null);
  var defaultHeadline = "Será que a HB chegou aí?";
  var editingHeadline = "Corrija o endereço, por favor";
  var confirmationHeadline = "O endereço está certo?";
  var coverageState = "editing";
  var currentCep = "";
  var currentNumber = "";
  var currentAddress = null;
  var requestSequence = 0;
  var headlineTimer = null;
  var headlineAnimationId = 0;
  var coverageSizeAnimation = null;
  var sessionResetTimer = null;
  var sessionResetAt = 0;
  var coverageResetStorageKey = "hbnets-coverage-reset-at";
  var coverageSessionResetDelay = 5000;
  var coverageWhatsappNavigationDelay = 4000;
  var reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

  function clearCoverageError() {
   errorMessage.textContent = "";
   errorMessage.hidden = true;
  }

  function getStoredCoverageResetAt() {
   try {
    return Number(window.sessionStorage.getItem(coverageResetStorageKey)) || 0;
   } catch (error) {
    return 0;
   }
  }

  function storeCoverageResetAt(value) {
   try {
    window.sessionStorage.setItem(coverageResetStorageKey, String(value));
   } catch (error) {
    // Some privacy modes disable sessionStorage without affecting the flow.
   }
  }

  function clearStoredCoverageResetAt() {
   try {
    window.sessionStorage.removeItem(coverageResetStorageKey);
   } catch (error) {
    // Some privacy modes disable sessionStorage without affecting the flow.
   }
  }

  function showCoverageError(message) {
   errorMessage.textContent = message;
   errorMessage.hidden = false;
  }

  function formatCoverageCep(value) {
   var digits = String(value || "").replace(/\D/g, "").slice(0, 8);
   return digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
  }

  function cleanCoverageAddressValue(value) {
   return String(value || "").replace(/\s+/g, " ").trim();
  }

  function formatCoverageAddress(address, cep, number) {
   var street = cleanCoverageAddressValue(address && address.logradouro);
   var district = cleanCoverageAddressValue(address && address.bairro);
   var city = cleanCoverageAddressValue(address && address.localidade);
   var state = cleanCoverageAddressValue(address && address.uf);
   var primary = street
    ? street + ", " + number
    : "CEP " + formatCoverageCep(cep) + ", número " + number;
   var secondaryParts = [];

   if (district) {
    secondaryParts.push(district);
   }
   if (city) {
    secondaryParts.push(city + (state ? "/" + state : ""));
   }
   secondaryParts.push("CEP " + formatCoverageCep(cep));

   return {
    primary: primary,
    secondary: secondaryParts.join(" • ")
   };
  }

  function buildCoverageWhatsappUrl(cep, number, address) {
   var street = cleanCoverageAddressValue(address && address.logradouro);
   var complement = cleanCoverageAddressValue(address && address.complemento);
   var district = cleanCoverageAddressValue(address && address.bairro);
   var city = cleanCoverageAddressValue(address && address.localidade);
   var state = cleanCoverageAddressValue(address && address.uf);
   var addressLines = ["CEP: " + formatCoverageCep(cep)];

   if (street) {
    addressLines.push("Endereço: " + street + ", " + number);
   } else {
    addressLines.push("Número: " + number);
   }
   if (complement) {
    addressLines.push("Complemento: " + complement);
   }
   if (district) {
    addressLines.push("Bairro: " + district);
   }
   if (city) {
    addressLines.push("Cidade: " + city + (state ? "/" + state : ""));
   }

   var message = [
    getTimeGreeting() + "! Gostaria de verificar a disponibilidade da HBnets neste endereço.",
    "",
    addressLines.join("\n")
   ].join("\n");
   return "https://api.whatsapp.com/send/?phone=5511969208983&text=" + encodeURIComponent(message) + "&type=phone_number&app_absent=0";
  }

  function fetchCoverageAddress(cep) {
   if (Object.prototype.hasOwnProperty.call(coverageAddressCache, cep)) {
    return Promise.resolve(coverageAddressCache[cep]);
   }

   var controller = typeof AbortController === "function" ? new AbortController() : null;
   var timeoutId = window.setTimeout(function () {
    if (controller) {
     controller.abort();
    }
   }, 4000);

   return window.fetch("https://viacep.com.br/ws/" + encodeURIComponent(cep) + "/json/", {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: controller ? controller.signal : undefined
   }).then(function (response) {
    if (!response.ok) {
     throw new Error("cep-service");
    }
    return response.json();
   }).then(function (address) {
    if (!address || address.erro === true) {
     return null;
    }
    coverageAddressCache[cep] = address;
    return address;
   }).catch(function () {
    coverageAddressCache[cep] = null;
    return null;
   }).finally(function () {
    window.clearTimeout(timeoutId);
   });
  }

  function syncCoverageSubmit() {
   submitButton.classList.remove("is-loading");
   submitButton.removeAttribute("disabled");
   submitButton.removeAttribute("aria-disabled");
   submitButton.removeAttribute("aria-busy");
   submitButton.removeAttribute("aria-label");
  }

  function syncCoverageConfirm() {
   confirmButton.classList.remove("is-loading");
   confirmButton.removeAttribute("disabled");
   confirmButton.removeAttribute("aria-disabled");
   confirmButton.removeAttribute("aria-busy");
   confirmButton.setAttribute("aria-label", "Sim, confirmar endereço e ir para o WhatsApp");
   editButton.removeAttribute("disabled");
   editButton.removeAttribute("aria-disabled");
  }

  function setCoverageLoading(isLoading) {
   cepInput.readOnly = isLoading;
   streetInput.readOnly = isLoading;
   numberInput.readOnly = isLoading;
   submitButton.classList.toggle("is-loading", isLoading);

   if (isLoading) {
    checker.dispatchEvent(new CustomEvent("hb:coverage-checking", { bubbles: true }));
    submitButton.setAttribute("disabled", "");
    submitButton.setAttribute("aria-disabled", "true");
    submitButton.setAttribute("aria-busy", "true");
    return;
   }

   cepInput.readOnly = false;
   streetInput.readOnly = false;
   numberInput.readOnly = false;
   syncCoverageSubmit();
  }

  function setHeadlineText(value) {
   headline.textContent = value;
   headline.setAttribute("aria-label", value);
  }

  function stopHeadlineAnimation() {
   headlineAnimationId += 1;
   if (headlineTimer !== null) {
    window.clearTimeout(headlineTimer);
    headlineTimer = null;
   }
   headline.classList.remove("is-typing");
  }

  function animateCoverageHeadline(value) {
   stopHeadlineAnimation();
   var animationId = headlineAnimationId;
   var currentCharacters = Array.from(headline.textContent || "");
   var targetCharacters = Array.from(value);
   var currentLength = currentCharacters.length;
   var targetLength = 0;

   if (reducedMotionMedia.matches) {
    setHeadlineText(value);
    return;
   }

   headline.classList.add("is-typing");
   headline.setAttribute("aria-label", value);

   function typeNextCharacter() {
    if (animationId !== headlineAnimationId) return;
    if (targetLength >= targetCharacters.length) {
     setHeadlineText(value);
     headline.classList.remove("is-typing");
     headlineTimer = null;
     return;
    }

    targetLength += 1;
    setHeadlineText(targetCharacters.slice(0, targetLength).join(""));
    headlineTimer = window.setTimeout(typeNextCharacter, 9);
   }

   function eraseNextCharacter() {
    if (animationId !== headlineAnimationId) return;
    if (currentLength <= 0) {
     typeNextCharacter();
     return;
    }

    currentLength -= 1;
    setHeadlineText(currentCharacters.slice(0, currentLength).join(""));
    headlineTimer = window.setTimeout(eraseNextCharacter, 7);
   }

   eraseNextCharacter();
  }

  function setCoverageView(outgoing, incoming) {
   if (coverageSizeAnimation !== null) {
    coverageSizeAnimation.cancel();
    coverageSizeAnimation = null;
   }
   coverageCard.style.removeProperty("height");
   coverageCard.style.removeProperty("will-change");
   var initialHeight = coverageCard.getBoundingClientRect().height;
   outgoing.setAttribute("hidden", "");
   incoming.removeAttribute("hidden");
   var targetHeight = coverageCard.getBoundingClientRect().height;

   if (reducedMotionMedia.matches) {
    coverageCard.style.removeProperty("height");
    return;
   }

   coverageCard.style.height = initialHeight + "px";
   coverageCard.style.setProperty("will-change", "height, transform");
   coverageSizeAnimation = coverageCard.animate(
    [
     { height: initialHeight + "px", transform: "scale(0.985)" },
     { height: targetHeight + "px", transform: "scale(1)" }
    ],
    { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
   );
   var viewAnimation = coverageSizeAnimation;
   viewAnimation.onfinish = function () {
    coverageCard.style.removeProperty("height");
    coverageCard.style.removeProperty("will-change");
    if (coverageSizeAnimation === viewAnimation) {
     viewAnimation.cancel();
     coverageSizeAnimation = null;
    }
   };
  }

  function showCoverageConfirmation(cep, number, address) {
   var outgoingView = form.classList.contains("is-confirmation") ? confirmationView : editView;
   var editedStreet = cleanCoverageAddressValue(streetInput.value);
   var addressForConfirmation = address;

   if (form.classList.contains("is-address-editing") && editedStreet) {
    addressForConfirmation = Object.assign({}, address || {}, { logradouro: editedStreet });
   }

   var formattedAddress = formatCoverageAddress(addressForConfirmation, cep, number);
   coverageState = "confirmation";
   currentCep = cep;
   currentNumber = number;
   currentAddress = addressForConfirmation;
   confirmationAddress.textContent = formattedAddress.primary;
   confirmationAddressMeta.textContent = formattedAddress.secondary;
   confirmationView.removeAttribute("hidden");
   confirmationView.setAttribute("aria-hidden", "false");
   confirmationView.setAttribute("role", "status");
   confirmationView.removeAttribute("inert");
   editView.setAttribute("aria-hidden", "true");
   editView.setAttribute("inert", "");
   form.classList.add("is-confirmation");
   form.classList.remove("is-address-editing");
   streetInput.removeAttribute("required");
   checker.classList.add("is-address-confirmation");
   syncCoverageConfirm();
   animateCoverageHeadline(confirmationHeadline);
   setCoverageView(outgoingView, confirmationView);
   if (coverageState === "confirmation") {
    confirmButton.focus({ preventScroll: true });
   }
  }

  function returnToCoverageEditing() {
   var outgoingView = form.classList.contains("is-confirmation") ? confirmationView : editView;
   var confirmedAddress = currentAddress;
   coverageState = "editing";
   form.classList.remove("is-sending");
   currentAddress = null;
   requestSequence += 1;

   editView.removeAttribute("hidden");
   editView.setAttribute("aria-hidden", "false");
   editView.removeAttribute("inert");
   confirmationView.setAttribute("aria-hidden", "true");
   confirmationView.setAttribute("inert", "");
   form.classList.remove("is-confirmation");
   form.classList.add("is-address-editing");
   streetInput.value = cleanCoverageAddressValue(confirmedAddress && confirmedAddress.logradouro);
   streetInput.setAttribute("required", "");
   checker.classList.remove("is-address-confirmation");
   checker.dispatchEvent(new CustomEvent("hb:coverage-editing", { bubbles: true }));
   animateCoverageHeadline(editingHeadline);
   syncCoverageConfirm();
   syncCoverageSubmit();

   setCoverageView(outgoingView, editView);
   if (coverageState === "editing") {
    cepInput.focus({ preventScroll: true });
   }
  }

  function resetCoverageSession() {
   if (sessionResetTimer !== null) {
    window.clearTimeout(sessionResetTimer);
    sessionResetTimer = null;
   }
   sessionResetAt = 0;
   clearStoredCoverageResetAt();
   coverageState = "editing";
   form.classList.remove("is-sending");
   currentCep = "";
   currentNumber = "";
   currentAddress = null;
   requestSequence += 1;
   coverageAddressCache = Object.create(null);

   if (coverageSizeAnimation !== null) {
    coverageSizeAnimation.cancel();
    coverageSizeAnimation = null;
   }
   coverageCard.style.removeProperty("height");
   coverageCard.style.removeProperty("will-change");
   stopHeadlineAnimation();
   setHeadlineText(defaultHeadline);
   cepInput.value = "";
   streetInput.value = "";
   numberInput.value = "";
   [cepInput, streetInput, numberInput].forEach(function (input) {
    input.removeAttribute("aria-invalid");
    input.readOnly = false;
   });
   clearCoverageError();

   editView.removeAttribute("hidden");
   editView.setAttribute("aria-hidden", "false");
   editView.removeAttribute("inert");
   confirmationView.setAttribute("hidden", "");
   confirmationView.setAttribute("aria-hidden", "true");
   confirmationView.setAttribute("inert", "");
   confirmationView.removeAttribute("role");
   confirmationAddress.textContent = "";
   confirmationAddressMeta.textContent = "";
   form.classList.remove("is-confirmation", "is-address-editing");
   streetInput.removeAttribute("required");
   checker.classList.remove("is-address-confirmation");
   syncCoverageConfirm();
   syncCoverageSubmit();
   checker.dispatchEvent(new CustomEvent("hb:coverage-reset", { bubbles: true }));
  }

  function scheduleCoverageSessionReset() {
   if (sessionResetTimer !== null) {
    window.clearTimeout(sessionResetTimer);
   }
   var remaining = Math.max(0, sessionResetAt - Date.now());
   sessionResetTimer = window.setTimeout(function () {
    sessionResetTimer = null;
    resetCoverageSession();
   }, remaining);
  }

  function sendCoverageToWhatsapp() {
   if (coverageState !== "confirmation") return;
   if (coverageSizeAnimation !== null) {
    coverageSizeAnimation.cancel();
    coverageSizeAnimation = null;
    coverageCard.style.removeProperty("height");
    coverageCard.style.removeProperty("will-change");
   }
   coverageState = "sending";
   form.classList.add("is-sending");
   confirmButton.setAttribute("disabled", "");
   confirmButton.setAttribute("aria-disabled", "true");
   confirmButton.setAttribute("aria-busy", "true");
   confirmButton.classList.add("is-loading");
   confirmButton.setAttribute("aria-label", "Enviando para o WhatsApp");
   editButton.setAttribute("disabled", "");
   editButton.setAttribute("aria-disabled", "true");
   var destination = buildCoverageWhatsappUrl(currentCep, currentNumber, currentAddress);
   sessionResetAt = Date.now() + coverageSessionResetDelay;
   storeCoverageResetAt(sessionResetAt);
   scheduleCoverageSessionReset();
   var hasNavigated = false;
   var navigationTimer = window.setTimeout(openCoverageWhatsapp, coverageWhatsappNavigationDelay);
   function openCoverageWhatsapp() {
    if (hasNavigated) return;
    hasNavigated = true;
    window.clearTimeout(navigationTimer);
    window.location.assign(destination);
   }
   var animation = new CustomEvent("hb:coverage-confirming", {
    bubbles: true
   });
   checker.dispatchEvent(animation);
  }

  cepInput.addEventListener("input", function (event) {
   event.stopImmediatePropagation();
   if (coverageState === "confirmation") return;
   coverageState = "editing";
   currentAddress = null;
   requestSequence += 1;
   cepInput.value = formatCoverageCep(cepInput.value);
   cepInput.removeAttribute("aria-invalid");
   clearCoverageError();
   var normalizedCep = cepInput.value.replace(/\D/g, "");
   if (normalizedCep.length === 8) {
    fetchCoverageAddress(normalizedCep);
   }
   syncCoverageSubmit();
  });

  numberInput.addEventListener("input", function (event) {
   event.stopImmediatePropagation();
   if (coverageState === "confirmation") return;
   coverageState = "editing";
   currentAddress = null;
   requestSequence += 1;
   numberInput.value = numberInput.value.replace(/[^\dA-Za-zÀ-ÿ .º°/-]/g, "").slice(0, 20);
   numberInput.removeAttribute("aria-invalid");
   clearCoverageError();
   syncCoverageSubmit();
  });

  streetInput.addEventListener("input", function (event) {
   event.stopImmediatePropagation();
   if (coverageState === "confirmation") return;
   coverageState = "editing";
   currentAddress = null;
   requestSequence += 1;
   streetInput.value = streetInput.value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").slice(0, 100);
   streetInput.removeAttribute("aria-invalid");
   clearCoverageError();
   syncCoverageSubmit();
  });

  cepInput.addEventListener("change", function (event) {
   event.stopImmediatePropagation();
   syncCoverageSubmit();
  });

  numberInput.addEventListener("change", function (event) {
   event.stopImmediatePropagation();
   syncCoverageSubmit();
  });

  streetInput.addEventListener("change", function (event) {
   event.stopImmediatePropagation();
   syncCoverageSubmit();
  });

  form.addEventListener("submit", function (event) {
   event.preventDefault();
   event.stopImmediatePropagation();
   if (coverageState === "confirmation" || coverageState === "loading") return;
   var cep = cepInput.value.replace(/\D/g, "");
   var street = cleanCoverageAddressValue(streetInput.value);
   var number = numberInput.value.trim();

   var cepInvalid = cep.length !== 8;
   var streetInvalid = form.classList.contains("is-address-editing") && !street;
   var numberInvalid = !number;

   if (cepInvalid) {
    cepInput.setAttribute("aria-invalid", "true");
   }
   if (numberInvalid) {
    numberInput.setAttribute("aria-invalid", "true");
   }
   if (streetInvalid) {
    streetInput.setAttribute("aria-invalid", "true");
   }
   if (cepInvalid || streetInvalid || numberInvalid) {
    if (cepInvalid && streetInvalid && numberInvalid) {
     showCoverageError("Digite um CEP válido com oito números, informe o nome da rua e o número do imóvel.");
    } else if (cepInvalid && streetInvalid) {
     showCoverageError("Digite um CEP válido com oito números e informe o nome da rua.");
    } else if (streetInvalid && numberInvalid) {
     showCoverageError("Informe o nome da rua e o número do imóvel.");
    } else if (cepInvalid && numberInvalid) {
     showCoverageError("Digite um CEP válido com oito números e informe o número do imóvel.");
    } else if (cepInvalid) {
     showCoverageError("Digite um CEP válido com oito números.");
    } else if (streetInvalid) {
     showCoverageError("Informe o nome da rua.");
    } else {
     showCoverageError("Informe o número do imóvel.");
    }
    (cepInvalid ? cepInput : streetInvalid ? streetInput : numberInput).focus();
    syncCoverageSubmit();
    return;
   }

   clearCoverageError();
   coverageState = "loading";
   currentCep = cep;
   currentNumber = number;
   var requestId = ++requestSequence;
   setCoverageLoading(true);
   fetchCoverageAddress(cep).then(function (address) {
    if (requestId !== requestSequence) return;
    setCoverageLoading(false);
    var addressForConfirmation = address;
    if (form.classList.contains("is-address-editing") && street) {
     addressForConfirmation = Object.assign({}, address || {}, { logradouro: street });
    }
    showCoverageConfirmation(cep, number, addressForConfirmation);
   });
  });

  confirmButton.addEventListener("click", function (event) {
   event.preventDefault();
   event.stopImmediatePropagation();
   sendCoverageToWhatsapp();
  });

  editButton.addEventListener("click", function (event) {
   event.preventDefault();
   event.stopImmediatePropagation();
   returnToCoverageEditing();
  });

  window.addEventListener("pageshow", function () {
   var storedResetAt = getStoredCoverageResetAt();
   if (coverageState !== "sending" && !storedResetAt) return;
   if (!sessionResetAt) sessionResetAt = storedResetAt || Date.now() + coverageSessionResetDelay;
   if (sessionResetAt <= Date.now()) {
    resetCoverageSession();
   } else {
    scheduleCoverageSessionReset();
   }
  });

  editView.removeAttribute("hidden");
  editView.setAttribute("aria-hidden", "false");
  form.classList.remove("is-address-editing");
  streetInput.removeAttribute("required");
  confirmationView.setAttribute("aria-hidden", "true");
  confirmationView.setAttribute("inert", "");
  syncCoverageSubmit();

  var storedResetAt = getStoredCoverageResetAt();
  if (storedResetAt) {
   sessionResetAt = storedResetAt;
   if (sessionResetAt <= Date.now()) {
    resetCoverageSession();
   } else {
    scheduleCoverageSessionReset();
   }
  }
 }

 setupCoverageChecker();

 function getVisibleCarouselItemCount(track, items) {
  if (!(track instanceof HTMLElement) || !items.length) return 1;

  var firstItem = items[0];
  var itemWidth = firstItem.getBoundingClientRect().width;
  var trackStyles = window.getComputedStyle(track);
  var gap = parseFloat(trackStyles.columnGap || trackStyles.gap) || 0;
  if (!itemWidth) return 1;

  return Math.max(1, Math.min(items.length, Math.floor((track.clientWidth + gap) / (itemWidth + gap))));
 }

 function getCarouselItemScrollLeft(track, item, centerSingleItem) {
  if (!(track instanceof HTMLElement) || !(item instanceof HTMLElement)) return 0;

  var trackStyles = window.getComputedStyle(track);
  var scrollPadding = parseFloat(trackStyles.scrollPaddingInlineStart) || 0;
  var targetLeft = item.offsetLeft - scrollPadding;
  if (centerSingleItem) {
   targetLeft = item.offsetLeft - ((track.clientWidth - item.offsetWidth) / 2);
  }

  return Math.max(0, Math.min(track.scrollWidth - track.clientWidth, targetLeft));
 }

 function getNearestCarouselIndex(track, items, maximum, centerSingleItem) {
  var nearestIndex = 0;
  var nearestDistance = Infinity;

  items.slice(0, maximum + 1).forEach(function (item, index) {
   var distance = Math.abs(track.scrollLeft - getCarouselItemScrollLeft(track, item, centerSingleItem));
   if (distance < nearestDistance) {
    nearestDistance = distance;
    nearestIndex = index;
   }
  });

  return nearestIndex;
 }

 function setupPlanCarousel(planRoot) {
  var planGrid = planRoot instanceof HTMLElement ? planRoot.querySelector("[data-js-plan-carousel]") : null;
  var planNav = planRoot instanceof HTMLElement ? planRoot.querySelector("[data-js-plan-nav-root]") : null;

  function revealBootingPlans() {
   root.classList.remove("site-booting");
  }

  function syncLandscapePlanScale() {
   var landscapePlanFitMedia = window.matchMedia("(orientation: landscape) and (max-width: 1024px)");
   if (!planGrid || !landscapePlanFitMedia.matches) {
    root.style.removeProperty("--hb-plan-landscape-scale");
    return;
   }

   var viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
   var planScale = Math.max(0.42, Math.min(1, (viewportHeight - 120) / 575));
   root.style.setProperty("--hb-plan-landscape-scale", planScale.toFixed(4));
  }

  if (!(planRoot instanceof HTMLElement)
   || !(planGrid instanceof HTMLElement)
   || !(planNav instanceof HTMLElement)
   || typeof window.HBCarouselController !== "function") {
   revealBootingPlans();
   return;
  }

  var planCards = Array.prototype.slice.call(planGrid.querySelectorAll("[data-js-plan]"));
  var programmaticScrollUntil = 0;
  var nativeScrollTimer = null;

  if (!planCards.length) {
   revealBootingPlans();
   return;
  }

  var isMobilePlanCarousel = window.matchMedia("(max-width: 767px)").matches;
  var isComboCarousel = Boolean(planRoot.closest(".hb-plans--combos"));
  var initialPlanIndex = isMobilePlanCarousel ? 1 : (isComboCarousel ? 0 : 1);
  var linkedPlanIndex = planCards.findIndex(function (card) { return "#" + card.id === window.location.hash; });
  if (linkedPlanIndex >= 0) initialPlanIndex = linkedPlanIndex;

  function scrollPlanGridTo(targetScrollLeft, behavior) {
   var previousScrollBehavior = planGrid.style.scrollBehavior;
   var isImmediate = behavior === "auto";

   if (isImmediate) {
    planGrid.style.scrollBehavior = "auto";
   }

   planGrid.scrollTo({
    left: targetScrollLeft,
    behavior: behavior
   });

   if (isImmediate) {
    if (previousScrollBehavior) planGrid.style.scrollBehavior = previousScrollBehavior;
    else planGrid.style.removeProperty("scroll-behavior");
   }
  }

  var controller = new window.HBCarouselController(planRoot, {
   autoplay: false,
   initialIndex: initialPlanIndex,
   loop: false,
   manageSlideState: false,
   pauseOnFocus: false,
   pauseOnHover: false,
   swipe: false,
   touchOnlyOnMobile: true,
   track: planGrid,
   slides: planCards,
   previousButton: planNav.querySelector('[data-js-plan-nav="prev"]'),
   nextButton: planNav.querySelector('[data-js-plan-nav="next"]'),
   keyboardTarget: planGrid,
   swipeTarget: planGrid,
   getMaxIndex: function () {
    return Math.max(0, planCards.length - getVisibleCarouselItemCount(planGrid, planCards));
   },
   render: function (state) {
    var target = planCards[state.index];
   var centerSingleItem = getVisibleCarouselItemCount(planGrid, planCards) === 1;
   if (!(target instanceof HTMLElement)) return;

    var targetScrollLeft = getCarouselItemScrollLeft(planGrid, target, centerSingleItem);
    var isInitialRender = state.source === "initial";
    programmaticScrollUntil = Date.now() + (state.behavior === "smooth" ? 520 : 80);
    if (isInitialRender) {
     scrollPlanGridTo(targetScrollLeft, "auto");
     return;
    }

    scrollPlanGridTo(targetScrollLeft, state.behavior);
   },
   onChange: function (index) {
    planCards.forEach(function (card, cardIndex) {
     card.classList.toggle("is-current-plan", cardIndex === index);
    });
   }
  });

  // O link "Veja os planos a partir de R$ 64,99" (nos combos) leva aos planos de internet
  // já mostrando o primeiro, o de R$ 64,99; sem isso o carrossel abriria no segundo cartão.
  if (!isComboCarousel) {
   Array.prototype.forEach.call(document.querySelectorAll("[data-js-show-first-plan]"), function (link) {
    link.addEventListener("click", function () {
     controller.goTo(0, { source: "link", manual: true, behavior: "auto" });
    });
   });
  }

  planGrid.addEventListener("scroll", function () {
   if (Date.now() < programmaticScrollUntil) return;
   if (nativeScrollTimer !== null) window.clearTimeout(nativeScrollTimer);
   nativeScrollTimer = window.setTimeout(function () {
    nativeScrollTimer = null;
    var centerSingleItem = getVisibleCarouselItemCount(planGrid, planCards) === 1;
    var nearestIndex = getNearestCarouselIndex(planGrid, planCards, controller.getMaxIndex(), centerSingleItem);
    if (nearestIndex !== controller.index) {
     controller.goTo(nearestIndex, { source: "scroll", manual: true, behavior: "auto" });
    }
   }, 140);
  }, { passive: true });

  syncLandscapePlanScale();
  window.addEventListener("resize", syncLandscapePlanScale, { passive: true });
  window.addEventListener("orientationchange", syncLandscapePlanScale, { passive: true });
  if (window.visualViewport) {
   window.visualViewport.addEventListener("resize", syncLandscapePlanScale, { passive: true });
  }

  revealBootingPlans();
 }

 var planCarouselRoots = document.querySelectorAll("[data-js-plan-carousel-root]");
 if (planCarouselRoots.length) {
  Array.prototype.forEach.call(planCarouselRoots, setupPlanCarousel);
 } else {
  root.classList.remove("site-booting");
 }

 function initPlanDetails() {
  var plansGrid = document.querySelector("[data-js-plan-details-root]");
  if (!plansGrid) {
   return;
  }

  var activeCard = null;
  var openCards = [];
  var closeTimers = new WeakMap();
  var touchGestures = new Map();
  var pendingTouchActivations = new WeakMap();
  var suppressedTouchClicks = new WeakMap();

  function getPlanControlFromTarget(target) {
   if (!(target instanceof Element)) {
    return null;
   }

   var control = target.closest("[data-js-plan-details-toggle], [data-js-plan-details-back]");
   return control && plansGrid.contains(control) ? control : null;
  }

  function activatePlanControl(control) {
   if (!control) {
    return;
   }

   var card = control.closest("[data-js-plan]");
   if (!card) {
    return;
   }

   if (control.matches("[data-js-plan-details-back]") || card.classList.contains("is-details-open")) {
    closePlanDetails(card, true);
   } else {
    requestOpenPlanDetails(card);
   }
  }

  function beginTouchGesture(event) {
   if (event.pointerType !== "touch") {
    return;
   }

   var control = getPlanControlFromTarget(event.target);
   if (!control) {
    return;
   }

   pendingTouchActivations.delete(control);
   suppressedTouchClicks.delete(control);
   touchGestures.set(event.pointerId, {
    control: control,
    startX: event.clientX,
    startY: event.clientY,
    moved: false
   });
  }

  function moveTouchGesture(event) {
   if (event.pointerType !== "touch") {
    return;
   }

   var gesture = touchGestures.get(event.pointerId);
   if (!gesture) {
    return;
   }

   if (Math.abs(event.clientX - gesture.startX) > 8 || Math.abs(event.clientY - gesture.startY) > 8) {
    gesture.moved = true;
   }
  }

  function cancelTouchGesture(event) {
   if (event.pointerType === "touch") {
    touchGestures.delete(event.pointerId);
   }
  }

  function finishTouchGesture(event) {
   if (event.pointerType !== "touch") {
    return;
   }

   var gesture = touchGestures.get(event.pointerId);
   touchGestures.delete(event.pointerId);
   var control = getPlanControlFromTarget(event.target);
   if (!gesture || gesture.moved || control !== gesture.control) {
    return;
   }

   var activation = { control: control };
   pendingTouchActivations.set(control, activation);
   window.setTimeout(function () {
    if (pendingTouchActivations.get(control) !== activation) {
     return;
    }

    pendingTouchActivations.delete(control);
    suppressedTouchClicks.set(control, Date.now() + 400);
    activatePlanControl(control);
   }, 0);
  }

  function getTransitionDuration() {
   return reducedMotionMedia.matches ? 0 : 380;
  }

  function getPlanParts(card) {
   var toggle = card.querySelector("[data-js-plan-details-toggle]");
   var panel = card.querySelector("[data-js-plan-details-panel]");
   var backButton = card.querySelector("[data-js-plan-details-back]");
   var normalContent = card.querySelector("[data-js-plan-normal]");
   var summaryView = card.querySelector("[data-js-plan-summary]");
   var detailsView = card.querySelector("[data-js-plan-details]");
   return {
    toggle: toggle,
    panel: panel,
    backButton: backButton,
    normalContent: normalContent,
    summaryView: summaryView,
    detailsView: detailsView
   };
  }

  function finalizeClosedPanel(card, panel) {
   if (!card.classList.contains("is-details-open")) {
    panel.hidden = true;
   }
   closeTimers.delete(card);
  }

  function closePlanDetails(card, returnFocus) {
   if (!card) {
    return;
   }

   var parts = getPlanParts(card);
   if (!parts.toggle || !parts.panel || !parts.backButton || !parts.normalContent || !parts.summaryView || !parts.detailsView) {
    return;
   }

   var previousCloseTimer = closeTimers.get(card);
   if (previousCloseTimer) {
    window.clearTimeout(previousCloseTimer);
   }

   card.classList.remove("is-details-open");
   parts.toggle.setAttribute("aria-expanded", "false");
   parts.panel.setAttribute("inert", "");
   parts.detailsView.setAttribute("inert", "");
   parts.summaryView.removeAttribute("inert");
   openCards = openCards.filter(function (openCard) {
    return openCard !== card;
   });
   activeCard = openCards.length ? openCards[openCards.length - 1] : null;

   var closeTimer = window.setTimeout(function () {
    finalizeClosedPanel(card, parts.panel);
   }, getTransitionDuration());
   closeTimers.set(card, closeTimer);

   if (returnFocus) {
    parts.toggle.focus({ preventScroll: true });
   }
  }

  function openPlanDetails(card) {
   var parts = getPlanParts(card);
   if (!parts.toggle || !parts.panel || !parts.backButton || !parts.normalContent || !parts.summaryView || !parts.detailsView) {
    return;
   }

   var previousCloseTimer = closeTimers.get(card);
   if (previousCloseTimer) {
    window.clearTimeout(previousCloseTimer);
    closeTimers.delete(card);
   }

   parts.panel.hidden = false;
   parts.panel.removeAttribute("inert");
   parts.detailsView.removeAttribute("inert");
   parts.summaryView.setAttribute("inert", "");
   parts.toggle.setAttribute("aria-expanded", "true");
   card.getBoundingClientRect();
   card.classList.add("is-details-open");
   parts.panel.focus({ preventScroll: true });
   if (openCards.indexOf(card) === -1) {
    openCards.push(card);
   }
   activeCard = card;
  }

  function requestOpenPlanDetails(card) {
   if (card.classList.contains("is-details-open")) {
    return;
   }

   openPlanDetails(card);
  }

  plansGrid.addEventListener("pointerdown", beginTouchGesture, true);
  plansGrid.addEventListener("pointermove", moveTouchGesture, true);
  plansGrid.addEventListener("pointercancel", cancelTouchGesture, true);
  plansGrid.addEventListener("pointerup", finishTouchGesture, true);

  plansGrid.addEventListener("click", function (event) {
   var control = getPlanControlFromTarget(event.target);
   if (!control) {
    return;
   }

   var suppressedUntil = suppressedTouchClicks.get(control);
   if (suppressedUntil) {
    suppressedTouchClicks.delete(control);
    if (suppressedUntil >= Date.now()) {
     event.preventDefault();
     return;
    }
   }

   if (pendingTouchActivations.has(control)) {
    pendingTouchActivations.delete(control);
   }

   activatePlanControl(control);
  });

  document.addEventListener("keydown", function (event) {
   if (event.key === "Escape" && activeCard) {
    closePlanDetails(activeCard, true);
   }
  });
 }

 initPlanDetails();

 function setPointerFollowGlow(button, event) {
  var rect = button.getBoundingClientRect();
  button.style.setProperty("--plan-hover-x", (event.clientX - rect.left) + "px");
  button.style.setProperty("--plan-hover-y", (event.clientY - rect.top) + "px");
 }

 function bindPointerFollowGlow(button) {
  if (!(button instanceof HTMLElement)) {
   return;
  }

  if (button.__hbPointerGlowBound) {
   return;
  }

  button.__hbPointerGlowBound = true;

  button.addEventListener("pointermove", function (event) {
   if (event.pointerType === "touch") {
    return;
   }

   setPointerFollowGlow(button, event);
  }, { passive: true });
 }

 document.addEventListener("pointermove", function (event) {
  if (event.pointerType === "touch") {
   return;
  }

  var target = event.target;
  var button = target instanceof Element
   ? target.closest("[data-js-plan-subscribe], [data-form-plan-option]")
   : null;
  if (button) {
   setPointerFollowGlow(button, event);
  }
 }, { passive: true });

 function initHeaderSignupButton() {
  var signupButtons = Array.prototype.slice.call(document.querySelectorAll(".header-signup-btn"));
  if (!signupButtons.length) {
   return;
  }

  signupButtons.forEach(function (button) {
   bindPointerFollowGlow(button);
  });
 }

 initHeaderSignupButton();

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

 Array.prototype.slice.call(document.querySelectorAll(".search-action-btn--subscribe, .help-search-submit, .home-cta-button--primary, .home-practicality-action--plans, .why-home-cta, .about-simple-button--header-plans, .streaming-overview-page .streaming-combo__cta")).forEach(bindPointerFollowGlow);

 // Banner com destaques das páginas internas (TV e streaming, Quem somos, Trabalhe conosco, Aplicativo).
 // A página inicial tem banner próprio (src/js/components/hero-banner.mjs) e não usa este.
 // Hero Banner Slider
 function setupHeroCarousel() {
  var slider = document.querySelector("[data-js-hero-carousel]");
  if (!(slider instanceof HTMLElement) || typeof window.HBCarouselController !== "function") return;

  var sliderTrack = slider.querySelector("[data-js-carousel-track]");
  var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-js-carousel-slide]"));
  var dotsRoot = slider.querySelector("[data-js-carousel-dots]");
  var progressRoot = slider.querySelector(".hero-slider__progress");
  var progressBar = slider.querySelector(".hero-slider__progress-fill");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!(sliderTrack instanceof HTMLElement) || !slides.length) return;

  function createHeroLoopClone(slide, position) {
   var clone = slide.cloneNode(true);
   clone.removeAttribute("data-js-carousel-slide");
   clone.setAttribute("data-hero-loop-clone", position);
   clone.setAttribute("aria-hidden", "true");
   clone.setAttribute("inert", "");
   clone.classList.remove("active");
   clone.classList.remove("is-active");
   clone.querySelectorAll("[id]").forEach(function (element) {
    element.removeAttribute("id");
   });
   clone.querySelectorAll("h1").forEach(function (element) {
    var replacement = document.createElement("h2");
    Array.prototype.slice.call(element.attributes).forEach(function (attribute) {
     replacement.setAttribute(attribute.name, attribute.value);
    });
    while (element.firstChild) replacement.appendChild(element.firstChild);
    element.replaceWith(replacement);
   });
   clone.querySelectorAll("[data-hero-video]").forEach(function (video) {
    video.removeAttribute("autoplay");
    video.preload = "none";
   });
   return clone;
  }

  var heroTrackIndexOffset = 0;
  if (slides.length > 1) {
   sliderTrack.classList.add("is-initializing");
   var previousLoopClone = createHeroLoopClone(slides[slides.length - 1], "previous");
   var nextLoopClone = createHeroLoopClone(slides[0], "next");
   sliderTrack.insertBefore(previousLoopClone, slides[0]);
   sliderTrack.appendChild(nextLoopClone);
   heroTrackIndexOffset = 1;
   sliderTrack.style.setProperty("--hero-slide-index", String(heroTrackIndexOffset));
  }

  Array.prototype.slice.call(slider.querySelectorAll(".hero-slide__btn")).forEach(bindPointerFollowGlow);

  function loadHeroVideo(video, eager) {
   if (!(video instanceof HTMLVideoElement)) return;
   video.preload = eager ? "auto" : "metadata";
   var source = video.querySelector("source[data-src]");
   if (!(source instanceof HTMLSourceElement)) return;

   video.muted = true;
   video.defaultMuted = true;
   source.src = source.dataset.src || "";
   source.removeAttribute("data-src");
   video.load();
  }

  function playHeroVideo(video) {
   if (!(video instanceof HTMLVideoElement)) return;

   video.muted = true;
   video.defaultMuted = true;
   var playAttempt = video.play();
   if (playAttempt && typeof playAttempt.catch === "function") playAttempt.catch(function () {});
  }

  function getHeroDuration(slide) {
   var configuredSeconds = Number(slide && slide.getAttribute("data-banner-duration")) || 8;
   var maximumSeconds = Math.min(8, Math.max(1, configuredSeconds));
   var video = slide ? slide.querySelector("[data-hero-video]") : null;
   if (video instanceof HTMLVideoElement && Number.isFinite(video.duration) && video.duration > 0) {
    maximumSeconds = Math.min(maximumSeconds, video.duration);
   }
   return Math.round(maximumSeconds * 1000);
  }

  function syncHeroVideos(controller) {
   var state = controller.getState();
   var activeSlide = slides[state.index];
   var canPlay = !reducedMotion.matches
    && !document.hidden
    && state.pauseReasons.indexOf("viewport") === -1
    && state.pauseReasons.indexOf("header-search") === -1;

   slides.forEach(function (slide, index) {
    var video = slide.querySelector("[data-hero-video]");
    if (!(video instanceof HTMLVideoElement)) return;

    if (index === state.index) loadHeroVideo(video, true);
    else if (index === (state.index + 1) % slides.length) loadHeroVideo(video, false);
    video.defaultPlaybackRate = 1;
    video.playbackRate = 1;

    if (!canPlay || slide !== activeSlide) {
     video.pause();
     return;
    }

    playHeroVideo(video);
   });
  }

  function renderProgress(detail, controller) {
   if (!(progressRoot instanceof HTMLElement) || !(progressBar instanceof HTMLElement)) return;

   var duration = Math.max(1, Number(detail.duration) || controller.cycleDuration || 8000);
   var elapsed = Math.max(0, Math.min(duration, Number(detail.elapsed) || 0));
   var start = elapsed / duration;
   var remaining = Math.max(1, Number(detail.remaining) || duration - elapsed);
   var percent = Math.round(start * 100);

   progressBar.classList.remove("is-running");
   progressBar.style.setProperty("--hero-progress-fill", String(start));
   progressBar.style.setProperty("--hero-progress-start", String(start));
   progressBar.style.setProperty("--hero-progress-duration", remaining + "ms");
   if (detail.running) {
    void progressBar.offsetWidth;
    progressBar.classList.add("is-running");
   }

   progressRoot.setAttribute("aria-valuenow", String(percent));
   progressRoot.setAttribute("aria-valuetext", "Banner " + (controller.index + 1) + " de " + slides.length + ", " + percent + "%");
  }

  function syncHeroThemeColor(index) {
   var activeSlide = slides[index];
   if (!(activeSlide instanceof HTMLElement)) return;

   var themeColor = window.getComputedStyle(activeSlide).getPropertyValue("--hero-wave-color").trim();
   if (themeColor) slider.style.setProperty("--hero-theme-color", themeColor);
  }

  var heroDotStep = 32;

  function measureHeroDotStep() {
   if (!(dotsRoot instanceof HTMLElement)) return heroDotStep;

   var dots = dotsRoot.querySelectorAll("[data-js-carousel-dot]");
   if (dots.length < 2) return heroDotStep;

   var firstDot = dots[0].getBoundingClientRect();
   var secondDot = dots[1].getBoundingClientRect();
   var step = secondDot.left - firstDot.left;
   if (Number.isFinite(step) && step > 0) {
    heroDotStep = step;
   }
   return heroDotStep;
  }

  function setHeroDotPosition(index, offset) {
   if (!(dotsRoot instanceof HTMLElement)) return;

   var position = (Math.max(0, Number(index) || 0) * heroDotStep) + (Number(offset) || 0);
   dotsRoot.style.setProperty("--hero-dot-x", position.toFixed(2) + "px");
  }

  function getHeroDotDragPosition(index, deltaX, sliderWidth) {
   var normalizedDrag = (Number(deltaX) || 0) / Math.max(1, sliderWidth);
   normalizedDrag = Math.max(-1, Math.min(1, normalizedDrag));
   var lastIndex = Math.max(0, slides.length - 1);

   if (index === lastIndex && normalizedDrag < 0) {
    return lastIndex * heroDotStep * (1 + normalizedDrag);
   }

   if (index === 0 && normalizedDrag > 0) {
    return lastIndex * heroDotStep * normalizedDrag;
   }

   return (index * heroDotStep) - (normalizedDrag * heroDotStep);
  }

  var heroLoopTransition = null;

  function finishHeroLoopTransition(transition) {
   if (!heroLoopTransition || heroLoopTransition !== transition) return;

   heroLoopTransition = null;
   if (transition.timer !== null) {
    window.clearTimeout(transition.timer);
    transition.timer = null;
   }
   sliderTrack.removeEventListener("transitionend", transition.handleTransitionEnd);
   sliderTrack.classList.add("is-loop-resetting");
   sliderTrack.style.setProperty("--hero-drag-x", "0px");
   transition.carousel.goTo(transition.targetIndex, {
    behavior: "auto",
    source: "swipe-loop"
   });
   window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
     sliderTrack.classList.remove("is-loop-resetting");
    });
   });
  }

  var controller;

  slides.forEach(function (slide) {
   var video = slide.querySelector("[data-hero-video]");
   if (!(video instanceof HTMLVideoElement)) return;

   video.addEventListener("loadedmetadata", function () {
    if (controller && slide === slides[controller.index]) {
     controller.resetCycle();
     controller.scheduleAutoplay();
     syncHeroVideos(controller);
    }
   }, { once: true });
   video.addEventListener("canplay", function () {
    if (controller && slide === slides[controller.index]) syncHeroVideos(controller);
   });
  });

  controller = new window.HBCarouselController(slider, {
   autoplay: true,
   autoplayDuration: 8000,
   initialIndex: 0,
   loop: true,
   manageSlideState: true,
   pauseOnFocus: false,
   pauseOnHover: false,
   swipe: true,
   track: sliderTrack,
   slides: slides,
   keyboardTarget: sliderTrack,
   swipeTarget: slider,
   getDuration: getHeroDuration,
   onSwipeMove: function (detail) {
    if (heroLoopTransition) return;
    var sliderWidth = Math.max(1, slider.clientWidth);
    var dragX = Math.max(-sliderWidth * 0.92, Math.min(sliderWidth * 0.92, Number(detail.deltaX) || 0));
    sliderTrack.classList.add("is-dragging");
    sliderTrack.style.setProperty("--hero-drag-x", dragX.toFixed(2) + "px");
    if (dotsRoot instanceof HTMLElement) {
     dotsRoot.classList.add("is-dragging");
     dotsRoot.style.setProperty("--hero-dot-x", getHeroDotDragPosition(controller.index, dragX, sliderWidth).toFixed(2) + "px");
    }
   },
   onSwipeCommit: function (detail, carousel) {
    if (heroLoopTransition || slides.length < 2) return heroLoopTransition !== null;

    var isNextLoop = carousel.index === slides.length - 1 && detail.deltaX < 0;
    var isPreviousLoop = carousel.index === 0 && detail.deltaX > 0;
    if (!isNextLoop && !isPreviousLoop) return false;

    var sliderWidth = Math.max(1, slider.clientWidth);
    var targetIndex = isNextLoop ? 0 : slides.length - 1;
    var transition = {
     carousel: carousel,
     targetIndex: targetIndex,
     timer: null,
     handleTransitionEnd: null
    };
    transition.handleTransitionEnd = function (event) {
     if (event.target !== sliderTrack || event.propertyName !== "transform") return;
     finishHeroLoopTransition(transition);
    };

    heroLoopTransition = transition;
    sliderTrack.classList.remove("is-dragging");
    sliderTrack.style.setProperty("--hero-drag-x", (isNextLoop ? -sliderWidth : sliderWidth).toFixed(2) + "px");
    if (dotsRoot instanceof HTMLElement) {
     dotsRoot.classList.remove("is-dragging");
     setHeroDotPosition(targetIndex, 0);
    }
    sliderTrack.addEventListener("transitionend", transition.handleTransitionEnd);
    transition.timer = window.setTimeout(function () {
     finishHeroLoopTransition(transition);
    }, 540);
    return true;
   },
   onSwipeEnd: function (detail) {
    if (!detail.handled) {
     sliderTrack.classList.remove("is-dragging");
     sliderTrack.style.setProperty("--hero-drag-x", "0px");
    }
    if (dotsRoot instanceof HTMLElement) {
     dotsRoot.classList.remove("is-dragging");
     if (!detail.committed) setHeroDotPosition(controller.index, 0);
    }
   },
   render: function (state) {
    sliderTrack.style.setProperty("--hero-slide-index", String(state.index + heroTrackIndexOffset));
    syncHeroThemeColor(state.index);
    if (dotsRoot instanceof HTMLElement) {
     measureHeroDotStep();
     setHeroDotPosition(state.index, 0);
    }
   },
   onChange: function (index, settings, carousel) {
    var activeVideo = slides[index].querySelector("[data-hero-video]");
    var previousIndex = Number(settings && settings.previousIndex);
    var changedSlide = Number.isFinite(previousIndex) && previousIndex !== index;
    if (activeVideo instanceof HTMLVideoElement && changedSlide) {
     try {
      activeVideo.currentTime = 0;
     } catch (error) {
      // O vídeo ainda pode estar carregando os metadados.
     }
    }
    syncHeroVideos(carousel);
   }
  });

  function setHeroViewportVisibility(visible) {
   slider.classList.toggle("is-hero-out-of-view", !visible);
   if (visible) controller.release("viewport");
   else controller.hold("viewport");
   syncHeroVideos(controller);
  }

  sliderTrack.classList.remove("is-initializing");

  slider.addEventListener("hbcarousel:cycle", function (event) {
   renderProgress(event.detail || {}, controller);
  });
  slider.addEventListener("hbcarousel:pause", function () {
   syncHeroVideos(controller);
  });
  slider.addEventListener("hbcarousel:play", function () {
   syncHeroVideos(controller);
  });
  slider.addEventListener("hbcarousel:motionchange", function () {
   syncHeroVideos(controller);
  });

  document.addEventListener("hbnets:header-search-change", function (event) {
   if (event.detail && event.detail.open) controller.hold("header-search");
   else controller.release("header-search");
   syncHeroVideos(controller);
  });

  if ("IntersectionObserver" in window) {
   var visibilityObserver = new IntersectionObserver(function (entries) {
    var visible = entries.some(function (entry) { return entry.isIntersecting; });
    setHeroViewportVisibility(visible);
   }, { rootMargin: "0px", threshold: 0.01 });
   visibilityObserver.observe(slider);
  }

  slider.querySelectorAll("[data-open-support]").forEach(function (button) {
   button.addEventListener("click", handleSupportContactClick);
  });

  renderProgress({
   duration: controller.cycleDuration,
   elapsed: 0,
   remaining: controller.cycleRemaining,
   running: controller.isAutoplayRunning()
  }, controller);
  syncHeroVideos(controller);
 }

 setupHeroCarousel();

 // Seção de Diferenciais (Bento Grid Dinâmico e Carrossel)
 function setupViewportAutoControl(target, start, stop, options) {
  if (!(target instanceof Element)) {
   start();
   return null;
  }

  var settings = options || {};
  var threshold = typeof settings.threshold === "number" ? settings.threshold : 0.08;

  if (!("IntersectionObserver" in window)) {
   start();
   return null;
  }

  var isVisible = false;
  var observer = new IntersectionObserver(function (entries) {
   var entry = entries[0];
   isVisible = Boolean(entry && entry.isIntersecting);

   if (isVisible && !document.hidden) {
    start();
   } else {
    stop();
   }
  }, {
   rootMargin: settings.rootMargin || "120px 0px",
   threshold: threshold
  });

  observer.observe(target);
  document.addEventListener("visibilitychange", function () {
   if (document.hidden || !isVisible) {
    stop();
   } else {
    start();
   }
  });

  return observer;
 }

 function setupDeferredMap() {
  var mapFrame = document.querySelector("iframe[data-deferred-map-src]");
  if (!(mapFrame instanceof HTMLIFrameElement)) {
   return;
  }

  function loadMap() {
   var source = mapFrame.getAttribute("data-deferred-map-src");
   if (!source) {
    return;
   }

   mapFrame.src = source;
   mapFrame.removeAttribute("data-deferred-map-src");
  }

  if (!("IntersectionObserver" in window)) {
   loadMap();
   return;
  }

  var mapObserver = new IntersectionObserver(function (entries, observer) {
   if (!entries.some(function (entry) { return entry.isIntersecting; })) {
    return;
   }

   observer.disconnect();
   loadMap();
  }, {
   rootMargin: "420px 0px",
   threshold: 0.01
  });

  mapObserver.observe(mapFrame);
 }

 function setupReviewPlatformDeck() {
  var deck = document.querySelector("[data-review-platform-deck]");
  if (!(deck instanceof HTMLElement)) {
   return;
  }

  var reviewsRoot = deck.closest("[data-home-reviews]");
  var expandedMedia = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  var mobileDeckMedia = window.matchMedia("(max-width: 1023px), (hover: none)");
  var surface = deck.querySelector(".home-reviews__platform-surface");
  var mobileCloseButton = deck.querySelector("[data-review-platform-close]");
  var platformCards = Array.prototype.slice.call(deck.querySelectorAll("[data-review-platform-card]"));
  var glowFrame = null;
  var geometryFrame = null;
  var glowCard = null;
  var desktopAnimations = [];
  var desktopAnimationToken = 0;
  var compactCardStates = [];
  var compactHoverRects = [];
  var mobileCloseTimer = null;
  var mobileOpenTimer = null;
  var mobileMotionFallbackDuration = 640;
  var mobileMotionToken = 0;
  var mobileHistoryEntryActive = false;
  var mobileHistoryBackPending = false;
  var mobileHistoryIgnorePopState = false;
  var mobileHistoryReopenPending = false;
  var mobileDeckScrollPosition = 0;
  var pointerX = 0;
  var pointerY = 0;

  {
   var platformGlowFrame = null;
   var platformGlowButton = null;
   var platformPointerX = 0;
   var platformPointerY = 0;

   function clearPlatformButtonGlow() {
    if (platformGlowFrame !== null) {
     window.cancelAnimationFrame(platformGlowFrame);
     platformGlowFrame = null;
    }
    platformGlowButton = null;
    deck.classList.remove("is-pointer-active");
   }

   function paintPlatformButtonGlow() {
    platformGlowFrame = null;
    if (!(platformGlowButton instanceof HTMLElement)) {
     clearPlatformButtonGlow();
     return;
    }
    var buttonRect = platformGlowButton.getBoundingClientRect();
    deck.style.setProperty("--review-glow-x", platformPointerX.toFixed(1) + "px");
    deck.style.setProperty("--review-glow-y", platformPointerY.toFixed(1) + "px");
    deck.style.setProperty("--review-glow-clip-top", Math.max(0, buttonRect.top).toFixed(1) + "px");
    deck.style.setProperty("--review-glow-clip-right", Math.max(0, window.innerWidth - buttonRect.right).toFixed(1) + "px");
    deck.style.setProperty("--review-glow-clip-bottom", Math.max(0, window.innerHeight - buttonRect.bottom).toFixed(1) + "px");
    deck.style.setProperty("--review-glow-clip-left", Math.max(0, buttonRect.left).toFixed(1) + "px");
    deck.classList.add("is-pointer-active");
   }

   deck.addEventListener("pointermove", function (event) {
    if (event.pointerType && event.pointerType !== "mouse") {
     clearPlatformButtonGlow();
     return;
    }
    var target = event.target instanceof Element ? event.target.closest("[data-review-platform-card]") : null;
    if (!(target instanceof HTMLElement) || !deck.contains(target)) {
     clearPlatformButtonGlow();
     return;
    }
    platformGlowButton = target;
    platformPointerX = event.clientX;
    platformPointerY = event.clientY;
    if (platformGlowFrame === null) {
     platformGlowFrame = window.requestAnimationFrame(paintPlatformButtonGlow);
    }
   }, { passive: true });
   deck.addEventListener("pointerleave", clearPlatformButtonGlow, { passive: true });
  }

  return;

  function cancelDesktopAnimations() {
   desktopAnimationToken += 1;
   desktopAnimations.forEach(function (animation) {
    animation.cancel();
   });
   desktopAnimations = [];
   deck.classList.remove("is-layout-animating");
  }

  function getCardLayoutMetric(card) {
   var rect = card.getBoundingClientRect();
   var styles = window.getComputedStyle(card);
   var action = card.querySelector(".home-reviews__platform-action");
   var actionStyles = action instanceof HTMLElement ? window.getComputedStyle(action) : null;
   return {
    centerX: rect.left + (rect.width / 2),
    centerY: rect.top + (rect.height / 2),
    width: Math.max(1, parseFloat(styles.width) || card.offsetWidth),
    height: Math.max(1, parseFloat(styles.height) || card.offsetHeight),
    borderRadius: Math.max(0, parseFloat(styles.borderTopLeftRadius) || 0),
    actionRight: actionStyles ? Math.max(0, parseFloat(actionStyles.right) || 0) : 0,
    actionBottom: actionStyles ? Math.max(0, parseFloat(actionStyles.bottom) || 0) : 0
   };
  }

  function getCompactState(compactMetric, expandedMetric, rotation) {
   var scaleX = compactMetric.width / expandedMetric.width;
   var scaleY = compactMetric.height / expandedMetric.height;
   var radiusScale = Math.max(0.01, Math.min(scaleX, scaleY));
   var actionOffsetX = -compactMetric.actionRight * ((1 / scaleX) - 1);
   var actionOffsetY = -compactMetric.actionBottom * ((1 / scaleY) - 1);
   return {
    transform: "translate3d(" + (compactMetric.centerX - expandedMetric.centerX).toFixed(2) + "px," + (compactMetric.centerY - expandedMetric.centerY).toFixed(2) + "px,0) scale(" + scaleX.toFixed(4) + "," + scaleY.toFixed(4) + ") rotate(" + rotation + ")",
    counterTransform: "translate3d(" + actionOffsetX.toFixed(2) + "px," + actionOffsetY.toFixed(2) + "px,0) scale(" + (1 / scaleX).toFixed(4) + "," + (1 / scaleY).toFixed(4) + ")",
    compactRadius: compactMetric.borderRadius,
    motionRadius: compactMetric.borderRadius / radiusScale
   };
  }

  function playDesktopCardAnimations(keyframesByCard, actionKeyframesByCard, onComplete) {
   var animationToken = desktopAnimationToken + 1;
   var createdAnimations = [];
   desktopAnimationToken = animationToken;
   deck.classList.add("is-layout-animating");
   platformCards.forEach(function (card, index) {
    createdAnimations.push(card.animate(keyframesByCard[index], {
     duration: 700,
     easing: "cubic-bezier(0.22, 1, 0.36, 1)",
     fill: "both"
    }));
    var action = card.querySelector(".home-reviews__platform-action");
    if (action instanceof HTMLElement && actionKeyframesByCard && actionKeyframesByCard[index]) {
     createdAnimations.push(action.animate(actionKeyframesByCard[index], {
      duration: 700,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "both"
     }));
    }
   });
   var remainingAnimations = createdAnimations.length;
   desktopAnimations = createdAnimations;
   createdAnimations.forEach(function (animation) {
    animation.addEventListener("finish", function () {
     if (animationToken !== desktopAnimationToken) {
      return;
     }
     remainingAnimations -= 1;
     if (remainingAnimations > 0) {
      return;
     }
     var completedAnimations = desktopAnimations.slice();
     desktopAnimations = [];
     if (typeof onComplete === "function") {
      onComplete();
     }
     completedAnimations.forEach(function (completedAnimation) {
      completedAnimation.cancel();
     });
     deck.classList.remove("is-layout-animating");
    });
   });
  }

  function getCurrentDesktopMotion() {
   return platformCards.map(function (card) {
    var cardStyles = window.getComputedStyle(card);
    var action = card.querySelector(".home-reviews__platform-action");
    var actionTransform = action instanceof HTMLElement ? window.getComputedStyle(action).transform : "none";
    return {
     transform: cardStyles.transform,
     borderRadius: cardStyles.borderTopLeftRadius,
     actionTransform: actionTransform
    };
   });
  }

  function resumeExpandedDeck() {
   var currentMotion = getCurrentDesktopMotion();
   cancelDesktopAnimations();
   deck.classList.remove("is-collapsing");
   playDesktopCardAnimations(platformCards.map(function (card, index) {
    return [
     { transform: currentMotion[index].transform, borderRadius: currentMotion[index].borderRadius },
     { transform: "translate3d(0,0,0) scale(1) rotate(0deg)", borderRadius: compactCardStates[index].compactRadius + "px" }
    ];
   }), platformCards.map(function (card, index) {
    return [
     { transform: currentMotion[index].actionTransform, transformOrigin: "right bottom" },
     { transform: "scale(1)", transformOrigin: "right bottom" }
    ];
   }));
  }

  function resetCardTilt(card) {
   if (!(card instanceof HTMLElement)) {
    return;
   }
   card.style.removeProperty("--review-card-tilt-x");
   card.style.removeProperty("--review-card-tilt-y");
  }

  function clearGlow() {
   if (glowFrame !== null) {
    window.cancelAnimationFrame(glowFrame);
    glowFrame = null;
   }
   resetCardTilt(glowCard);
   glowCard = null;
   deck.classList.remove("is-pointer-active");
  }

  function paintGlow() {
   glowFrame = null;
   if (!(glowCard instanceof HTMLElement)) {
    clearGlow();
    return;
   }
   var cardRect = glowCard.getBoundingClientRect();
   var cardCenterX = cardRect.left + (cardRect.width / 2);
   var cardCenterY = cardRect.top + (cardRect.height / 2);
   var tiltY = Math.max(-3, Math.min(3, ((pointerX - cardCenterX) / Math.max(1, cardRect.width / 2)) * 3));
   var tiltX = Math.max(-3, Math.min(3, ((cardCenterY - pointerY) / Math.max(1, cardRect.height / 2)) * 3));
   if (!deck.classList.contains("is-layout-animating")) {
    glowCard.style.setProperty("--review-card-tilt-x", tiltX.toFixed(2) + "deg");
    glowCard.style.setProperty("--review-card-tilt-y", tiltY.toFixed(2) + "deg");
   }
   deck.style.setProperty("--review-glow-x", pointerX.toFixed(1) + "px");
   deck.style.setProperty("--review-glow-y", pointerY.toFixed(1) + "px");
   deck.style.setProperty("--review-glow-clip-top", Math.max(0, cardRect.top).toFixed(1) + "px");
   deck.style.setProperty("--review-glow-clip-right", Math.max(0, window.innerWidth - cardRect.right).toFixed(1) + "px");
   deck.style.setProperty("--review-glow-clip-bottom", Math.max(0, window.innerHeight - cardRect.bottom).toFixed(1) + "px");
   deck.style.setProperty("--review-glow-clip-left", Math.max(0, cardRect.left).toFixed(1) + "px");
   deck.classList.add("is-pointer-active");
  }

  function updateExpandedGeometry() {
   geometryFrame = null;
   if (!expandedMedia.matches || !(reviewsRoot instanceof HTMLElement)) {
    return;
   }

   var deckRect = deck.getBoundingClientRect();
   var rootRect = reviewsRoot.getBoundingClientRect();
   var reviewsSection = reviewsRoot.closest(".hb-home-reviews");
   var sectionRect = reviewsSection instanceof HTMLElement ? reviewsSection.getBoundingClientRect() : rootRect;
   var gap = Math.max(18, Math.min(28, rootRect.width * 0.018));
   var cardWidth = Math.max(0, (rootRect.width - gap) / 2);
   var cardHeight = cardWidth * (673 / 1132);
   var overlayLeft = rootRect.left - deckRect.left;
   var overlayTop = rootRect.top - deckRect.top;
   var cardTop = overlayTop + Math.max(0, (rootRect.height - cardHeight) / 2);

   deck.style.setProperty("--review-overlay-left", overlayLeft.toFixed(1) + "px");
   deck.style.setProperty("--review-overlay-top", overlayTop.toFixed(1) + "px");
   deck.style.setProperty("--review-overlay-width", rootRect.width.toFixed(1) + "px");
   deck.style.setProperty("--review-overlay-height", rootRect.height.toFixed(1) + "px");
   deck.style.setProperty("--review-section-overlay-left", (sectionRect.left - deckRect.left).toFixed(1) + "px");
   deck.style.setProperty("--review-section-overlay-top", (sectionRect.top - deckRect.top).toFixed(1) + "px");
   deck.style.setProperty("--review-section-overlay-width", sectionRect.width.toFixed(1) + "px");
   deck.style.setProperty("--review-section-overlay-height", sectionRect.height.toFixed(1) + "px");
   deck.style.setProperty("--review-expanded-card-width", cardWidth.toFixed(1) + "px");
   deck.style.setProperty("--review-expanded-card-height", cardHeight.toFixed(1) + "px");
   deck.style.setProperty("--review-expanded-card-top", cardTop.toFixed(1) + "px");
   deck.style.setProperty("--review-expanded-second-left", (overlayLeft + cardWidth + gap).toFixed(1) + "px");
  }

  function requestExpandedGeometry() {
   if (geometryFrame === null) {
    geometryFrame = window.requestAnimationFrame(updateExpandedGeometry);
   }
  }

  function expandDeck() {
   if (!expandedMedia.matches) {
    return;
   }
   if (deck.classList.contains("is-collapsing") && compactCardStates.length === platformCards.length) {
    resumeExpandedDeck();
    return;
   }
   if (deck.classList.contains("is-expanded")) {
    return;
   }
   cancelDesktopAnimations();
   updateExpandedGeometry();
   var compactMetrics = platformCards.map(function (card) {
    return getCardLayoutMetric(card);
   });
   compactHoverRects = platformCards.map(function (card) {
    var rect = card.getBoundingClientRect();
    return {
     left: rect.left,
     top: rect.top,
     right: rect.right,
     bottom: rect.bottom
    };
   });
   deck.classList.add("is-layout-animating");
   deck.classList.add("is-expanded");
   var expandedMetrics = platformCards.map(function (card) {
    return getCardLayoutMetric(card);
   });
   compactCardStates = compactMetrics.map(function (compactMetric, index) {
    return getCompactState(compactMetric, expandedMetrics[index], index === 0 ? "-0.4deg" : "3.6deg");
   });

   if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof platformCards[0].animate !== "function") {
    deck.classList.remove("is-layout-animating");
    return;
   }

   playDesktopCardAnimations(compactCardStates.map(function (compactState) {
    return [
     { transform: compactState.transform, borderRadius: compactState.motionRadius + "px" },
     { transform: "translate3d(0,0,0) scale(1) rotate(0deg)", borderRadius: compactState.compactRadius + "px" }
    ];
   }), compactCardStates.map(function (compactState) {
    return [
     { transform: compactState.counterTransform, transformOrigin: "right bottom" },
     { transform: "scale(1)", transformOrigin: "right bottom" }
    ];
   }));
  }

  function isInsideExpandedHoverZone(x, y) {
   if (!deck.classList.contains("is-expanded") || !(surface instanceof HTMLElement)) {
    return false;
   }
   var surfaceRect = surface.getBoundingClientRect();
   return x >= surfaceRect.left && x <= surfaceRect.right && y >= surfaceRect.top && y <= surfaceRect.bottom;
  }

  function isInsideCompactHoverZone(x, y) {
   return compactHoverRects.some(function (rect) {
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
   });
  }

  function collapseDeck() {
   if (!deck.classList.contains("is-expanded") || deck.classList.contains("is-collapsing")) {
    clearGlow();
    return;
   }
   if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof platformCards[0].animate !== "function" || compactCardStates.length !== platformCards.length) {
    cancelDesktopAnimations();
    deck.classList.remove("is-expanded");
    clearGlow();
    return;
   }
   var currentMotion = getCurrentDesktopMotion();
   cancelDesktopAnimations();
   clearGlow();
   deck.classList.add("is-collapsing");
   playDesktopCardAnimations(platformCards.map(function (card, index) {
    return [
     { transform: currentMotion[index].transform === "none" ? "translate3d(0,0,0) scale(1) rotate(0deg)" : currentMotion[index].transform, borderRadius: currentMotion[index].borderRadius },
     { transform: compactCardStates[index].transform, borderRadius: compactCardStates[index].motionRadius + "px" }
    ];
   }), platformCards.map(function (card, index) {
    return [
     { transform: currentMotion[index].actionTransform, transformOrigin: "right bottom" },
     { transform: compactCardStates[index].counterTransform, transformOrigin: "right bottom" }
    ];
   }), function () {
    deck.classList.remove("is-expanded");
    deck.classList.remove("is-collapsing");
   });
  }

  function collapseIfPointerOutside() {
   if (deck.classList.contains("is-expanded") && !isInsideExpandedHoverZone(pointerX, pointerY)) {
    collapseDeck();
   }
  }

  function getCardAtPointer(x, y) {
   var target = document.elementFromPoint(x, y);
   if (!(target instanceof Element)) {
    return null;
   }
   var card = target.closest("[data-review-platform-card]");
   return card instanceof HTMLElement && deck.contains(card) ? card : null;
  }

  function lockMobileDeckScroll() {
   mobileDeckScrollPosition = Math.max(0, window.scrollY || window.pageYOffset || 0);
   document.documentElement.classList.add("review-platform-mobile-open");
  }

  function unlockMobileDeckScroll() {
   if (!document.documentElement.classList.contains("review-platform-mobile-open")) {
    return;
   }
   document.documentElement.classList.remove("review-platform-mobile-open");
   var previousScrollBehavior = document.documentElement.style.scrollBehavior;
   document.documentElement.style.scrollBehavior = "auto";
   window.scrollTo(0, mobileDeckScrollPosition);
   document.documentElement.style.scrollBehavior = previousScrollBehavior;
  }

  function clearMobileOpenTimer() {
   if (mobileOpenTimer !== null) {
    window.clearTimeout(mobileOpenTimer);
    mobileOpenTimer = null;
   }
  }

  function openMobileHistoryEntry() {
   if (mobileHistoryEntryActive) {
    return;
   }
   if (mobileHistoryBackPending) {
    mobileHistoryReopenPending = true;
    return;
   }
   try {
    var currentHistoryState = window.history.state;
    var mobileHistoryState = currentHistoryState && typeof currentHistoryState === "object" ? Object.assign({}, currentHistoryState) : {};
    mobileHistoryState.hbnetsReviewDeck = true;
    window.history.pushState(mobileHistoryState, "", window.location.href);
    mobileHistoryEntryActive = true;
   } catch (error) {
    mobileHistoryEntryActive = false;
   }
  }

  function removeMobileHistoryEntry() {
   if (!mobileHistoryEntryActive || mobileHistoryBackPending) {
    return;
   }
   mobileHistoryEntryActive = false;
   mobileHistoryBackPending = true;
   mobileHistoryIgnorePopState = true;
   try {
    window.history.back();
   } catch (error) {
    mobileHistoryBackPending = false;
    mobileHistoryIgnorePopState = false;
   }
  }

  function setMobileDeckGeometry(sourceMetrics) {
   var viewportWidth = Math.max(1, window.innerWidth);
   var viewportHeight = Math.max(1, window.innerHeight);
   var cardGap = Math.max(12, Math.min(18, viewportHeight * 0.018));
   var cardWidth = Math.min(560, viewportWidth - 28);
   var cardHeight = cardWidth * (673 / 1132);
   var closeControlSpace = 46;
   var availableHeight = Math.max(1, viewportHeight - 36 - closeControlSpace);

   if ((cardHeight * 2) + cardGap > availableHeight) {
    cardHeight = Math.max(1, (availableHeight - cardGap) / 2);
    cardWidth = cardHeight * (1132 / 673);
   }

   var cardsHeight = (cardHeight * 2) + cardGap;
   var firstTop = Math.max(18 + closeControlSpace, ((viewportHeight - cardsHeight - closeControlSpace) / 2) + closeControlSpace);
   deck.style.setProperty("--review-mobile-card-width", cardWidth.toFixed(1) + "px");
   deck.style.setProperty("--review-mobile-close-top", Math.max(12, firstTop - closeControlSpace).toFixed(1) + "px");

   platformCards.forEach(function (card, index) {
    var finalTop = firstTop + (index * (cardHeight + cardGap));
    card.style.setProperty("--review-mobile-card-width", cardWidth.toFixed(1) + "px");
    card.style.setProperty("--review-mobile-card-top", finalTop.toFixed(1) + "px");

    if (sourceMetrics && sourceMetrics[index]) {
     var sourceMetric = sourceMetrics[index];
     var scaleX = Math.max(0.01, sourceMetric.width / cardWidth);
     var scaleY = Math.max(0.01, sourceMetric.height / cardHeight);
     var radiusScale = Math.max(0.01, Math.min(scaleX, scaleY));
     var actionOffsetX = -sourceMetric.actionRight * ((1 / scaleX) - 1);
     var actionOffsetY = -sourceMetric.actionBottom * ((1 / scaleY) - 1);
     var sourceCenterX = sourceMetric.centerX;
     var sourceCenterY = sourceMetric.centerY;
     var finalCenterX = viewportWidth / 2;
     var finalCenterY = finalTop + (cardHeight / 2);
     card.style.setProperty("--review-mobile-from-x", (sourceCenterX - finalCenterX).toFixed(1) + "px");
     card.style.setProperty("--review-mobile-from-y", (sourceCenterY - finalCenterY).toFixed(1) + "px");
     card.style.setProperty("--review-mobile-from-scale-x", scaleX.toFixed(4));
     card.style.setProperty("--review-mobile-from-scale-y", scaleY.toFixed(4));
     card.style.setProperty("--review-mobile-from-rotation", index === 0 ? "-0.4deg" : "3.2deg");
     card.style.setProperty("--review-mobile-compact-radius", sourceMetric.borderRadius.toFixed(2) + "px");
     card.style.setProperty("--review-mobile-motion-radius", (sourceMetric.borderRadius / radiusScale).toFixed(2) + "px");
     card.style.setProperty("--review-mobile-action-from-transform", "translate3d(" + actionOffsetX.toFixed(2) + "px," + actionOffsetY.toFixed(2) + "px,0) scale(" + (1 / scaleX).toFixed(4) + "," + (1 / scaleY).toFixed(4) + ")");
     card.style.setProperty("--review-mobile-compact-border-color", sourceMetric.borderColor);
     card.style.setProperty("--review-mobile-compact-box-shadow", sourceMetric.boxShadow);
    }
   });
  }

  function getMobileDeckAnimations() {
   return platformCards.concat(platformCards.map(function (card) {
    return card.querySelector(".home-reviews__platform-action");
   })).concat([surface, mobileCloseButton]).filter(function (element) {
    return element instanceof HTMLElement;
   }).reduce(function (animations, element) {
    return animations.concat(element.getAnimations().filter(function (animation) {
     return animation.playState !== "idle";
    }));
   }, []);
  }

  function completeMobileClose(motionToken) {
   if (motionToken !== mobileMotionToken) {
    return;
   }
   clearMobileOpenTimer();
   if (mobileCloseTimer !== null) {
    window.clearTimeout(mobileCloseTimer);
    mobileCloseTimer = null;
   }
   deck.classList.remove("is-mobile-settled");
   deck.classList.remove("is-mobile-closing");
   deck.classList.remove("is-mobile-reversing-opening");
   deck.classList.remove("is-mobile-open");
   removeMobileHistoryEntry();
   unlockMobileDeckScroll();
  }

  function resumeMobileDeck() {
   if (!deck.classList.contains("is-mobile-closing") && !deck.classList.contains("is-mobile-reversing-opening")) {
    return;
   }
   lockMobileDeckScroll();
   if (mobileCloseTimer !== null) {
    window.clearTimeout(mobileCloseTimer);
    mobileCloseTimer = null;
   }
   var motionToken = mobileMotionToken + 1;
   var closingAnimations = getMobileDeckAnimations();
   mobileMotionToken = motionToken;
   if (!closingAnimations.length) {
    deck.classList.add("is-mobile-settled");
    deck.classList.remove("is-mobile-closing");
    deck.classList.remove("is-mobile-reversing-opening");
    return;
   }
   closingAnimations.forEach(function (animation) {
    animation.reverse();
   });
   Promise.all(closingAnimations.map(function (animation) {
    return animation.finished.catch(function () {
     return null;
    });
   })).then(function () {
    if (motionToken !== mobileMotionToken || !deck.classList.contains("is-mobile-open")) {
     return;
    }
    deck.classList.add("is-mobile-settled");
    deck.classList.remove("is-mobile-closing");
    deck.classList.remove("is-mobile-reversing-opening");
   });
  }

  function reverseMobileOpening() {
   clearMobileOpenTimer();
   var motionToken = mobileMotionToken + 1;
   mobileMotionToken = motionToken;
   deck.classList.add("is-mobile-reversing-opening");
   var openingAnimations = getMobileDeckAnimations();
   openingAnimations.forEach(function (animation) {
    animation.reverse();
   });
   mobileCloseTimer = window.setTimeout(function () {
    completeMobileClose(motionToken);
   }, mobileMotionFallbackDuration);
   Promise.all(openingAnimations.map(function (animation) {
    return animation.finished.catch(function () {
     return null;
    });
   })).then(function () {
    completeMobileClose(motionToken);
   });
  }

  function closeMobileDeck(fromHistory) {
   if (!deck.classList.contains("is-mobile-open")) {
    return;
   }
   if (fromHistory && (deck.classList.contains("is-mobile-closing") || deck.classList.contains("is-mobile-reversing-opening"))) {
    return;
   }
   if (deck.classList.contains("is-mobile-closing") || deck.classList.contains("is-mobile-reversing-opening")) {
    resumeMobileDeck();
    return;
   }
   var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   clearMobileOpenTimer();
   unlockMobileDeckScroll();
   if (reducedMotion) {
    completeMobileClose(mobileMotionToken);
    return;
   }
   if (!deck.classList.contains("is-mobile-settled")) {
    reverseMobileOpening();
    return;
   }
   mobileMotionToken += 1;
   var motionToken = mobileMotionToken;
   deck.classList.remove("is-mobile-settled");
   deck.classList.add("is-mobile-closing");
   mobileCloseTimer = window.setTimeout(function () {
    completeMobileClose(motionToken);
   }, mobileMotionFallbackDuration);
  }

  function openMobileDeck() {
   if (deck.classList.contains("is-mobile-open")) {
    if (deck.classList.contains("is-mobile-closing") || deck.classList.contains("is-mobile-reversing-opening")) {
     resumeMobileDeck();
    }
    return;
   }
   if (mobileCloseTimer !== null) {
    window.clearTimeout(mobileCloseTimer);
    mobileCloseTimer = null;
   }
   clearMobileOpenTimer();
   mobileMotionToken += 1;
   deck.classList.remove("is-mobile-settled");
   deck.classList.remove("is-mobile-closing");
   var sourceMetrics = platformCards.map(function (card) {
    var metric = getCardLayoutMetric(card);
    var styles = window.getComputedStyle(card);
    metric.borderColor = styles.borderColor;
    metric.boxShadow = styles.boxShadow;
    return metric;
   });
   setMobileDeckGeometry(sourceMetrics);
   lockMobileDeckScroll();
   openMobileHistoryEntry();
   deck.classList.add("is-mobile-open");
   mobileOpenTimer = window.setTimeout(function () {
    mobileOpenTimer = null;
    if (deck.classList.contains("is-mobile-open") && !deck.classList.contains("is-mobile-closing")) {
     deck.classList.add("is-mobile-settled");
    }
   }, mobileMotionFallbackDuration);
  }

  function preventMobileDeckScroll(event) {
   if (
    deck.classList.contains("is-mobile-open")
    && !deck.classList.contains("is-mobile-closing")
    && !deck.classList.contains("is-mobile-reversing-opening")
   ) {
    event.preventDefault();
   }
  }

  deck.addEventListener("pointerenter", function (event) {
   if ((!event.pointerType || event.pointerType === "mouse") && (!deck.classList.contains("is-collapsing") || isInsideCompactHoverZone(event.clientX, event.clientY))) {
    expandDeck();
   }
  }, { passive: true });

  function handleReviewPointerMove(event) {
   if (event.pointerType && event.pointerType !== "mouse") {
    clearGlow();
    return;
   }
   pointerX = event.clientX;
   pointerY = event.clientY;
   if (deck.classList.contains("is-collapsing")) {
    clearGlow();
    if (isInsideCompactHoverZone(pointerX, pointerY)) {
     expandDeck();
    }
    return;
   }
   var hoveredCard = getCardAtPointer(pointerX, pointerY);
   if (hoveredCard instanceof HTMLElement) {
    expandDeck();
    if (glowCard !== hoveredCard) {
     resetCardTilt(glowCard);
     glowCard = hoveredCard;
    }
    if (glowFrame === null) {
     glowFrame = window.requestAnimationFrame(paintGlow);
    }
    return;
   }
   if (isInsideExpandedHoverZone(pointerX, pointerY)) {
    clearGlow();
    return;
   }
   if (!deck.classList.contains("is-expanded") && !deck.classList.contains("is-pointer-active")) {
    return;
   }
   clearGlow();
   collapseIfPointerOutside();
  }

  document.addEventListener("pointermove", handleReviewPointerMove, { passive: true });

  deck.addEventListener("pointercancel", clearGlow, { passive: true });
  deck.addEventListener("focusin", expandDeck);
  deck.addEventListener("focusout", function () {
   window.setTimeout(collapseDeck, 0);
  });
  deck.addEventListener("click", function (event) {
   if (!mobileDeckMedia.matches || !(event.target instanceof Element)) {
    return;
   }
   var card = event.target.closest("[data-review-platform-card]");
   if (!(card instanceof HTMLElement)) {
    return;
   }
   if (deck.classList.contains("is-mobile-open")) {
    if (deck.classList.contains("is-mobile-closing") || deck.classList.contains("is-mobile-reversing-opening")) {
     event.preventDefault();
     openMobileDeck();
    }
    return;
   }
   event.preventDefault();
   openMobileDeck();
  });
  if (surface instanceof HTMLElement) {
   surface.addEventListener("click", function (event) {
    if (!mobileDeckMedia.matches || !deck.classList.contains("is-mobile-open")) {
     return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (deck.classList.contains("is-mobile-closing") || deck.classList.contains("is-mobile-reversing-opening")) {
     resumeMobileDeck();
    } else {
     closeMobileDeck();
    }
   });
  }
  if (mobileCloseButton instanceof HTMLButtonElement) {
   mobileCloseButton.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    closeMobileDeck();
   });
  }
  window.addEventListener("popstate", function () {
   if (mobileHistoryIgnorePopState) {
    mobileHistoryIgnorePopState = false;
    mobileHistoryBackPending = false;
    if (mobileHistoryReopenPending && deck.classList.contains("is-mobile-open")) {
     mobileHistoryReopenPending = false;
     openMobileHistoryEntry();
    }
    return;
   }
   if (!mobileHistoryEntryActive) {
    return;
   }
   mobileHistoryEntryActive = false;
   mobileHistoryBackPending = false;
   mobileHistoryReopenPending = false;
   if (deck.classList.contains("is-mobile-open")) {
    closeMobileDeck(true);
   }
  });
  document.addEventListener("keydown", function (event) {
   if (event.key === "Escape" && deck.classList.contains("is-mobile-open")) {
    closeMobileDeck();
   }
  });
  document.addEventListener("touchmove", preventMobileDeckScroll, { passive: false });
  document.addEventListener("wheel", preventMobileDeckScroll, { passive: false });
  window.addEventListener("resize", function () {
   requestExpandedGeometry();
   if (deck.classList.contains("is-mobile-open")) {
    setMobileDeckGeometry();
   }
  }, { passive: true });
  window.addEventListener("blur", collapseDeck);
 }

  function setupHomeReviews() {
  var reviewsShell = document.querySelector("[data-home-reviews]");
  if (!(reviewsShell instanceof HTMLElement) || typeof window.HBCarouselController !== "function") return;

  var carouselRoot = reviewsShell.querySelector("[data-js-carousel]");
  var track = reviewsShell.querySelector("[data-js-carousel-track]");
  var reviewItems = Array.prototype.slice.call(reviewsShell.querySelectorAll(".home-review-item"));
  if (!(carouselRoot instanceof HTMLElement) || !(track instanceof HTMLElement) || reviewItems.length < 2) return;

  var programmaticScrollUntil = 0;
  var nativeScrollTimer = null;
  var controller;

  function getReviewItemsInDomOrder() {
   return Array.prototype.slice.call(track.querySelectorAll(".home-review-item"));
  }

  function getReviewColumnLefts() {
   return getReviewItemsInDomOrder().reduce(function (positions, item) {
    var position = item.offsetLeft;
    if (!positions.some(function (currentPosition) { return Math.abs(currentPosition - position) <= 1; })) {
     positions.push(position);
    }
    return positions;
   }, []).sort(function (first, second) { return first - second; });
  }

  function navigateReviews(direction, source) {
   if (!controller || controller.getMaxIndex() < 1) return;

   if (direction > 0) {
    controller.next({ source: source, manual: true });
   } else {
    controller.previous({ source: source, manual: true });
   }
  }

  function handleReviewKeydown(event) {
   if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
   if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
   event.preventDefault();
   event.stopImmediatePropagation();
   navigateReviews(event.key === "ArrowLeft" ? -1 : 1, "keyboard");
  }

  track.addEventListener("keydown", handleReviewKeydown);

  function getReviewVisibleColumnCount() {
   return getVisibleCarouselItemCount(track, reviewItems);
  }

  function getReviewScrollLeft(index) {
   var columns = getReviewColumnLefts();
   var trackStyles = window.getComputedStyle(track);
   var scrollPadding = parseFloat(trackStyles.scrollPaddingInlineStart) || 0;
   var columnLeft = columns[index] || 0;
   return Math.max(0, Math.min(track.scrollWidth - track.clientWidth, columnLeft - scrollPadding));
  }

  function getNearestReviewIndex(maximum) {
   var nearestIndex = 0;
   var nearestDistance = Infinity;
   for (var index = 0; index <= maximum; index += 1) {
    var distance = Math.abs(track.scrollLeft - getReviewScrollLeft(index));
    if (distance < nearestDistance) {
     nearestDistance = distance;
     nearestIndex = index;
    }
   }
   return nearestIndex;
  }

  var previousButton = reviewsShell.querySelector("[data-home-review-prev]");
  var nextButton = reviewsShell.querySelector("[data-home-review-next]");

  controller = new window.HBCarouselController(carouselRoot, {
   autoplay: false,
   initialIndex: 0,
   loop: false,
   manageSlideState: false,
   pauseOnFocus: false,
   pauseOnHover: false,
   swipe: true,
   allowMouseSwipe: false,
   track: track,
   slides: reviewItems,
   previousButton: previousButton,
   nextButton: nextButton,
   keyboardTarget: track,
   swipeTarget: track,
   getMaxIndex: function () {
    return Math.max(0, getReviewColumnLefts().length - getReviewVisibleColumnCount());
   },
   render: function (state) {
    programmaticScrollUntil = Date.now() + (state.behavior === "smooth" ? 520 : 80);
    track.scrollTo({
     left: getReviewScrollLeft(state.index),
     behavior: state.behavior
    });
   },
   onSwipeCommit: function (detail) {
    navigateReviews(detail.deltaX > 0 ? -1 : 1, "swipe");
    return true;
   },
   onChange: function (index) {
    var activeColumn = getReviewColumnLefts()[index];
    if (!Number.isFinite(activeColumn)) return;
    reviewItems.forEach(function (item) {
     item.classList.toggle("is-current-review", Math.abs(item.offsetLeft - activeColumn) <= 1);
    });
   }
  });

  track.addEventListener("scroll", function () {
   if (Date.now() < programmaticScrollUntil) return;
   if (nativeScrollTimer !== null) window.clearTimeout(nativeScrollTimer);
   nativeScrollTimer = window.setTimeout(function () {
    nativeScrollTimer = null;
    var nearestIndex = getNearestReviewIndex(controller.getMaxIndex());
    if (nearestIndex !== controller.index) {
     controller.goTo(nearestIndex, { source: "scroll", manual: true, behavior: "auto" });
    }
   }, 140);
  }, { passive: true });
 }

 function setupSocialVideoFeed() {
  var track = document.querySelector("[data-social-video-track]");
  if (!(track instanceof HTMLElement)) {
   return;
  }
  var feed = track.parentElement;
  if (!(feed instanceof HTMLElement)) {
   return;
  }

  // Add future social videos here after placing the file in redes-sociais/media-kit.
  var socialVideoItems = [
   {
    source: "media-kit/post-01.mp4",
    poster: "media-kit/post-01.webp",
    likes: "1.298",
    label: "Vídeo da HBnets no Instagram"
   },
   {
    source: "media-kit/post-02.mp4",
    poster: "media-kit/post-02.webp",
    likes: "842",
    label: "Vídeo da HBnets no Instagram"
   },
   {
    source: "media-kit/post-03.mp4",
    poster: "media-kit/post-03.webp",
    likes: "679",
    label: "Vídeo da HBnets no Instagram"
   },
   {
    source: "media-kit/post-04.mp4",
    poster: "media-kit/post-04.webp",
    likes: "914",
    label: "Vídeo da HBnets no Instagram"
   },
   {
    source: "media-kit/post-05.mp4",
    poster: "media-kit/post-05.webp",
    likes: "1.126",
    label: "Vídeo da HBnets no Instagram"
   },
   {
    source: "media-kit/post-06.mp4",
    poster: "media-kit/post-06.webp",
    likes: "758",
    label: "Vídeo da HBnets no Instagram"
   }
  ];
  var minimumBaseCards = 12;
  var baseItems = [];
  var allItems = [];
 var cards = [];
 var activeCard = null;
  var playingCard = null;
  var carouselResumeTimer = null;
  var feedIsVisible = false;
  var mobileCarouselQuery = window.matchMedia("(max-width: 767px)");
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileCarouselFrame = null;
  var mobileCarouselLastFrame = 0;
  var mobileCarouselLoopWidth = 0;
  var mobileCarouselPausedUntil = 0;
  var mobilePointerIsDown = false;
  var mobilePointerStartX = 0;
  var mobilePointerMoved = false;
  var mobileIgnoreClickUntil = 0;
  var mobileCarouselSpeed = 58;

  while (baseItems.length < Math.max(minimumBaseCards, socialVideoItems.length)) {
   baseItems.push(socialVideoItems[baseItems.length % socialVideoItems.length]);
  }
  allItems = baseItems.concat(baseItems);
  track.replaceChildren();

  function createLikes(likesCount) {
   var likes = document.createElement("span");
   var heart = document.createElement("span");
   var count = document.createElement("span");
   likes.className = "social-reel__likes";
   likes.setAttribute("aria-hidden", "true");
   heart.className = "social-reel__likes-heart";
   heart.textContent = "♥";
   count.textContent = likesCount;
   likes.appendChild(heart);
   likes.appendChild(count);
   return likes;
  }

  function createPlayerControls() {
   var controls = document.createElement("div");
   var currentTime = document.createElement("span");
   var progress = document.createElement("input");
   var progressRow = document.createElement("div");

   controls.className = "social-reel__player-controls";
   currentTime.textContent = "0:00 / 0:00";
   currentTime.setAttribute("data-social-current-time", "");
   progress.className = "social-reel__progress";
   progress.type = "range";
   progress.min = "0";
   progress.max = "0";
   progress.value = "0";
   progress.step = "0.1";
   // O controle só aparece com o vídeo tocando; antes disso ele fica fora da ordem do teclado.
   progress.tabIndex = -1;
   progressRow.className = "social-reel__progress-row";
   progressRow.appendChild(currentTime);
   controls.appendChild(progressRow);
   controls.appendChild(progress);

   return controls;
  }

  var playIconMarkup = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.14v13.72L19 12z"></path></svg>';
  var stopIconMarkup = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"></rect></svg>';

  function feedHasKeyboardFocus() {
   try {
    return Boolean(feed.querySelector(":focus-visible"));
   } catch (error) {
    return false;
   }
  }

  function isSameLoopCard(card, otherCard) {
   if (!card || !otherCard) {
    return false;
   }
   return card === otherCard
    || (mobileCarouselQuery.matches && Math.abs(cards.indexOf(card) - cards.indexOf(otherCard)) === baseItems.length);
  }

  function syncPlaybackControls() {
   cards.forEach(function (card) {
    var button = card.querySelector(".social-reel__sound-toggle");
    var progress = card.querySelector(".social-reel__progress");
    var videoName = card.getAttribute("data-social-video-name") || "vídeo";
    var isPlaying = isSameLoopCard(card, playingCard);
    var isVisualRepeat = card.getAttribute("aria-hidden") === "true";

    if (button instanceof HTMLButtonElement) {
     button.setAttribute("aria-label", (isPlaying ? "Parar o " : "Assistir ao ") + videoName);
     button.innerHTML = isPlaying ? stopIconMarkup : playIconMarkup;
    }
    if (progress instanceof HTMLInputElement) {
     progress.tabIndex = card === playingCard && !isVisualRepeat ? 0 : -1;
    }
   });
  }

  function formatVideoTime(seconds) {
   var totalSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
   var minutes = Math.floor(totalSeconds / 60);
   var remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
   return minutes + ":" + remainingSeconds;
  }

  function updateVideoProgress(progress, video) {
   if (!(progress instanceof HTMLInputElement) || !(video instanceof HTMLVideoElement)) {
    return;
   }

   var duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
   var fill = duration > 0 ? Math.min(100, Math.max(0, (video.currentTime / duration) * 100)) : 0;
   progress.style.setProperty("--social-progress-fill", fill.toFixed(2) + "%");
  }

  function randomBetween(minimum, maximum) {
   return minimum + Math.random() * (maximum - minimum);
  }

  function randomizeLoadingIndicator(indicator) {
   var duration = Math.round(randomBetween(1800, 2600));
   var startsLater = Math.random() < 0.34;
   var delay = startsLater
    ? Math.round(randomBetween(120, 520))
    : -Math.round(randomBetween(0, duration));

   indicator.style.setProperty("--social-loader-duration", duration + "ms");
   indicator.style.setProperty("--social-loader-delay", delay + "ms");
   indicator.style.setProperty("--social-loader-start-x", randomBetween(-7, 1).toFixed(2) + "%");
   indicator.style.setProperty("--social-loader-end-x", randomBetween(1, 8).toFixed(2) + "%");
   indicator.style.setProperty("--social-loader-travel", randomBetween(202, 228).toFixed(2) + "%");
   indicator.style.setProperty("--social-loader-angle", randomBetween(-10.5, -5.5).toFixed(2) + "deg");
  }

  allItems.forEach(function (item, index) {
   // As repetições existem só para o carrossel parecer contínuo: leitores de tela e teclado veem cada vídeo uma vez.
   var isVisualRepeat = index >= socialVideoItems.length;
   var videoNumber = socialVideoItems.indexOf(item) + 1;
   var videoName = "vídeo " + videoNumber + " de " + socialVideoItems.length;
   var card = document.createElement("article");
   var video = document.createElement("video");
   var loadingIndicator = document.createElement("span");
   var pauseHint = document.createElement("span");
   var playButton = document.createElement("button");
   var controls = createPlayerControls();
   var progress = controls.querySelector(".social-reel__progress");
   var currentTime = controls.querySelector("[data-social-current-time]");

    card.className = "social-reel social-reel--video is-video-idle";
    card.setAttribute("data-social-video-card", "");
    card.setAttribute("data-social-video-name", videoName);
    if (isVisualRepeat) {
     card.setAttribute("aria-hidden", "true");
    } else {
     card.setAttribute("aria-label", item.label + " (" + videoNumber + " de " + socialVideoItems.length + "), " + item.likes + " curtidas");
   }

   video.className = "social-reel__video";
   video.muted = true;
   video.defaultMuted = true;
   video.playsInline = true;
   video.poster = item.poster;
   // O arquivo só entra no elemento quando a pessoa inicia a reprodução.
   video.preload = "none";
   video.setAttribute("data-social-video-source", item.source);
   video.setAttribute("data-social-post-video", "");
   video.setAttribute("aria-label", item.label + " (" + videoNumber + " de " + socialVideoItems.length + ")");

   loadingIndicator.className = "social-reel__loading-indicator";
   loadingIndicator.setAttribute("aria-hidden", "true");
   randomizeLoadingIndicator(loadingIndicator);
   pauseHint.className = "social-reel__pause-hint";
   pauseHint.textContent = window.matchMedia("(hover: none)").matches ? "Toque para parar" : "Clique para parar";
   pauseHint.setAttribute("aria-hidden", "true");

   playButton.className = "social-reel__sound-toggle";
   playButton.type = "button";
   playButton.tabIndex = isVisualRepeat ? -1 : 0;
   playButton.setAttribute("aria-label", "Assistir ao " + videoName);
   playButton.innerHTML = playIconMarkup;

   card.appendChild(video);
   card.appendChild(loadingIndicator);
   card.appendChild(pauseHint);
   card.appendChild(createLikes(item.likes));
   card.appendChild(playButton);
   progress.setAttribute("aria-label", "Avanço do " + videoName);
   card.appendChild(controls);
   track.appendChild(card);
   cards.push(card);

   video.addEventListener("loadstart", function () {
    card.classList.add("is-video-loading");
    card.classList.remove("is-video-error");
   });

   video.addEventListener("waiting", function () {
    if (!video.paused) {
     card.classList.add("is-video-buffering");
    }
   });

   video.addEventListener("stalled", function () {
    if (!video.paused) {
     card.classList.add("is-video-buffering");
    }
   });

   video.addEventListener("loadeddata", function () {
    card.classList.add("is-video-ready");
    card.classList.remove("is-video-loading");
    card.classList.remove("is-video-error");
   });

   video.addEventListener("canplay", function () {
    card.classList.add("is-video-ready");
    card.classList.remove("is-video-loading");
    card.classList.remove("is-video-buffering");
    card.classList.remove("is-video-error");
    currentTime.textContent = formatVideoTime(video.currentTime) + " / " + formatVideoTime(video.duration);
    progress.max = String(Number.isFinite(video.duration) ? video.duration : 0);
    updateVideoProgress(progress, video);
   });

   video.addEventListener("playing", function () {
    card.classList.remove("is-video-loading");
    card.classList.remove("is-video-buffering");
   });

   video.addEventListener("pause", function () {
    card.classList.remove("is-video-buffering");
   });

   video.addEventListener("error", function () {
    card.classList.add("is-video-error");
    card.classList.remove("is-video-ready");
    card.classList.remove("is-video-loading");
    card.classList.remove("is-video-buffering");
    if (playingCard === card) {
     resetPlayback(card);
    }
   });

   video.addEventListener("timeupdate", function () {
    currentTime.textContent = formatVideoTime(video.currentTime) + " / " + formatVideoTime(video.duration);
    progress.value = String(video.currentTime);
    progress.setAttribute("aria-valuetext", currentTime.textContent);
    updateVideoProgress(progress, video);
   });

   video.addEventListener("ended", function () {
    if (playingCard === card) {
     endPlayback(card);
    } else {
     video.pause();
    }
   });

   playButton.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();
    toggleCardPlayback(card);
   });

   card.addEventListener("click", function (event) {
    if (event.target && event.target.closest("button, input")) {
     return;
    }
    toggleCardPlayback(card);
   });

   controls.addEventListener("click", function (event) {
    event.stopPropagation();
   });

   progress.addEventListener("input", function (event) {
    event.stopPropagation();
    if (Number.isFinite(video.duration)) {
     video.currentTime = Number(progress.value);
     currentTime.textContent = formatVideoTime(video.currentTime) + " / " + formatVideoTime(video.duration);
     updateVideoProgress(progress, video);
    }
   });

  });

  function refreshMobileCarouselLoopWidth() {
   var firstCard = cards[0];
   var firstClone = cards[baseItems.length];
   if (!(firstCard instanceof HTMLElement) || !(firstClone instanceof HTMLElement)) {
    mobileCarouselLoopWidth = 0;
    return;
   }

   var loopWidth = firstClone.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
   mobileCarouselLoopWidth = Number.isFinite(loopWidth) && loopWidth > 0 ? loopWidth : 0;
   updateDesktopCarousel();
  }

  function updateDesktopCarousel() {
   var shouldAnimate = !mobileCarouselQuery.matches
    && feedIsVisible
    && !document.hidden
    && !feedHasKeyboardFocus()
    && !reducedMotionQuery.matches
    && mobileCarouselLoopWidth > 0;

   track.classList.toggle("is-marquee-active", shouldAnimate);
   if (!shouldAnimate) {
    return;
   }

   track.style.setProperty("--social-marquee-distance", mobileCarouselLoopWidth.toFixed(2) + "px");
   track.style.setProperty("--social-marquee-duration", Math.max(24, mobileCarouselLoopWidth / 80).toFixed(2) + "s");
  }

  function normalizeMobileCarouselPosition() {
   if (mobileCarouselLoopWidth <= 0) {
    refreshMobileCarouselLoopWidth();
   }
   if (mobileCarouselLoopWidth <= 0) {
    return;
   }

   while (feed.scrollLeft >= mobileCarouselLoopWidth) {
    feed.scrollLeft -= mobileCarouselLoopWidth;
   }
  }

  function runMobileCarousel(timestamp) {
   mobileCarouselFrame = window.requestAnimationFrame(runMobileCarousel);

   if (!feedIsVisible || document.hidden) {
    mobileCarouselLastFrame = timestamp;
    return;
   }

   if (!mobileCarouselQuery.matches) {
    mobileCarouselLastFrame = timestamp;
    return;
   }

   if (
    mobilePointerIsDown
    || playingCard
    || timestamp < mobileCarouselPausedUntil
    || feedHasKeyboardFocus()
   ) {
    mobileCarouselLastFrame = timestamp;
    return;
   }

   if (!mobileCarouselLastFrame) {
    mobileCarouselLastFrame = timestamp;
    return;
   }

   var elapsed = Math.min(timestamp - mobileCarouselLastFrame, 64);
   var carouselSpeed = mobileCarouselQuery.matches ? mobileCarouselSpeed : 80;
   feed.scrollLeft += carouselSpeed * (elapsed / 1000);
   normalizeMobileCarouselPosition();
   mobileCarouselLastFrame = timestamp;
  }

  function startMobileCarousel() {
   if (!mobileCarouselQuery.matches) {
    updateDesktopCarousel();
    return;
   }

   if (mobileCarouselFrame !== null) {
    return;
   }

   refreshMobileCarouselLoopWidth();
   mobileCarouselLastFrame = 0;
   mobileCarouselFrame = window.requestAnimationFrame(runMobileCarousel);
  }

  function stopMobileCarousel() {
   if (mobileCarouselFrame !== null) {
    window.cancelAnimationFrame(mobileCarouselFrame);
    mobileCarouselFrame = null;
   }
   mobileCarouselLastFrame = 0;
  }

  function finishMobilePointer() {
   if (!mobilePointerIsDown) {
    return;
   }

   mobilePointerIsDown = false;
   mobileCarouselPausedUntil = performance.now() + 700;
   mobileCarouselLastFrame = 0;
   if (mobilePointerMoved) {
    mobileIgnoreClickUntil = performance.now() + 350;
   }
  }

  feed.addEventListener("pointerdown", function (event) {
   if (!mobileCarouselQuery.matches) {
    return;
   }

   mobilePointerIsDown = true;
   mobilePointerStartX = event.clientX;
   mobilePointerMoved = false;
  }, { passive: true });

  feed.addEventListener("pointermove", function (event) {
   if (mobilePointerIsDown && Math.abs(event.clientX - mobilePointerStartX) > 8) {
    mobilePointerMoved = true;
   }
  }, { passive: true });

  feed.addEventListener("focusin", function (event) {
   if (!feedHasKeyboardFocus()) {
    return;
   }

   updateDesktopCarousel();
   var focusedCard = event.target instanceof Element ? event.target.closest("[data-social-video-card]") : null;
   if (focusedCard instanceof HTMLElement && typeof focusedCard.scrollIntoView === "function") {
    focusedCard.scrollIntoView({ block: "nearest", inline: "nearest" });
   }
  });

  feed.addEventListener("focusout", function () {
   window.setTimeout(function () {
    if (feedHasKeyboardFocus()) {
     return;
    }
    if (!mobileCarouselQuery.matches) {
     feed.scrollLeft = 0;
    }
    updateDesktopCarousel();
   }, 0);
  });

  window.addEventListener("pointerup", finishMobilePointer, { passive: true });
  window.addEventListener("pointercancel", finishMobilePointer, { passive: true });

  feed.addEventListener("click", function (event) {
   if (performance.now() < mobileIgnoreClickUntil) {
    event.preventDefault();
    event.stopPropagation();
   }
  }, true);

  function handleMobileCarouselModeChange() {
   stopMobileCarousel();
   track.classList.remove("is-marquee-active");
   track.style.removeProperty("--social-marquee-distance");
   track.style.removeProperty("--social-marquee-duration");
   feed.scrollLeft = 0;
   refreshMobileCarouselLoopWidth();
   if (feedIsVisible && !document.hidden) {
    startMobileCarousel();
   }
  }

  if (typeof mobileCarouselQuery.addEventListener === "function") {
   mobileCarouselQuery.addEventListener("change", handleMobileCarouselModeChange);
  } else if (typeof mobileCarouselQuery.addListener === "function") {
   mobileCarouselQuery.addListener(handleMobileCarouselModeChange);
  }

  window.addEventListener("resize", refreshMobileCarouselLoopWidth, { passive: true });

  function handleReducedMotionChange() {
   stopMobileCarousel();
   updateDesktopCarousel();
   if (feedIsVisible && !document.hidden) {
    startMobileCarousel();
   }
  }

  if (typeof reducedMotionQuery.addEventListener === "function") {
   reducedMotionQuery.addEventListener("change", handleReducedMotionChange);
  } else if (typeof reducedMotionQuery.addListener === "function") {
   reducedMotionQuery.addListener(handleReducedMotionChange);
  }

  function stopVideoCard(card) {
   var video = card.querySelector("[data-social-post-video]");
   if (!(video instanceof HTMLVideoElement)) {
    return;
   }

   video.pause();
   video.muted = true;
   if (video.readyState > 0) {
    try {
     video.currentTime = 0;
    } catch (error) {
     // Some browsers do not allow seeking until metadata is available.
    }
   }
   card.classList.remove("is-active-video");
   card.classList.remove("is-playing");
   releaseVideoSource(card);
  }

  function ensureVideoSource(card, preloadMode) {
   var video = card.querySelector("[data-social-post-video]");
   if (!(video instanceof HTMLVideoElement)) {
    return null;
   }

   var source = video.getAttribute("data-social-video-source");
   var requestedPreload = preloadMode === "auto" ? "auto" : "metadata";

   if (!video.getAttribute("src") && source) {
    card.classList.remove("is-video-idle");
    card.classList.add("is-video-loading");
    video.preload = requestedPreload;
    video.src = source;
    video.load();
   } else if (requestedPreload === "auto" && video.preload !== "auto") {
    video.preload = "auto";
   }

   return video;
  }

  function releaseVideoSource(card) {
   var video = card.querySelector("[data-social-post-video]");
   if (!(video instanceof HTMLVideoElement) || !video.getAttribute("src")) {
    return;
   }

   video.pause();
   video.removeAttribute("src");
   video.preload = "none";
   video.load();
   card.classList.remove("is-video-ready");
   card.classList.remove("is-video-buffering");
   card.classList.remove("is-video-error");
   card.classList.remove("is-video-loading");
   card.classList.add("is-video-idle");
  }

  function pausePreviewVideos(exceptCard) {
   cards.forEach(function (card) {
    var video = card.querySelector("[data-social-post-video]");
    if (!(video instanceof HTMLVideoElement) || card === exceptCard) {
     return;
    }

    video.pause();
    video.muted = true;
   });
  }

  function pauseOtherVideoCards(exceptCard) {
   cards.forEach(function (card) {
    if (card === exceptCard) {
     return;
    }

    var video = card.querySelector("[data-social-post-video]");
    if (video instanceof HTMLVideoElement) {
     video.pause();
     video.muted = true;
    }

    card.classList.remove("is-active-video");
    card.classList.remove("is-playing");
   });
  }

  function setActiveCard(card) {
   if (activeCard === card) {
    return;
   }

   cards.forEach(function (otherCard) {
    otherCard.classList.toggle("is-active-video", otherCard === card);
    if (otherCard !== card) {
     releaseVideoSource(otherCard);
    }
   });
   activeCard = card;
  }

  function getMobilePlaybackCard(card) {
   if (!mobileCarouselQuery.matches) {
    return card;
   }

   if (mobileCarouselLoopWidth <= 0) {
    refreshMobileCarouselLoopWidth();
   }

   var cardIndex = cards.indexOf(card);
   if (cardIndex < 0 || mobileCarouselLoopWidth <= 0) {
    return card;
   }

   var feedBounds = feed.getBoundingClientRect();
   var cardBounds = card.getBoundingClientRect();
   var centeredScrollLeft = feed.scrollLeft
    + (cardBounds.left + (cardBounds.width / 2))
    - (feedBounds.left + (feedBounds.width / 2));
   var maximumScrollLeft = Math.max(0, feed.scrollWidth - feed.clientWidth);

   if (centeredScrollLeft < 0 && cardIndex < baseItems.length) {
    var matchingClone = cards[cardIndex + baseItems.length];
    if (matchingClone instanceof HTMLElement) {
     feed.scrollLeft += mobileCarouselLoopWidth;
     return matchingClone;
    }
   }

   if (centeredScrollLeft > maximumScrollLeft && cardIndex >= baseItems.length) {
    var matchingOriginal = cards[cardIndex - baseItems.length];
    if (matchingOriginal instanceof HTMLElement) {
     feed.scrollLeft -= mobileCarouselLoopWidth;
     return matchingOriginal;
    }
   }

   return card;
  }

  function centerMobilePlaybackCard(card) {
   if (!mobileCarouselQuery.matches) {
    return;
   }

   var feedBounds = feed.getBoundingClientRect();
   var cardBounds = card.getBoundingClientRect();
   var targetScrollLeft = feed.scrollLeft
    + (cardBounds.left + (cardBounds.width / 2))
    - (feedBounds.left + (feedBounds.width / 2));
   var maximumScrollLeft = Math.max(0, feed.scrollWidth - feed.clientWidth);
   targetScrollLeft = Math.max(0, Math.min(targetScrollLeft, maximumScrollLeft));

   if (typeof feed.scrollTo === "function") {
    feed.scrollTo({
     left: targetScrollLeft,
     behavior: "smooth"
    });
   } else {
    feed.scrollLeft = targetScrollLeft;
   }
  }

  function startPlayback(card) {
   card = getMobilePlaybackCard(card);
   var video = ensureVideoSource(card, "auto");
   if (!(video instanceof HTMLVideoElement)) {
    return;
   }

   if (carouselResumeTimer !== null) {
    window.clearTimeout(carouselResumeTimer);
    carouselResumeTimer = null;
   }
   track.classList.remove("is-video-resuming");

   pauseOtherVideoCards(card);
   pausePreviewVideos(card);

   if (playingCard && playingCard !== card) {
    playingCard = null;
   }
   setActiveCard(card);
   playingCard = card;
   track.classList.add("is-video-playing");
   card.classList.add("is-playing");
   syncPlaybackControls();
   centerMobilePlaybackCard(card);
   video.muted = false;
   if (video.readyState > 0) {
    try {
     video.currentTime = 0;
    } catch (error) {
     // Metadata can still be loading when playback starts.
    }
   }

   video.play().catch(function () {
    if (playingCard === card) {
     resetPlayback(card);
    }
   });
  }

  function resumeCarouselAfterPreview() {
   if (carouselResumeTimer !== null) {
    window.clearTimeout(carouselResumeTimer);
   }

    track.classList.add("is-video-resuming");
    carouselResumeTimer = window.setTimeout(function () {
     carouselResumeTimer = null;
     track.classList.remove("is-video-playing");
     track.classList.remove("is-video-resuming");
    }, 260);
  }

  function resetPlayback(card) {
   var video = card.querySelector("[data-social-post-video]");
   if (video instanceof HTMLVideoElement) {
    video.pause();
    video.muted = true;
    if (video.readyState > 0) {
     try {
      video.currentTime = 0;
     } catch (error) {
      // Metadata can still be loading when resetting the video.
     }
    }
   }

   card.classList.remove("is-playing");
   releaseVideoSource(card);
   if (playingCard === card) {
    playingCard = null;
    resumeCarouselAfterPreview();
   }
   syncPlaybackControls();
  }

  function toggleCardPlayback(card) {
   var video = card.querySelector("[data-social-post-video]");
   if (!(video instanceof HTMLVideoElement)) {
    return;
   }

   // No celular o vídeo pode tocar na cópia do cartão; o mesmo botão continua parando o vídeo.
   if (playingCard && playingCard !== card && isSameLoopCard(card, playingCard)) {
    card = playingCard;
    video = card.querySelector("[data-social-post-video]");
    if (!(video instanceof HTMLVideoElement)) {
     return;
    }
   }

   if (playingCard === card) {
    if (video.paused) {
     video.play().catch(function () {
      if (playingCard === card) {
       resetPlayback(card);
      }
     });
    } else {
     resetPlayback(card);
    }
    return;
   }

   startPlayback(card);
  }

  function endPlayback(card) {
   resetPlayback(card);
  }

  function startVideoMonitoring() {
   if (document.hidden) {
    return;
   }

   // The marquee must start running whenever the feed becomes visible without an active video.
   if (!playingCard) {
    track.classList.remove("is-video-playing");
    track.classList.remove("is-video-resuming");
   }

   refreshMobileCarouselLoopWidth();
   updateDesktopCarousel();
   startMobileCarousel();
  }

  function stopVideoMonitoring() {
   stopMobileCarousel();
   track.classList.remove("is-marquee-active");
   track.style.removeProperty("--social-marquee-distance");
   track.style.removeProperty("--social-marquee-duration");
   cards.forEach(stopVideoCard);
   activeCard = null;
   playingCard = null;
   if (carouselResumeTimer !== null) {
    window.clearTimeout(carouselResumeTimer);
    carouselResumeTimer = null;
   }
   track.classList.remove("is-video-playing");
   track.classList.remove("is-video-resuming");
   syncPlaybackControls();
  }

  if ("IntersectionObserver" in window) {
   var feedObserver = new IntersectionObserver(function (entries) {
    feedIsVisible = entries.some(function (entry) {
     return entry.isIntersecting;
    });

    if (feedIsVisible) {
     startVideoMonitoring();
    } else {
     stopVideoMonitoring();
    }
   }, { threshold: 0.2 });
   feedObserver.observe(feed);
  } else {
   feedIsVisible = true;
   startVideoMonitoring();
  }

  document.addEventListener("visibilitychange", function () {
   if (document.hidden) {
    stopVideoMonitoring();
   } else if (feedIsVisible) {
    startVideoMonitoring();
   }
  });

  window.addEventListener("scroll", function () {
   if (playingCard) {
    resetPlayback(playingCard);
   }
  }, { passive: true });
 }

  setupDeferredMap();
  setupReviewPlatformDeck();
  setupHomeReviews();
  setupInstagramAppLinks();
 setupSocialVideoFeed();

})();





(function () {
 function initHomeFaq() {
  var root = document.querySelector("[data-js-faq]");
  if (!(root instanceof HTMLElement)) return;

  var details = Array.prototype.slice.call(root.querySelectorAll("[data-js-faq-item]"));
  if (!details.length) return;

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var animationDuration = 420;

  function syncQuestionState(question) {
   question.classList.toggle("is-open", question.open);

   var answer = question.querySelector(".faq-home-answer");
   if (answer) {
    answer.toggleAttribute("inert", !question.open);
    answer.setAttribute("aria-hidden", String(!question.open));
   }
  }

  function clearQuestionAnimation(question) {
   if (question._faqAnimationTimer) {
    window.clearTimeout(question._faqAnimationTimer);
    question._faqAnimationTimer = null;
   }
  }

  function getQuestionAnswer(question) {
   return question.querySelector(".faq-home-answer");
  }

  function finishQuestionOpen(question) {
   clearQuestionAnimation(question);
   question.classList.remove("is-opening");

   var answer = getQuestionAnswer(question);
   if (answer && question.open) {
    answer.style.maxHeight = answer.scrollHeight + "px";
   }
  }

  function finishQuestionClose(question) {
   clearQuestionAnimation(question);
   question.open = false;
   question.classList.remove("is-closing", "is-opening");

   var answer = getQuestionAnswer(question);
   if (answer) {
    answer.style.maxHeight = "";
   }

   syncQuestionState(question);
  }

  function openQuestion(question) {
   var answer = getQuestionAnswer(question);
   var wasClosing = question.classList.contains("is-closing");
   var currentHeight = answer ? answer.getBoundingClientRect().height : 0;

   clearQuestionAnimation(question);
   question.classList.remove("is-closing");
   question.classList.add("is-opening");
   question.open = true;
   syncQuestionState(question);

   if (!answer) {
    question.classList.remove("is-opening");
    return;
   }

   if (prefersReducedMotion.matches) {
    answer.style.maxHeight = answer.scrollHeight + "px";
    finishQuestionOpen(question);
    return;
   }

   answer.style.maxHeight = (wasClosing ? currentHeight : 0) + "px";
   answer.offsetHeight;
   window.requestAnimationFrame(function () {
    if (!question.open || question.classList.contains("is-closing")) {
     return;
    }

    answer.style.maxHeight = answer.scrollHeight + "px";
   });
   question._faqAnimationTimer = window.setTimeout(function () {
    finishQuestionOpen(question);
   }, animationDuration + 40);
  }

  function closeQuestion(question) {
   var answer = getQuestionAnswer(question);
   if (!question.open && !question.classList.contains("is-closing")) {
    return;
   }

   clearQuestionAnimation(question);
   question.classList.remove("is-opening");

   if (prefersReducedMotion.matches) {
    question.open = false;
    question.classList.remove("is-closing");
    if (answer) {
     answer.style.maxHeight = "";
    }
    syncQuestionState(question);
    return;
   }

   question.classList.add("is-closing");
   if (answer) {
    var currentHeight = answer.getBoundingClientRect().height || answer.scrollHeight;
    answer.style.maxHeight = currentHeight + "px";
    answer.offsetHeight;
    answer.toggleAttribute("inert", true);
    answer.setAttribute("aria-hidden", "true");
    window.requestAnimationFrame(function () {
     if (question.classList.contains("is-closing")) {
      answer.style.maxHeight = "0px";
     }
    });
   }

   question._faqAnimationTimer = window.setTimeout(function () {
    finishQuestionClose(question);
   }, animationDuration + 40);
  }

  function toggleQuestion(question) {
   if (question.classList.contains("is-closing")) {
    openQuestion(question);
    return;
   }

   if (question.open) {
    closeQuestion(question);
    return;
   }

   details.forEach(function (otherQuestion) {
    if (otherQuestion !== question && otherQuestion.open) {
     closeQuestion(otherQuestion);
    }
   });
   openQuestion(question);
  }

  details.forEach(function (question) {
   syncQuestionState(question);
   question.addEventListener("toggle", function () {
    if (question.open) {
     details.forEach(function (otherQuestion) {
      if (otherQuestion !== question && otherQuestion.open) {
       closeQuestion(otherQuestion);
      }
     });
    }
    syncQuestionState(question);
   });

   var summary = question.querySelector("summary");
   if (summary) {
    summary.addEventListener("click", function (event) {
     event.preventDefault();
     toggleQuestion(question);
    });
   }
  });
 }

 function initFaqCoverageLink() {
  var links = Array.prototype.slice.call(document.querySelectorAll('.faq-home-answer__action[href="#cobertura"]'));
  var target = document.getElementById("cobertura");
  if (!links.length || !target) return;

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  links.forEach(function (link) {
   link.addEventListener("click", function (event) {
    event.preventDefault();
    target.scrollIntoView({
     behavior: prefersReducedMotion ? "auto" : "smooth",
     block: "center",
     inline: "nearest"
    });
    window.history.replaceState(null, "", "#cobertura");
   });
  });
 }

 function initHeroCoverageLink() {
  var links = Array.prototype.slice.call(document.querySelectorAll('.hero-slide__btn--secondary[href="#cobertura"]'));
  var target = document.getElementById("cobertura");
  if (!links.length || !target) return;

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var highlightStartTimer = null;
  var highlightEndTimer = null;

  function highlightCoverageTarget() {
   target.classList.remove("is-coverage-target-highlighted");
   void target.offsetWidth;
   target.classList.add("is-coverage-target-highlighted");

   if (highlightEndTimer !== null) {
    window.clearTimeout(highlightEndTimer);
   }

   highlightEndTimer = window.setTimeout(function () {
    target.classList.remove("is-coverage-target-highlighted");
    highlightEndTimer = null;
   }, prefersReducedMotion ? 1800 : 2300);
  }

  links.forEach(function (link) {
   link.addEventListener("click", function (event) {
    event.preventDefault();
    if (highlightStartTimer !== null) {
     window.clearTimeout(highlightStartTimer);
    }
    target.scrollIntoView({
     behavior: prefersReducedMotion ? "auto" : "smooth",
     block: "center",
     inline: "nearest"
    });
    window.history.replaceState(null, "", "#cobertura");
    highlightStartTimer = window.setTimeout(function () {
     highlightStartTimer = null;
     highlightCoverageTarget();
    }, prefersReducedMotion ? 0 : 420);
   });
  });
 }

 initHomeFaq();
 initFaqCoverageLink();
 initHeroCoverageLink();
})();




(function () {
 var paymentNoteSelector = [
  ".hb-home-practicality--easy .easy-journey__step--connected .easy-journey__payment-note-copy",
  ".hb-plans .easy-journey__payment-note-copy",
  ".form-page [data-form-payment-badge] .easy-journey__payment-note-copy",
  ".form-page .form-plan-catalog__benefits .easy-journey__payment-note-copy"
 ].join(", ");
 var paymentNotes = Array.prototype.slice.call(document.querySelectorAll(paymentNoteSelector));
 var comboBenefitLists = Array.prototype.slice.call(document.querySelectorAll(".hb-plans--combos .hb-plan-tier__benefits"));
 var comboBenefitCopies = [];
 comboBenefitLists.forEach(function (list) {
  comboBenefitCopies = comboBenefitCopies.concat(Array.prototype.slice.call(list.querySelectorAll(".easy-journey__payment-note-copy")));
 });
 var regularPaymentNotes = paymentNotes.filter(function (note) {
  return !note.closest(".hb-plan-tier__benefit");
 });
 var recommendedChoiceCopy = document.querySelector("[data-form-recommended-choice-copy]");
 if (!paymentNotes.length && !recommendedChoiceCopy) return;

 var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
 var desktopPaymentNoteHover = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
 var mobilePaymentNoteTap = window.matchMedia("(max-width: 767px)");
 var plansNavigationReplayPending = false;

 function preparePaymentNote(note) {
  var text = (note.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) return;

  // The text is read once by screen readers; the animated letters stay hidden from them.
  note.removeAttribute("aria-label");
  note.textContent = "";
  var spokenText = document.createElement("span");
  spokenText.className = "hb-visually-hidden easy-journey__payment-note-spoken";
  spokenText.textContent = text;
  note.appendChild(spokenText);
  var characterIndex = 0;
  text.split(" ").forEach(function (word, wordIndex) {
   if (wordIndex > 0) {
    note.appendChild(document.createTextNode(" "));
    characterIndex += 1;
   }

   var wordElement = document.createElement("span");
   wordElement.className = "easy-journey__payment-note-word";
   wordElement.setAttribute("aria-hidden", "true");

   Array.from(word).forEach(function (character) {
    var letter = document.createElement("span");
    letter.className = "easy-journey__payment-note-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.style.setProperty("--payment-note-letter-index", String(characterIndex));
    letter.textContent = character;
    wordElement.appendChild(letter);
    characterIndex += 1;
   });

   note.appendChild(wordElement);
  });
}

 function createPaymentConfettiFlight(index, particleCount) {
  var centeredIndex = index - ((particleCount - 1) / 2);
  var spread = centeredIndex * (1.68 / Math.max(1, particleCount - 1)) + (Math.random() - 0.5) * 0.24;
  var distance = 42 + Math.random() * 52;
  return {
   targetX: Math.sin(spread) * distance,
   targetY: 12 + Math.random() * 52,
   apexY: -(30 + Math.random() * 38),
   sway: (Math.random() - 0.5) * 14,
   duration: 860 + Math.random() * 540,
   spin: (Math.random() - 0.5) * 560
  };
 }

 function replayPaymentConfettiCone(paymentNote) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  var cone = paymentNote.querySelector(".payment-note-confetti-body");
  if (!cone) return;

  paymentNote.classList.remove("is-payment-note-confetti-replaying", "is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
  void cone.offsetWidth;
  paymentNote.classList.add("is-payment-note-confetti-replaying");
 }

 function startPaymentConfettiConeHover(paymentNote) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  var cone = paymentNote.querySelector(".payment-note-confetti-body");
  if (!cone) return;
  var coneAnimations = typeof cone.getAnimations === "function" ? cone.getAnimations() : [];
  if (paymentNote.classList.contains("is-payment-note-confetti-hovering") || coneAnimations.some(function (animation) {
   return animation.playState === "running";
  })) return;

  paymentNote.classList.remove("is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
  void cone.offsetWidth;
  paymentNote.classList.add("is-payment-note-confetti-hovering");
  return true;
 }

 function finishPaymentConfettiConeHover(paymentNote) {
  if (!paymentNote) return;
  paymentNote.classList.remove("is-payment-note-confetti-hovering");
  paymentNote.classList.add("is-payment-note-confetti-hover-ended");
 }

 function animatePaymentConfetti(paymentNote, keepPrevious, replayCone) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  if (replayCone) replayPaymentConfettiCone(paymentNote);
  var particles = Array.from(paymentNote.querySelectorAll(".payment-note-confetti-burst:not(.is-payment-note-confetti-clone)"));
  if (keepPrevious) {
   particles = particles.map(function (particle) {
    var clone = particle.cloneNode(true);
    clone.classList.add("is-payment-note-confetti-clone");
    particle.parentNode.appendChild(clone);
    return clone;
   });
  }
  var particleCount = particles.length;
  particles.forEach(function (particle, index) {
   var flight = createPaymentConfettiFlight(index, particleCount);
   var frames = [];
   for (var frame = 0; frame <= 60; frame += 1) {
    var progress = frame / 60;
    var x = flight.targetX * progress + flight.sway * Math.sin(progress * Math.PI * 2) * (1 - progress);
    var y = flight.apexY * Math.sin(Math.PI * progress) + flight.targetY * progress * progress;
    var flutter = 0.76 + 0.24 * Math.cos(progress * Math.PI * 4 + index);
    var opacity = progress < 0.08 ? progress / 0.08 : progress < 0.7 ? 1 : 1 - ((progress - 0.7) / 0.3);
    frames.push({
     offset: progress,
     opacity: opacity,
     transform: "translate(" + x + "px," + y + "px) rotate(" + (flight.spin * progress) + "deg) scaleX(" + flutter + ")"
    });
   }
   var animation = particle.animate(frames, { duration: flight.duration, easing: "linear", fill: "forwards" });
   if (particle.classList.contains("is-payment-note-confetti-clone")) {
    animation.finished.then(function () {
     particle.remove();
    }).catch(function () {});
   }
  });
 }

 function markPaymentNoteAsWritten(note) {
  if (note.dataset.paymentNoteWritten === "true") return;
  if (reducedMotion.matches) {
   note.dataset.paymentNoteWritten = "true";
   return;
  }
  var letters = Array.from(note.querySelectorAll(".easy-journey__payment-note-letter"));
  var lastLetter = letters[letters.length - 1];
  if (!lastLetter) {
   note.dataset.paymentNoteWritten = "true";
   return;
  }
  var completed = false;
  function complete() {
   if (completed) return;
   completed = true;
   lastLetter.removeEventListener("animationend", complete);
   note.dataset.paymentNoteWritten = "true";
   replayPlansPaymentNoteIfReady(note);
  }
  lastLetter.addEventListener("animationend", complete);
  var lastIndex = Number(lastLetter.style.getPropertyValue("--payment-note-letter-index")) || 0;
  window.setTimeout(complete, lastIndex * 18 + 620);
 }

 function replayPaymentNoteWave(note) {
  if (!note || note.dataset.paymentNoteWritten !== "true" || reducedMotion.matches || !Element.prototype.animate) return;
  var waveColor = window.getComputedStyle(note).getPropertyValue("--payment-note-wave-color").trim() || "#0168EE";
  var waveLayer = document.createElement("span");
  waveLayer.className = "easy-journey__payment-note-hover-wave-layer";
  waveLayer.setAttribute("aria-hidden", "true");
  Array.from(note.childNodes).forEach(function (node) {
   if (node.nodeType === 1 && node.classList.contains("easy-journey__payment-note-hover-wave-layer")) return;
   waveLayer.appendChild(node.cloneNode(true));
  });
  note.appendChild(waveLayer);

  var animations = [];
  Array.from(waveLayer.querySelectorAll(".easy-journey__payment-note-letter")).forEach(function (letter) {
   var animation = letter.animate([
    { color: "transparent", transform: "scale(1)" },
    { color: waveColor, transform: "scale(1.12)", offset: 0.5 },
    { color: "transparent", transform: "scale(1)" }
   ], {
    duration: 520,
    delay: (Number(letter.style.getPropertyValue("--payment-note-letter-index")) || 0) * 18,
    easing: "linear",
    fill: "both"
   });
   animation.id = "payment-note-hover-wave";
   animations.push(animation.finished);
  });
  Promise.all(animations).then(function () {
   waveLayer.remove();
  }).catch(function () {
   waveLayer.remove();
  });
 }

 function revealPaymentNote(note, replay) {
  var paymentNote = note.closest(".easy-journey__payment-note");
  if (!paymentNote) return;
  if (replay) {
   note.classList.remove("is-payment-note-wave-visible");
   note.dataset.paymentNoteWritten = "false";
   paymentNote.classList.remove("is-payment-note-confetti-visible", "is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
   void note.offsetWidth;
  }
  var isPlansPaymentNote = paymentNote.classList.contains("hb-plans-payment-note");
  if (isPlansPaymentNote && plansNavigationReplayPending) {
   plansNavigationReplayPending = false;
  }
  note.classList.add("is-payment-note-wave-visible");
  markPaymentNoteAsWritten(note);
  var isComboBenefit = paymentNote.classList.contains("hb-plan-tier__benefit");
  if (isComboBenefit) {
   paymentNote.classList.add("is-benefit-revealed");
   if (paymentNote.hasAttribute("data-benefit-confetti") && !reducedMotion.matches && Element.prototype.animate) {
    paymentNote.classList.add("is-payment-note-confetti-visible");
    animatePaymentConfetti(paymentNote);
   }
  }
  if (isComboBenefit || reducedMotion.matches || !Element.prototype.animate) return;
  paymentNote.classList.add("is-payment-note-confetti-visible");
  animatePaymentConfetti(paymentNote);
 }

 function replayPaymentNoteInteraction(note, paymentNote, replayWave) {
  if (!note || !paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
  animatePaymentConfetti(paymentNote, true, true);
  if (replayWave !== false) replayPaymentNoteWave(note);
 }

 function replayPaymentNoteActivation(note, paymentNote) {
  if (!note || !paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
  if (!startPaymentConfettiConeHover(paymentNote)) return;
  animatePaymentConfetti(paymentNote, true);
 }

 function prepareComboBenefitStack(list) {
  if (!list || list.dataset.benefitSequenceStarted === "true") return;
  list.classList.remove("is-benefit-sequence-ready");
  var benefits = Array.prototype.slice.call(list.querySelectorAll(".hb-plan-tier__benefit"));
  var horizontal = window.matchMedia("(min-width: 1280px)").matches;
  var firstBenefitRect = benefits[0] && benefits[0].getBoundingClientRect();
  benefits.forEach(function (benefit, index) {
   if (!index) return;
   var benefitRect = benefit.getBoundingClientRect();
   benefit.style.setProperty("--benefit-sequence-offset-x", horizontal ? (firstBenefitRect.left - benefitRect.left) + "px" : "0px");
   benefit.style.setProperty("--benefit-sequence-offset-y", horizontal ? "0px" : (firstBenefitRect.top - benefitRect.top) + "px");
  });
  list.classList.add("is-benefit-sequence-ready");
 }

 function comboBenefitTextDuration(note) {
  var letterCount = note.querySelectorAll(".easy-journey__payment-note-letter").length;
  return letterCount ? 280 + (letterCount - 1) * 8 : 0;
 }

 function startComboBenefitSequence(list) {
  if (!list || list.dataset.benefitSequenceStarted === "true") return;
  list.dataset.benefitSequenceStarted = "true";
  list.classList.add("is-benefit-sequence-started");
  var benefits = Array.prototype.slice.call(list.querySelectorAll(".hb-plan-tier__benefit"));

  function revealNext(index) {
   var benefit = benefits[index];
   var note = benefit && benefit.querySelector(".easy-journey__payment-note-copy");
   if (!benefit || !note) return;
   benefit.classList.add("is-benefit-entering");

   function revealTextAndContinue() {
    revealPaymentNote(note);
    var wait = 280;
    window.setTimeout(function () { revealNext(index + 1); }, wait);
   }

   if (index === 0) {
    revealTextAndContinue();
    return;
   }

   var horizontal = window.matchMedia("(min-width: 1280px)").matches;
   var previousBenefitRect = benefits[index - 1].getBoundingClientRect();
   var benefitRect = benefit.getBoundingClientRect();
   var currentOffsetX = parseFloat(benefit.style.getPropertyValue("--benefit-sequence-offset-x")) || 0;
   var currentOffsetY = parseFloat(benefit.style.getPropertyValue("--benefit-sequence-offset-y")) || 0;
   benefit.classList.add("is-benefit-sequence-positioning");
   benefit.style.setProperty("--benefit-sequence-offset-x", horizontal ? (currentOffsetX + previousBenefitRect.left - benefitRect.left) + "px" : "0px");
   benefit.style.setProperty("--benefit-sequence-offset-y", horizontal ? "0px" : (currentOffsetY + previousBenefitRect.top - benefitRect.top) + "px");
   void benefit.offsetWidth;
   benefit.classList.remove("is-benefit-sequence-positioning");
   void benefit.offsetWidth;

   var completed = false;
   var fallbackTimer;
   function finishEntry() {
    if (completed) return;
    completed = true;
    window.clearTimeout(fallbackTimer);
    benefit.removeEventListener("transitionend", onTransitionEnd);
    revealTextAndContinue();
   }
   function onTransitionEnd(event) {
    if (event.target !== benefit || event.propertyName !== "transform") return;
    finishEntry();
   }

   benefit.addEventListener("transitionend", onTransitionEnd);
   fallbackTimer = window.setTimeout(finishEntry, 320);
   window.requestAnimationFrame(function () {
    benefit.classList.add("is-benefit-sequence-settled");
   });
  }

  revealNext(0);
 }

 function replayPlansPaymentNoteIfReady(note) {
  if (!plansNavigationReplayPending || !note) return;
  var paymentNote = note.closest(".hb-plans-payment-note");
  if (!paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;

  plansNavigationReplayPending = false;
  if (reducedMotion.matches || !Element.prototype.animate) return;
  replayPaymentNoteInteraction(note, paymentNote);
 }

 function replayPlansPaymentNote() {
  var paymentNote = document.querySelector(".hb-plans-payment-note");
  var note = paymentNote && paymentNote.querySelector(".easy-journey__payment-note-copy");
  if (!paymentNote || !note) return;

  var replayCount = Number(paymentNote.dataset.paymentNoteNavigationReplay) || 0;
  paymentNote.dataset.paymentNoteNavigationReplay = String(replayCount + 1);
  plansNavigationReplayPending = true;
  replayPlansPaymentNoteIfReady(note);
 }

 window.addEventListener("hb:plans-arrived", replayPlansPaymentNote);

 paymentNotes.forEach(preparePaymentNote);
 if (recommendedChoiceCopy) preparePaymentNote(recommendedChoiceCopy);

 function bindPaymentNoteInteraction(note) {
  var paymentNote = note.closest(".easy-journey__payment-note");
  var icon = paymentNote && paymentNote.querySelector(".easy-journey__payment-note-icon");
  if (!icon) return;
  paymentNote.addEventListener("animationend", function (event) {
   if (event.animationName !== "easy-payment-note-confetti-hover-wobble") return;
   finishPaymentConfettiConeHover(paymentNote);
  });
  paymentNote.addEventListener("mouseenter", function () {
   if (!desktopPaymentNoteHover.matches || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
   replayPaymentNoteActivation(note, paymentNote);
  });
  paymentNote.addEventListener("click", function () {
   if (!mobilePaymentNoteTap.matches) return;
   replayPaymentNoteActivation(note, paymentNote);
  });
 }

 paymentNotes.forEach(bindPaymentNoteInteraction);
 if (recommendedChoiceCopy) {
  bindPaymentNoteInteraction(recommendedChoiceCopy);
  window.addEventListener("hb:form-recommended-choice", function () {
   if (!recommendedChoiceCopy.querySelector(".easy-journey__payment-note-letter")) {
    preparePaymentNote(recommendedChoiceCopy);
   }
   var badge = recommendedChoiceCopy.closest("[data-form-recommended-choice]");
   if (badge) {
    badge.classList.remove("is-revealing");
    if (!reducedMotion.matches) {
     void badge.offsetWidth;
     badge.classList.add("is-revealing");
    }
   }
   revealPaymentNote(recommendedChoiceCopy, recommendedChoiceCopy.dataset.paymentNoteRevealed === "true");
   recommendedChoiceCopy.dataset.paymentNoteRevealed = "true";
  });
 }

 if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  regularPaymentNotes.forEach(function (note) { revealPaymentNote(note); });
  comboBenefitCopies.forEach(function (note) { revealPaymentNote(note); });
  return;
 }

 var pendingPaymentReveals = new WeakMap();
 var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
   if (!entry.isIntersecting) {
    window.clearTimeout(pendingPaymentReveals.get(entry.target));
    pendingPaymentReveals.delete(entry.target);
    return;
   }
   if (pendingPaymentReveals.has(entry.target)) return;
   pendingPaymentReveals.set(entry.target, window.setTimeout(function () {
    pendingPaymentReveals.delete(entry.target);
    observer.unobserve(entry.target);
    revealPaymentNote(entry.target);
   }, 400));
  });
 }, {
  rootMargin: "0px",
  threshold: 0
 });

 regularPaymentNotes.forEach(function (note) {
  observer.observe(note);
 });

 var comboSequenceObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
   if (!entry.isIntersecting) return;
   comboSequenceObserver.unobserve(entry.target);
   window.setTimeout(function () { startComboBenefitSequence(entry.target); }, 180);
  });
 }, {
  rootMargin: "0px",
  threshold: 0.12
 });
 comboBenefitLists.forEach(function (list) {
  prepareComboBenefitStack(list);
  comboSequenceObserver.observe(list);
 });
 window.addEventListener("resize", function () {
  comboBenefitLists.forEach(prepareComboBenefitStack);
 });
})();
