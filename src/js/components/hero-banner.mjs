import { HBCarouselController } from "./carousel.mjs";

// Banner principal da página inicial.
// Cada destaque fica na tela tempo suficiente para uma leitura calma, os vídeos só
// carregam quando o destaque está na tela (ou prestes a entrar) e o pôster continua
// visível até o vídeo realmente começar a tocar.

const FADE_MS = 700;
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
  const leaveTimers = new WeakMap();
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
    return source ? source.getAttribute("data-src") || "" : "";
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
    video.addEventListener("playing", () => {
      video.dataset.heroState = "ready";
      if (slide.classList.contains("is-active") || slide.classList.contains("is-leaving")) {
        slide.classList.add("is-video-playing");
      }
    });
    video.preload = "auto";
    video.src = first;
    video.load();
    return video;
  }

  function playVideo(slide) {
    if (!pageReady || blockingPause()) return;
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

  function activate(index, previousIndex) {
    const slide = slides[index];
    const previous = Number.isInteger(previousIndex) && previousIndex !== index ? slides[previousIndex] : null;

    slides.forEach((item) => {
      if (item !== previous && item !== slide && !leaveTimers.has(item)) item.classList.remove("is-leaving");
    });

    if (previous) {
      root.classList.add("has-rotated");
      window.clearTimeout(leaveTimers.get(previous));
      previous.classList.add("is-leaving");
      leaveTimers.set(previous, window.setTimeout(() => {
        leaveTimers.delete(previous);
        previous.classList.remove("is-leaving", "is-video-playing");
        pauseVideo(previous);
      }, FADE_MS));
    }

    if (leaveTimers.has(slide)) {
      window.clearTimeout(leaveTimers.get(slide));
      leaveTimers.delete(slide);
      slide.classList.remove("is-leaving");
    }

    showPoster(slide);
    const video = videoOf(slide);
    if (video && previous && video.dataset.heroState) {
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
    onChange: (index, settings) => activate(index, settings ? settings.previousIndex : undefined)
  });

  root.addEventListener("hbcarousel:cycle", (event) => {
    renderProgress(event.detail || {});
    schedulePreload(event.detail || {});
  });
  root.addEventListener("hbcarousel:pause", syncPlayback);
  root.addEventListener("hbcarousel:play", syncPlayback);
  root.addEventListener("hbcarousel:motionchange", () => {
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

  // The first video only starts after the page has loaded, so the poster (the
  // largest image on the first screen) and the text are not delayed by it.
  function onPageReady() {
    pageReady = true;
    warmNeighbours(controller.index);
    syncPlayback();
    if (controller.isAutoplayRunning()) schedulePreload({ running: true, remaining: controller.cycleRemaining });
  }
  if (pageReady) onPageReady();
  else window.addEventListener("load", () => window.setTimeout(onPageReady, 600), { once: true });

  root.classList.add("is-ready");
  renderProgress({ duration: controller.cycleDuration, elapsed: 0, remaining: controller.cycleRemaining, running: controller.isAutoplayRunning() });
}

document.querySelectorAll("[data-js-hero]").forEach(setupHero);
