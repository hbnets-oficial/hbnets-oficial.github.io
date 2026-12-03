(() => {
  "use strict";
  const layout = document.currentScript?.dataset.layout;
  const host = "https://hbnets-site.lucaacsd.chatgpt.site";
  const dashboard = "https://metricas-internas.lucaacsd.chatgpt.site";
  const page = (location.pathname.replace(/index\.html$/, "").replace(/\/?$/, "/") || "/");
  const mapPages = ["/", "/tv-e-streaming/"];
  const sections = new Set(["hero-slider", "combos", "planos", "por-que-escolher", "avaliacoes", "praticidade", "aplicativo", "duvidas", "contato", "cobertura", "combo-watch-tv", "combo-hbo-max", "combo-globoplay", "combo-disney-plus", "combo-apple-tv", "combo-universal-plus", "combo-prime-video"]);
  const stages = new Set(["iniciar", "plan", "app", "due", "wifi", "personal", "address", "rooms", "contact", "additional", "review", "complete"]);
  const depths = [25, 50, 75, 90, 100];
  const sectionFor = id => id === "cabecalho" ? document.querySelector("[data-js-header]") :
    id === "cobertura" ? document.querySelector("[data-js-coverage]") : document.getElementById(id);
  const documentHeight = () => Math.max(document.documentElement.scrollHeight, innerHeight);
  const planCards = "[data-js-plan-carousel] [data-js-plan][data-js-plan-speed]";
  const planFor = card => {
    const speed = card.dataset.jsPlanSpeed;
    const combo = card.dataset.jsPlanCombo;
    return combo ? `${speed}:${combo}` : speed;
  };
  const menuFromLink = link => {
    const href = link?.getAttribute("href") ?? "";
    if (/#(?:combos|planos)$/.test(href) || /\/planos(?:\/|$)/.test(href)) return "plans";
    if (href.includes("/tv-e-streaming/")) return "streaming";
    if (href.includes("/quem-somos/")) return "about";
    if (href.includes("/central-de-ajuda/")) return "help";
    return "";
  };
  const pathTargets = {
    "/": "home", "/tv-e-streaming/": "streaming", "/tv-e-streaming/como-acessar/": "access",
    "/quem-somos/": "about", "/trabalhe-conosco/": "career", "/redes-sociais/": "social",
    "/central-de-ajuda/": "help", "/aplicativo-hbnets/": "app", "/formulario/": "signup",
    "/politica-de-privacidade/": "privacy",
  };
  const mediaTargets = new Set(["watch-tv", "apple-tv", "disney-plus", "globoplay", "hbo-max", "prime-video", "universal-plus", "exitlag", "deezer"]);
  function clickTarget(node) {
    const speed = node.closest("[data-combo-speed]")?.dataset.comboSpeed;
    if (["250", "350", "650"].includes(speed)) return speed;
    if (node.closest("[data-js-menu-trigger]")) return "header_menu";
    if (node.closest("[data-js-header-search-trigger]")) return "header_search";
    if (node.closest(".header-signup-btn")) return "plans";
    const link = node.closest("a[href]");
    if (!link) return "";
    const url = new URL(link.href, location.href);
    if (url.hostname === "hbnets.speedtestcustom.com") return "speedtest";
    if (url.hostname === "central.hbnets.com.br") return "customer";
    if (![location.origin, "https://hbnets.com.br", host].includes(url.origin)) return "";
    const path = url.pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");
    if (url.searchParams.get("resposta") === "endereco-hbnets") return "address";
    const fragment = { "#combos": "combos", "#planos": "internet", "#cobertura": "coverage", "#contato": "contact", "#duvidas": "faq" }[url.hash];
    if (fragment) return fragment;
    const media = path.split("/")[2];
    return path.startsWith("/tv-e-streaming/") && mediaTargets.has(media)
      ? media : (Object.hasOwn(pathTargets, path) ? pathTargets[path] : "");
  }
  const controls = "a[href],button,[role=button]";
  const planButtons = { plan_select: "[data-js-plan-subscribe]", plan_details: ".hb-plan__more-details" };
  const findPlan = key => Array.from(document.querySelectorAll(planCards)).find(card => planFor(card) === key);
  const visible = element => element?.getClientRects().length && getComputedStyle(element).visibility === "visible" && !element.closest("[hidden],[aria-hidden=true]");
  function clickAnchor(point, within = null) {
    if (point.measurement !== 2) return sectionFor(point.section);
    if (point.plan && point.item !== "whatsapp") {
      const card = within?.closest("[data-js-plan]") ?? findPlan(point.plan);
      return planButtons[point.item] ? card?.querySelector(planButtons[point.item]) ?? card : card;
    }
    if (point.target) {
      if (within) return within.closest(controls);
      const scope = sectionFor(point.section) ?? document;
      return Array.from(scope.querySelectorAll(controls)).find(node => visible(node) && clickTarget(node) === point.target);
    }
    return sectionFor(point.section);
  }

  // The preview frame never starts analytics. It draws only aggregates received from the private dashboard.
  if (parent !== window && new URLSearchParams(location.search).get("hb_preview") === "1" && mapPages.includes(page)) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, { position: "fixed", inset: "0", zIndex: "2147483640", pointerEvents: "none", width: "100vw", height: "100vh" });
    document.body.append(canvas);
    const ctx = canvas.getContext("2d");
    let layer = null, highlight = null;
    let nextFrame = 0;
    const render = () => {
      nextFrame = 0;
      if (!ctx) return;
      const scale = Math.min(devicePixelRatio || 1, 2);
      const w = innerWidth, h = innerHeight;
      if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!layer || layer.layout !== layout) return;
      if (layer.mode === "scroll") {
        for (const row of layer.depths) {
          const y = documentHeight() * row.depth / 100 - scrollY - 2;
          if (y < 0 || y > h) continue;
          ctx.fillStyle = "#6a00b8";
          ctx.fillRect(0, y, w, 3);
          ctx.fillRect(10, Math.max(0, y - 34), Math.min(240, w - 20), 30);
          ctx.font = "600 14px Outfit, sans-serif";
          ctx.fillStyle = "#fff";
          ctx.fillText(`${row.depth}% da página · ${row.count} de ${row.total} visitas`, 17, Math.max(19, y - 13), w - 30);
        }
      }
      const bounds = new Map();
      const docBox = { left: 0, top: -scrollY, width: document.documentElement.clientWidth, height: documentHeight() };
      const peak = Math.max(1, ...layer.points.map(point => point.count));
      for (const point of layer.points) {
        if (layer.mode === "scroll") break;
        const key = [point.section, point.measurement, point.item, point.plan, point.target].join("|");
        if (!bounds.has(key)) {
          const node = clickAnchor(point);
          bounds.set(key, visible(node) ? { box: node.getBoundingClientRect(), track: node.closest("[data-js-plan-carousel]")?.getBoundingClientRect() } :
            (point.section === "page" && !point.target && !point.plan ? { box: docBox } : {}));
        }
        const { box, track } = bounds.get(key);
        if (!box?.width || !box.height) continue;
        const x = box.left + box.width * Math.min(point.x, 1000) / 1000;
        const y = box.top + box.height * Math.min(point.y, 1000) / 1000;
        if (track && (x < track.left || x > track.right)) continue;
        if (y < -55 || y > h + 55) continue;
        const intensity = Math.min(1, Math.sqrt(point.count / peak));
        if (layer.mode === "points") {
          ctx.beginPath();
          ctx.fillStyle = "#6a00b8";
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.arc(x, y, 8 + intensity * 8, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#fff";
          ctx.font = "700 10px Outfit, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(String(point.count), x, y + 3);
          ctx.textAlign = "start";
        } else {
          const radius = 23 + intensity * 25;
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
          gradient.addColorStop(0, `rgba(255,${Math.round(190 - intensity * 140)},0,${.48 + intensity * .38})`);
          gradient.addColorStop(.45, "rgba(228,0,208,.32)");
          gradient.addColorStop(1, "rgba(106,0,184,0)");
          ctx.fillStyle = gradient;
          ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
      }
      if (visible(highlight)) {
        const box = highlight.getBoundingClientRect();
        ctx.strokeStyle = "#6a00b8";
        ctx.lineWidth = 3;
        ctx.strokeRect(box.left + 2, box.top + 2, Math.max(0, box.width - 4), Math.max(0, box.height - 4));
      }
    };
    const redraw = () => { if (!nextFrame) nextFrame = requestAnimationFrame(render); };
    const ready = () => parent.postMessage({ source: "hb-metrics", type: "ready", page, layout }, dashboard);
    addEventListener("message", event => {
      if (event.origin !== dashboard || event.source !== parent || event.data?.source !== "hb-dashboard") return;
      if (event.data.type === "hello") ready();
      if (event.data.type === "layer") { layer = event.data; redraw(); }
      if (event.data.type === "clear") { highlight = null; redraw(); }
      if (event.data.type === "jump") {
        const focus = event.data;
        highlight = null;
        if (focus.plan && /^\d{2,3}(?::[a-z-]+)?$/.test(focus.plan)) {
          const [speed, kind] = focus.plan.split(":");
          if (kind) {
            const speedButton = document.querySelector(`[data-combo-speed="${speed}"]`);
            if (speedButton?.getAttribute("aria-pressed") === "false") speedButton.click();
          }
          const reveal = () => {
            const card = findPlan(focus.plan);
            if (!visible(card)) return;
            card.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
            highlight = clickAnchor({ ...focus, measurement: 2 }) ?? card;
            redraw();
          };
          requestAnimationFrame(reveal);
          setTimeout(reveal, 500);
          return;
        }
        if (focus.menu || focus.section === "cabecalho") {
          scrollTo({ top: 0, behavior: "instant" });
          const button = document.querySelector("[data-js-menu-trigger]");
          const search = document.querySelector("[data-js-header-search-trigger]");
          if (focus.menu === "search" || focus.target === "header_search") {
            if (search?.getAttribute("aria-expanded") === "false") search.click();
            highlight = search;
          } else if (button?.getClientRects().length) {
            if (button.getAttribute("aria-expanded") === "false") button.click();
            highlight = clickAnchor({ ...focus, measurement: 2 }) ?? button;
          } else {
            const link = Array.from(document.querySelectorAll("[data-js-primary-nav] .nav-link"))
              .find(node => menuFromLink(node) === focus.menu || menuFromLink(node) === focus.target);
            link?.closest(".nav-item")?.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
            highlight = clickAnchor({ ...focus, measurement: 2 }) ?? link;
          }
        } else if (sections.has(focus.section)) {
          highlight = clickAnchor({ ...focus, measurement: 2 }) ?? sectionFor(focus.section);
          highlight?.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
        }
        if (depths.includes(focus.depth)) {
          scrollTo({ top: Math.max(0, documentHeight() * focus.depth / 100 - innerHeight * .58), behavior: "instant" });
        }
        redraw();
      }
    });
    addEventListener("scroll", redraw, { passive: true, capture: true });
    addEventListener("resize", redraw, { passive: true });
    new ResizeObserver(redraw).observe(document.body);
    addEventListener("click", event => {
      const link = event.target instanceof Element && event.target.closest("a[href]");
      if (link && !link.getAttribute("href").startsWith("#")) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    ready();
    return;
  }

  if (parent !== window || !layout || !["https://hbnets.com.br", host].includes(location.origin) || !crypto.randomUUID) return;
  const form = page === "/formulario/";
  const storageKey = "hb-metrics-choice-v1";
  const googleChoiceKey = "hb-google-tag-choice-v1";
  const visitKey = "hb-metrics-visit-v1";
  const navigationKey = "hb-metrics-navigation-v2";
  // Coleta interna desativada na saída do ChatGPT Sites (o painel antigo ficava lá).
  // O aviso de preferências continua ativo porque também controla o consentimento do Google Analytics.
  // Para religar a coleta, coloque aqui o endereço do novo endpoint.
  const endpoint = "";
  const read = (store, key) => { try { return window[store].getItem(key); } catch { return null; } };
  const write = (store, key, value) => {
    try { if (value === null) window[store].removeItem(key); else window[store].setItem(key, value); } catch {}
  };
  const gpc = navigator.globalPrivacyControl === true;
  const metricsChoice = read("localStorage", storageKey);
  const googleChoice = read("localStorage", googleChoiceKey);
  let allowed = !gpc && metricsChoice === "yes";
  let visit, lastEvent = 0, active = false, pending = [], pendingVisit;
  let timer = 0, sending = false, aborter;
  const seenDepths = new Set(), seenSections = new Set(), seenStages = new Set(), seenPlans = new Set();
  const sectionWait = new Map();
  const viewDevice = innerWidth < 768 ? "mobile" : innerWidth < 1100 ? "tablet" : "desktop";
  const liveVisit = () => visit && Date.now() - lastEvent < 1800000;
  const pageCovered = () => document.documentElement.matches(".header-menu-open,.header-search-open") ||
    Boolean(document.querySelector("dialog[open]"));

  function refreshVisit() {
    const now = Date.now();
    if (visit && now - lastEvent < 1800000) { lastEvent = now; return false; }
    let previous;
    try { previous = JSON.parse(read("sessionStorage", visitKey)); } catch {}
    if (visit) { flush(true); pending = []; }
    visit = !visit && previous?.id && now - previous.last < 1800000 ? previous.id : crypto.randomUUID();
    lastEvent = now;
    seenDepths.clear(); seenSections.clear(); seenStages.clear(); seenPlans.clear(); sectionWait.clear();
    return true;
  }

  function flush(exiting = false) {
    clearTimeout(timer);
    timer = 0;
    if (!endpoint) { pending = []; return; }
    if (!allowed || !pending.length || (sending && !exiting)) return;
    write("sessionStorage", visitKey, JSON.stringify({ id: visit, last: lastEvent }));
    const events = pending.splice(0, 20);
    const batchVisit = pendingVisit;
    const payload = JSON.stringify({ visit: batchVisit, events });
    if (exiting && navigator.sendBeacon?.(endpoint, payload)) {
      if (pending.length) flush(true);
      return;
    }
    sending = true;
    aborter = new AbortController();
    fetch(endpoint, { method: "POST", body: payload, credentials: "omit", keepalive: true, signal: aborter.signal })
      .then(response => {
        if (response.status >= 500 && !exiting) throw Error("metrics");
      })
      .catch(() => {
        if (allowed && !exiting && batchVisit === pendingVisit) pending = events.concat(pending).slice(-60);
      })
      .finally(() => {
        sending = false;
        if (allowed && pending.length && !timer) timer = setTimeout(flush, 4500);
      });
  }

  function enqueue(kind, details = {}) {
    const switched = refreshVisit();
    pendingVisit = visit;
    const base = { page, layout, device: viewDevice, measurement: 2 };
    if (switched && kind !== "view") pending.push({ ...base, id: crypto.randomUUID(), kind: "view" });
    const event = { ...base, kind, id: crypto.randomUUID(), ...details };
    pending.push(event);
    if (pending.length >= 15) flush();
    else if (!timer) timer = setTimeout(flush, 2200);
    return event;
  }
  function initialView() {
    if (!allowed || active) return;
    active = true;
    enqueue("view");
    try {
      const transfer = JSON.parse(read("sessionStorage", navigationKey));
      if (transfer?.visit === visit && Date.now() - transfer.time < 120000 &&
          transfer.path === location.pathname && transfer.event?.kind === "click") {
        pending.unshift(transfer.event);
      }
    } catch {}
    write("sessionStorage", navigationKey, null);
    if (form) detectStage();
    else watchScroll();
  }
  function recordStage(item) {
    if (!allowed || !stages.has(item) || (liveVisit() && seenStages.has(item))) return;
    enqueue("stage", { item });
    seenStages.add(item);
  }
  function detectStage() {
    if (!allowed) return;
    const wizard = document.querySelector('[data-form-question]:not([aria-hidden="true"])');
    const review = document.querySelector('.hb-review:not([hidden]):not([aria-hidden="true"])');
    if (review && review.getClientRects().length) {
      recordStage("review");
      return;
    }
    if (!wizard) return;
    const current = wizard.querySelector('[data-form-step-panel].is-active:not([aria-hidden="true"]):not([inert])');
    if (current) {
      recordStage("iniciar");
      recordStage(current.dataset.formStepPanel);
    }
  }

  function recordDepth() {
    if (!allowed || form) return;
    const height = documentHeight();
    const bottom = scrollY + innerHeight;
    const depth = height - bottom <= 3 ? 100 : Math.floor(100 * bottom / height);
    for (const threshold of depths) {
      if (depth < threshold || (liveVisit() && seenDepths.has(threshold))) continue;
      enqueue("scroll", { depth: threshold });
      seenDepths.add(threshold);
    }
  }
  let scrollTimer = 0;
  const measuredSections = mapPages.includes(page)
    ? Array.from(sections, id => [id, sectionFor(id)]).filter(([, element]) => element) : [];
  function scheduleVisibility(delay = 140) {
    if (!allowed || form || scrollTimer) return;
    scrollTimer = setTimeout(() => { scrollTimer = 0; watchScroll(); }, delay);
  }
  function watchScroll() {
    if (!allowed || form || document.hidden) return;
    if (pageCovered()) { sectionWait.clear(); return; }
    recordDepth();
    const now = performance.now();
    const top = headerBottom();
    let nextCheck = Infinity;
    for (const [section, element] of measuredSections) {
      if (liveVisit() && seenSections.has(section)) continue;
      const box = element.getBoundingClientRect();
      const overlap = Math.min(box.bottom, innerHeight) - Math.max(box.top, top);
      if (!box.height || overlap < Math.min(120, box.height * .6)) {
        sectionWait.delete(section);
        continue;
      }
      if (!sectionWait.has(section)) sectionWait.set(section, now);
      const remaining = 400 - (now - sectionWait.get(section));
      if (remaining > 0) {
        nextCheck = Math.min(nextCheck, remaining);
        continue;
      }
      enqueue("section", { section });
      seenSections.add(section);
      sectionWait.delete(section);
    }
    if (Number.isFinite(nextCheck)) scheduleVisibility(Math.max(16, Math.ceil(nextCheck)));
  }
  function headerBottom() {
    const header = document.querySelector("[data-js-header]");
    const bottom = header?.getBoundingClientRect().bottom ?? 0;
    return bottom > 0 && bottom < innerHeight / 2 ? bottom : 0;
  }
  addEventListener("scroll", () => scheduleVisibility(), { passive: true });
  addEventListener("resize", () => scheduleVisibility(), { passive: true });
  addEventListener("load", () => scheduleVisibility());

  if (page === "/") {
    const timers = new Map();
    const headings = Array.from(document.querySelectorAll(planCards), card => card.querySelector(".hb-plan__header")).filter(Boolean);
    const clearPending = heading => {
      clearTimeout(timers.get(heading));
      timers.delete(heading);
    };
    const enough = (box, width, height) => box.width > 0 && box.height > 0 && width >= box.width * .6 && height >= box.height * .5;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const heading = entry.target;
        const card = heading.closest("[data-js-plan]");
        const plan = planFor(card);
        if (!allowed || document.hidden || pageCovered() || (liveVisit() && seenPlans.has(plan)) ||
            !enough(entry.boundingClientRect, entry.intersectionRect.width, entry.intersectionRect.height)) {
          clearPending(heading);
          continue;
        }
        if (timers.has(heading)) continue;
        timers.set(heading, setTimeout(() => {
          timers.delete(heading);
          if (!allowed || document.hidden || pageCovered() || (liveVisit() && seenPlans.has(plan))) return;
          const box = heading.getBoundingClientRect();
          const track = heading.closest("[data-js-plan-carousel]").getBoundingClientRect();
          const width = Math.min(box.right, track.right, innerWidth) - Math.max(box.left, track.left, 0);
          const height = Math.min(box.bottom, track.bottom, innerHeight) - Math.max(box.top, track.top, headerBottom());
          if (!enough(box, width, height) || getComputedStyle(heading).visibility !== "visible") return;
          const section = card.closest("#combos") ? "combos" : "planos";
          enqueue("plan_seen", { section, plan });
          seenPlans.add(plan);
        }, 600));
      }
    }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) });
    const observe = () => {
      observer.disconnect();
      for (const heading of headings) { clearPending(heading); observer.observe(heading); }
    };
    addEventListener("hb:metrics-enabled", observe);
    addEventListener("visibilitychange", () => {
      if (document.hidden) for (const heading of timers.keys()) clearPending(heading);
      else if (allowed) observe();
    });
  }

  if (!form) {
    const nav = document.querySelector("[data-js-primary-nav]");
    const navLinks = Array.from(nav?.querySelectorAll(".nav-link") ?? []);
    const button = document.querySelector("[data-js-menu-trigger]");
    const search = document.querySelector("[data-js-header-search-panel]");
    let dropdown, previous = [], committed = false;
    function menuStates() {
      const index = dropdown?.getAttribute("data-header-indicator-index");
      const desktop = dropdown?.classList.contains("is-open") && dropdown.getAttribute("aria-hidden") === "false" && index != null
        ? menuFromLink(navLinks[Number(index)]) : "";
      return [
        nav?.classList.contains("is-open") && button?.getAttribute("aria-expanded") === "true" ? "mobile" : "",
        search?.getAttribute("aria-hidden") === "false" ? "search" : "",
        desktop,
      ].filter(Boolean);
    }
    const observe = new MutationObserver(() => {
      const shared = nav?.querySelector(":scope > .nav-dropdown--shared");
      if (shared && shared !== dropdown) {
        dropdown = shared;
        observe.observe(dropdown, { attributes: true, attributeFilter: ["class", "aria-hidden", "data-header-indicator-index"] });
      }
      if (committed) return;
      committed = true;
      requestAnimationFrame(() => {
        committed = false;
        const states = menuStates();
        if (allowed) for (const item of states) if (!previous.includes(item)) enqueue("menu", { item });
        previous = states;
      });
    });
    if (nav) observe.observe(nav, { childList: true, attributes: true, attributeFilter: ["class"] });
    if (button) observe.observe(button, { attributes: true, attributeFilter: ["aria-expanded"] });
    if (search) observe.observe(search, { attributes: true, attributeFilter: ["aria-hidden"] });
    addEventListener("hb:metrics-enabled", () => { previous = menuStates(); });
  }
  if (form) {
    const observer = new MutationObserver(detectStage);
    const wizard = document.querySelector("[data-form-question]");
    if (wizard) observer.observe(wizard, { subtree: true, attributes: true, attributeFilter: ["aria-hidden", "inert"] });
    addEventListener("hb:form-metrics", event => recordStage(event.detail));
  }

  function classify(node) {
    if (node.closest(".plan-whatsapp-dialog__continue,[data-details-subscribe]")) return "whatsapp";
    if (node.closest("[data-js-plan-subscribe]")) return "plan_select";
    if (node.closest(".hb-plan__more-details")) return "plan_details";
    if (node.closest(".streaming-combo__cta")) return "streaming_plan";
    if (node.closest("[data-combo-speed]")) return "speed";
    if (node.closest("[data-js-coverage] button")) return "coverage";
    if (node.closest('a[href*="wa.me"],a[href*="whatsapp.com"]')) return "whatsapp_support";
    if (node.closest("a[href]")) return "link";
    if (node.closest("button,[role=button]")) return "button";
    return "surface";
  }

  // The site boot handler can finish same-origin navigation during document capture.
  addEventListener("click", event => {
    const target = event.target;
    if (!allowed || !(target instanceof Element) || !event.isTrusted || target.closest(".hb-metrics-notice,[data-hb-metrics-preferences]")) return;
    if (form) {
      if (target.closest("[data-form-start]")) recordStage("iniciar");
      return;
    }
    const item = classify(target);
    if (!mapPages.includes(page) && item === "surface") return;
    const card = target.closest("[data-js-plan-speed]");
    const whatsappDialog = target.closest(".plan-whatsapp-dialog");
    if (card && item === "plan_select" && whatsappDialog === null) {
      const dialog = document.querySelector(".plan-whatsapp-dialog");
      if (dialog) dialog.dataset.metricsPlan = planFor(card);
    }
    const plan = card ? planFor(card) : whatsappDialog?.dataset.metricsPlan;
    let node = target.closest("section[id]");
    while (node && !sections.has(node.id)) node = node.parentElement?.closest("section[id]");
    if (!node && target.closest("[data-js-coverage]")) node = sectionFor("cobertura");
    const section = target.closest("[data-js-header],[data-js-primary-nav]") ? "cabecalho" :
      (node?.id || (node ? "cobertura" : (plan ? (plan.includes(":") ? "combos" : "planos") : "page")));
    const destination = clickTarget(target);
    const anchor = clickAnchor({ section, item, plan, target: destination, measurement: 2 }, target);
    const box = anchor?.getBoundingClientRect() ?? { left: 0, top: -scrollY, width: document.documentElement.clientWidth, height: documentHeight() };
    const normalized = (value, offset, size) => Math.max(0, Math.min(1000, Math.round(1000 * (value - offset) / size)));
    const coords = item !== "whatsapp" && event.detail > 0 && box.height && box.width ? {
      x: normalized(event.clientX, box.left, box.width),
      y: normalized(event.clientY, box.top, box.height),
    } : {};
    const recorded = enqueue("click", { item, section, plan, target: destination, ...coords });
    const link = target.closest("a[href]");
    if (link && (!link.target || link.target === "_self") && !link.hasAttribute("download") &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) {
        // The destination retries a click if the current page stops its requests during navigation.
        write("sessionStorage", navigationKey, JSON.stringify({ visit, event: recorded, path: url.pathname, time: Date.now() }));
      }
    }
    if (item === "whatsapp" || link) flush(true);
  }, true);
  addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { recordDepth(); sectionWait.clear(); flush(true); }
    else scheduleVisibility();
  });
  addEventListener("pagehide", () => flush(true));
  if (gpc) return;

  const notice = document.createElement("aside");
  notice.className = "hb-metrics-notice";
  notice.hidden = metricsChoice === "no" || (allowed && (form || googleChoice !== null));
  notice.setAttribute("aria-labelledby", "hb-metrics-title");
  notice.innerHTML = '<h2 id="hb-metrics-title">Preferências de métricas</h2><p>Podemos medir visitas, cliques e rolagem para melhorar o site. Nas páginas de conteúdo, usamos também o Google Tag Manager. Você pode mudar sua escolha na <a href="/politica-de-privacidade/#cookies">Política de Privacidade</a>.</p><div class="hb-metrics-actions"><button type="button" data-choice="no">Recusar</button><button type="button" data-choice="yes">Permitir métricas</button></div>';
  document.body.append(notice);
  let preferenceButton;
  notice.addEventListener("click", event => {
    const choice = event.target.closest("[data-choice]")?.dataset.choice;
    if (!choice) return;
    allowed = choice === "yes";
    write("localStorage", storageKey, choice);
    write("localStorage", googleChoiceKey, choice);
    window.gtag?.("consent", "update", { analytics_storage: allowed && !form ? "granted" : "denied" });
    notice.hidden = true;
    preferenceButton?.focus({ preventScroll: true });
    if (allowed) {
      initialView();
      dispatchEvent(new Event("hb:metrics-enabled"));
    } else {
      aborter?.abort();
      clearTimeout(timer);
      timer = 0;
      pending = [];
      visit = null;
      active = false;
      write("sessionStorage", visitKey, null);
      write("sessionStorage", navigationKey, null);
    }
  });
  for (const button of document.querySelectorAll("[data-hb-metrics-preferences]")) {
    button.hidden = false;
    button.addEventListener("click", () => {
      preferenceButton = button;
      notice.hidden = false;
      notice.querySelector("button").focus({ preventScroll: true });
    });
  }
  if (allowed) {
    initialView();
    dispatchEvent(new Event("hb:metrics-enabled"));
  }
})();
