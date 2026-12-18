// Carrossel do topo da página inicial.
import { HBCarouselController } from "./carousel.mjs";
import { bindPointerFollowGlow } from "./pointer-glow.mjs";
import { handleSupportContactClick } from "./contact.mjs";

// Banner com destaques das páginas internas (TV e streaming, Quem somos, Trabalhe conosco, Aplicativo).
// A página inicial tem banner próprio (src/js/components/hero-banner.mjs) e não usa este.
// Hero Banner Slider
function setupHeroCarousel() {
 var slider = document.querySelector("[data-js-hero-carousel]");
 if (!(slider instanceof HTMLElement)) return;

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

 controller = new HBCarouselController(slider, {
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
