import { HBCarouselController } from "./carousel.mjs";

// Banner principal da página inicial.
// Cada destaque fica na tela tempo suficiente para uma leitura calma. O vídeo do primeiro
// começa sozinho pelo HTML (autoplay), sem esperar o resto da página, e a imagem dele é o
// primeiro quadro do vídeo, para não se notar a troca. Os outros só carregam quando o destaque
// está na tela (ou prestes a entrar), com o pôster visível até o vídeo começar a tocar.
// A troca desliza para o lado: o próximo entra pela direita e o anterior pela
// esquerda, num trilho sem fim (do último para o primeiro continua no mesmo sentido).

const SLIDE_MS = 700;
const PRELOAD_AHEAD_MS = 3500;
const MIN_DURATION_MS = 7000;
const MAX_DURATION_MS = 14000;

function readingDuration(slide) {
  const configured = Number(slide.dataset.heroDuration);
  if (configured > 0) return configured * 1000;
  const copy = slide.querySelector(".hb-hero__copy");
  const words = (copy ? copy.textContent : "").trim().split(/\s+/).filter(Boolean).length;
  return Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, 4000 + words * 260));
}

function setupHero(root) {
  const slides = Array.from(root.querySelectorAll("[data-js-carousel-slide]"));
  const dots = Array.from(root.querySelectorAll("[data-js-carousel-dot]"));
  if (slides.length === 0) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileScreen = window.matchMedia("(max-width: 767px)");
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  let preloadTimer = null;
  let pageReady = document.readyState === "complete";
  let controller = null;

  const videosAllowed = () => !reducedMotion.matches && !saveData;

  function blockingPause() {
    if (!controller || document.hidden) return true;
    return ["viewport", "document-hidden", "header-search"].some((reason) => controller.pauseReasons.has(reason));
  }

  function showPoster(slide) {
    const poster = slide && slide.querySelector(".hb-hero__poster");
    if (poster instanceof HTMLImageElement && poster.loading === "lazy") poster.loading = "eager";
  }

  function videoOf(slide) {
    const video = slide && slide.querySelector("video[data-hero-video]");
    return video instanceof HTMLVideoElement ? video : null;
  }

  function sourceOf(video, kind) {
    const source = video.querySelector(`source[data-hero-source="${kind}"]`);
    return source ? source.getAttribute("data-src") || source.getAttribute("src") || "" : "";
  }

  // Assigns the video file only when it is needed: the lighter file on phones,
  // the full file on larger screens or when the lighter one cannot be loaded.
  function loadVideo(slide) {
    const video = videoOf(slide);
    if (!video || !videosAllowed()) return null;
    if (video.dataset.heroState) return video.dataset.heroState === "failed" ? null : video;

    const desktop = sourceOf(video, "desktop");
    const mobile = sourceOf(video, "mobile");
    const first = mobileScreen.matches && mobile ? mobile : desktop;
    if (!first) return null;

    video.dataset.heroState = "loading";
    video.muted = true;
    video.defaultMuted = true;
    video.addEventListener("error", () => {
      if (desktop && video.getAttribute("src") !== desktop) {
        video.src = desktop;
        video.load();
        if (slide.classList.contains("is-active")) playVideo(slide);
        return;
      }
      video.dataset.heroState = "failed";
      slide.classList.remove("is-video-playing");
    });
    const onPlaying = () => {
      video.dataset.heroState = "ready";
      if (slide.classList.contains("is-active") || slide.classList.contains("is-in-view")) {
        slide.classList.add("is-video-playing");
      }
    };
    video.addEventListener("playing", onPlaying);
    // O navegador já está cuidando deste vídeo pelo HTML: não recomeça o carregamento.
    if (video.autoplay && video.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE) {
      if (!video.paused && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) onPlaying();
      return video;
    }
    video.preload = "auto";
    video.src = first;
    video.load();
    return video;
  }

  function playVideo(slide) {
    const startsAlone = videoOf(slide)?.autoplay;
    if ((!pageReady && !startsAlone) || blockingPause()) return;
    const video = loadVideo(slide);
    if (!video) return;
    const attempt = video.play();
    if (attempt && typeof attempt.catch === "function") attempt.catch(() => {});
  }

  function pauseVideo(slide) {
    const video = videoOf(slide);
    if (video && !video.paused) video.pause();
  }

  function syncPlayback() {
    if (!controller) return;
    const active = slides[controller.index];
    if (blockingPause()) pauseVideo(active);
    else playVideo(active);
  }

  function prepareSlide(index) {
    const slide = slides[(index + slides.length) % slides.length];
    showPoster(slide);
    if (pageReady) loadVideo(slide);
  }

  function schedulePreload(detail) {
    window.clearTimeout(preloadTimer);
    preloadTimer = null;
    if (!controller || !detail || !detail.running) return;
    const wait = Math.max(0, Number(detail.remaining || 0) - PRELOAD_AHEAD_MS);
    preloadTimer = window.setTimeout(() => prepareSlide(controller.index + 1), wait);
  }

  function renderProgress(detail) {
    if (!controller) return;
    const duration = Math.max(1, Number(detail.duration) || controller.cycleDuration || MIN_DURATION_MS);
    const elapsed = Math.min(duration, Math.max(0, Number(detail.elapsed) || 0));
    const remaining = Math.max(1, Number(detail.remaining) || duration - elapsed);
    dots.forEach((dot, index) => {
      const active = index === controller.index;
      dot.classList.remove("is-running");
      dot.style.setProperty("--hb-hero-progress-start", active ? String(elapsed / duration) : "0");
      dot.style.setProperty("--hb-hero-progress-duration", `${remaining}ms`);
      if (active && detail.running) {
        void dot.offsetWidth;
        dot.classList.add("is-running");
      }
    });
  }

  // Keeps the neighbours' posters ready for the arrows and swipes, once the first
  // screen has finished loading.
  function warmNeighbours(index) {
    if (!pageReady) return;
    showPoster(slides[(index + 1) % slides.length]);
    showPoster(slides[(index - 1 + slides.length) % slides.length]);
  }

  // Trilho sem fim: os destaques ficam numa fila que se repete (… 4, 1, 2, 3, 4, 1 …).
  // "position" diz onde a tela está nessa fila; cada destaque aparece na cópia mais
  // perto dela. Assim o banner anda sempre para o lado pedido e nunca volta a fila.
  let position = 0;
  let target = 0;
  let motion = null;
  let frame = 0;

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function nearestCopy(index, around) {
    return index + slides.length * Math.round((around - index) / slides.length);
  }

  // A imagem e o texto de um destaque: são eles que deslizam. O palco da imagem, que
  // escurece a parte de trás do texto, fica parado.
  function partsOf(slide) {
    return slide.querySelectorAll(":scope > .hb-hero__stage > .hb-hero__media, :scope > .hb-hero__content");
  }

  // Põe na tela só os destaques que aparecem agora (no máximo dois durante a passagem).
  // O destaque ativo fica sempre posicionado, mesmo antes de começar a entrar: ele já
  // aparece (classe is-active) no clique e, sem isso, cobria o banner por alguns quadros.
  function layout() {
    slides.forEach((slide, index) => {
      const offset = nearestCopy(index, position) - position;
      const visible = Math.abs(offset) < 0.999;
      const active = controller ? index === controller.index : slide.classList.contains("is-active");
      if (visible || active) {
        if (visible && !slide.classList.contains("is-in-view")) {
          slide.classList.add("is-in-view");
          showPoster(slide);
        } else if (!visible) {
          slide.classList.remove("is-in-view");
        }
        const place = Math.max(-1, Math.min(1, offset));
        const shift = Math.abs(place) < 0.0005 ? "" : `translate3d(${(place * 100).toFixed(3)}%, 0, 0)`;
        partsOf(slide).forEach((part) => { part.style.transform = shift; });
      } else if (slide.classList.contains("is-in-view")) {
        slide.classList.remove("is-in-view");
        partsOf(slide).forEach((part) => part.style.removeProperty("transform"));
        if (!controller || index !== controller.index) {
          pauseVideo(slide);
          slide.classList.remove("is-video-playing");
        }
      }
    });
  }

  // Ao parar, a posição volta a ser o número do destaque, sem mexer em nada na tela.
  function settle() {
    position = target = controller ? controller.index : Math.round(position);
    root.classList.remove("is-sliding");
    layout();
  }

  function step(now) {
    const current = motion;
    if (!current) {
      frame = 0;
      return;
    }
    // O horário do quadro pode ser um pouco anterior ao clique: nunca anda para trás.
    const progress = Math.max(0, Math.min(1, (now - current.start) / current.duration));
    position = current.from + (current.to - current.from) * current.ease(progress);
    layout();
    if (progress < 1) {
      frame = window.requestAnimationFrame(step);
      return;
    }
    frame = 0;
    motion = null;
    settle();
  }

  function stopSliding() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    motion = null;
    settle();
  }

  // Desliza até a posição pedida. Cliques rápidos somam: o movimento em curso
  // segue de onde está até o novo destino, sem pular. Quando a pessoa clica ou
  // arrasta, o banner responde na hora e freia no fim; a troca automática começa suave.
  function slideTo(next, gentle) {
    target = next;
    if (reducedMotion.matches || document.hidden) {
      stopSliding();
      return;
    }
    const distance = Math.abs(target - position);
    motion = {
      from: position,
      to: target,
      start: performance.now(),
      duration: SLIDE_MS * Math.min(1.6, Math.max(0.6, 0.6 + 0.4 * distance)),
      ease: frame || !gentle ? easeOut : easeInOut
    };
    root.classList.add("is-sliding");
    // Posiciona já, antes do próximo quadro ser desenhado.
    layout();
    if (!frame) frame = window.requestAnimationFrame(step);
  }

  function activate(index, settings = {}) {
    const slide = slides[index];
    const previousIndex = settings.previousIndex;
    const moved = Number.isInteger(previousIndex) && previousIndex !== index;
    const wasInView = slide.classList.contains("is-in-view");

    if (moved) {
      root.classList.add("has-rotated");
      const count = slides.length;
      const forward = (((index - previousIndex) % count) + count) % count;
      let steps;
      if (settings.source === "dot" || !settings.direction) {
        // Bolinhas: pelo caminho mais curto, para qualquer lado.
        steps = forward > count / 2 ? forward - count : forward;
      } else {
        // Setas, toque, teclado e troca automática: sempre no sentido pedido.
        steps = settings.direction > 0 ? forward : forward - count;
      }
      slideTo(target + steps, settings.source === "autoplay");
    } else if (!motion) {
      settle();
    }

    showPoster(slide);
    const video = videoOf(slide);
    if (video && moved && !wasInView && video.dataset.heroState) {
      // A paused video shows its last frame: keep the poster until it plays again.
      if (video.paused) slide.classList.remove("is-video-playing");
      try {
        video.currentTime = 0;
      } catch (error) {
        // Os metadados do vídeo ainda podem estar carregando.
      }
    }
    playVideo(slide);
    warmNeighbours(index);
  }

  controller = new HBCarouselController(root, {
    autoplay: true,
    autoplayWithReducedMotion: true,
    initialIndex: 0,
    loop: true,
    manageSlideState: true,
    maxDuration: MAX_DURATION_MS,
    pauseOnFocus: false,
    pauseOnHover: false,
    swipe: true,
    allowMouseSwipe: false,
    slides,
    keyboardTarget: root,
    swipeTarget: root.querySelector("[data-js-carousel-track]") || root,
    getDuration: readingDuration,
    onChange: (index, settings) => activate(index, settings || {})
  });

  root.addEventListener("hbcarousel:cycle", (event) => {
    renderProgress(event.detail || {});
    schedulePreload(event.detail || {});
  });
  root.addEventListener("hbcarousel:pause", syncPlayback);
  root.addEventListener("hbcarousel:play", syncPlayback);
  root.addEventListener("hbcarousel:motionchange", () => {
    if (reducedMotion.matches && motion) stopSliding();
    if (!videosAllowed()) slides.forEach((slide) => {
      pauseVideo(slide);
      slide.classList.remove("is-video-playing");
    });
    syncPlayback();
  });

  // A keyboard user reading a banner keeps it on screen: rotation waits while the
  // focus is on the banner's button (or the mouse is over the text), then continues.
  root.addEventListener("focusin", (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest(".hb-hero__content") && target.matches(":focus-visible")) {
      controller.hold("focus");
    }
  });
  root.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    if (!(next instanceof Element) || !root.contains(next) || !next.closest(".hb-hero__content")) controller.release("focus");
  });
  root.querySelectorAll(".hb-hero__copy").forEach((copy) => {
    copy.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") controller.hold("pointer");
    });
    copy.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") controller.release("pointer");
    });
  });

  document.addEventListener("hbnets:header-search-change", (event) => {
    if (event.detail && event.detail.open) controller.hold("header-search");
    else controller.release("header-search");
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (visible) controller.release("viewport");
      else controller.hold("viewport");
    }, { threshold: 0.01 }).observe(root);
  }

  // The other videos only load after the page has loaded, so the first screen is not
  // delayed by them.
  function onPageReady() {
    pageReady = true;
    warmNeighbours(controller.index);
    syncPlayback();
    if (controller.isAutoplayRunning()) schedulePreload({ running: true, remaining: controller.cycleRemaining });
  }
  if (pageReady) onPageReady();
  else window.addEventListener("load", () => window.setTimeout(onPageReady, 600), { once: true });

  if (saveData) root.querySelectorAll("video[autoplay]").forEach((video) => {
    video.autoplay = false;
    video.preload = "none";
    video.pause();
  });

  root.classList.add("is-ready");
  renderProgress({ duration: controller.cycleDuration, elapsed: 0, remaining: controller.cycleRemaining, running: controller.isAutoplayRunning() });
}

document.querySelectorAll("[data-js-hero]").forEach(setupHero);
