const DEFAULT_SELECTORS = {
  track: "[data-js-carousel-track]",
  slide: "[data-js-carousel-slide]",
  previous: "[data-js-carousel-prev]",
  next: "[data-js-carousel-next]",
  dots: "[data-js-carousel-dots]",
  dot: "[data-js-carousel-dot]"
};

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

export class HBCarouselController {
  constructor(root, options = {}) {
    if (!(root instanceof HTMLElement)) {
      throw new TypeError("O carrossel precisa de um elemento raiz válido.");
    }

    this.root = root;
    this.options = {
      autoplay: false,
      autoplayDuration: 8000,
      autoplayWithReducedMotion: false,
      initialIndex: 0,
      loop: false,
      manageSlideState: true,
      maxDuration: 8000,
      pauseOnFocus: true,
      pauseOnHover: true,
      swipe: true,
      allowMouseSwipe: true,
      touchOnlyOnMobile: false,
      swipeThreshold: 42,
      ...options,
      selectors: {
        ...DEFAULT_SELECTORS,
        ...(options.selectors || {})
      }
    };

    this.track = this.options.track || root.querySelector(this.options.selectors.track);
    this.slides = this.options.slides
      ? Array.from(this.options.slides)
      : Array.from(root.querySelectorAll(this.options.selectors.slide));
    this.previousButton = this.options.previousButton || root.querySelector(this.options.selectors.previous);
    this.nextButton = this.options.nextButton || root.querySelector(this.options.selectors.next);
    this.dotsRoot = this.options.dotsRoot || root.querySelector(this.options.selectors.dots);
    this.keyboardTarget = this.options.keyboardTarget || this.track || root;
    this.swipeTarget = this.options.swipeTarget || this.track || root;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.pauseReasons = new Set();
    this.timer = null;
    this.cycleStartedAt = 0;
    this.cycleDuration = 0;
    this.cycleRemaining = 0;
    this.pointerGesture = null;
    this.resizeFrame = null;
    this.destroyCallbacks = [];
    this.dotDestroyCallbacks = [];

    const maxIndex = this.getMaxIndex();
    this.index = clamp(Number(this.options.initialIndex) || 0, 0, maxIndex);

    this.buildDots();
    this.bindControls();
    this.bindPauseRules();
    this.bindSwipe();
    this.bindReducedMotion();
    this.bindResize();
    this.resetCycle();
    this.render({ behavior: "auto", source: "initial" });
    this.scheduleAutoplay();

    root.hbCarousel = this;
    root.setAttribute("data-js-carousel-ready", "true");
  }

  getMaxIndex() {
    const configuredMaximum = typeof this.options.getMaxIndex === "function"
      ? Number(this.options.getMaxIndex(this))
      : this.slides.length - 1;

    return clamp(Number.isFinite(configuredMaximum) ? configuredMaximum : 0, 0, Math.max(0, this.slides.length - 1));
  }

  getDuration() {
    const configuredDuration = typeof this.options.getDuration === "function"
      ? Number(this.options.getDuration(this.slides[this.index], this.index, this))
      : Number(this.options.autoplayDuration);

    const maximum = Math.max(1000, Number(this.options.maxDuration) || 8000);
    return clamp(Number.isFinite(configuredDuration) ? configuredDuration : 8000, 1000, maximum);
  }

  getState() {
    return {
      autoplayEnabled: Boolean(this.options.autoplay) && (this.options.autoplayWithReducedMotion || !this.reducedMotion.matches),
      index: this.index,
      maxIndex: this.getMaxIndex(),
      pauseReasons: Array.from(this.pauseReasons),
      running: this.timer !== null
    };
  }

  isAutoplayRunning() {
    return this.timer !== null;
  }

  shouldAutoplay() {
    return Boolean(this.options.autoplay)
      && this.slides.length > 1
      && (this.options.autoplayWithReducedMotion || !this.reducedMotion.matches)
      && this.pauseReasons.size === 0
      && !document.hidden;
  }

  buildDots() {
    this.dotDestroyCallbacks.forEach((callback) => callback());
    this.dotDestroyCallbacks = [];

    if (!(this.dotsRoot instanceof HTMLElement)) {
      this.dots = [];
      return;
    }

    if (typeof this.options.buildDots === "function") {
      this.options.buildDots(this.dotsRoot, this.getMaxIndex() + 1, this);
    }

    this.dots = Array.from(this.dotsRoot.querySelectorAll(this.options.selectors.dot));
    this.dots.forEach((dot, dotIndex) => {
      const handleClick = () => this.goTo(dotIndex, { source: "dot", manual: true });
      dot.addEventListener("click", handleClick);
      this.dotDestroyCallbacks.push(() => dot.removeEventListener("click", handleClick));
    });
  }

  bindControls() {
    if (this.previousButton instanceof HTMLElement) {
      const handlePrevious = () => this.previous({ source: "previous", manual: true });
      this.previousButton.addEventListener("click", handlePrevious);
      this.destroyCallbacks.push(() => this.previousButton.removeEventListener("click", handlePrevious));
    }

    if (this.nextButton instanceof HTMLElement) {
      const handleNext = () => this.next({ source: "next", manual: true });
      this.nextButton.addEventListener("click", handleNext);
      this.destroyCallbacks.push(() => this.nextButton.removeEventListener("click", handleNext));
    }

    if (this.keyboardTarget instanceof HTMLElement) {
      const handleKeyboard = (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
        if (event.target instanceof Element && event.target !== this.keyboardTarget && event.target.closest("a, button, select, summary")) return;

        event.preventDefault();
        if (event.key === "ArrowLeft") {
          this.previous({ source: "keyboard", manual: true });
        } else {
          this.next({ source: "keyboard", manual: true });
        }
      };
      this.keyboardTarget.addEventListener("keydown", handleKeyboard);
      this.destroyCallbacks.push(() => this.keyboardTarget.removeEventListener("keydown", handleKeyboard));
    }

  }

  bindPauseRules() {
    if (this.options.pauseOnHover) {
      const handlePointerEnter = (event) => {
        if (!event.pointerType || event.pointerType === "mouse") this.hold("hover");
      };
      const handlePointerLeave = (event) => {
        if (!event.pointerType || event.pointerType === "mouse") this.release("hover");
      };
      this.root.addEventListener("pointerenter", handlePointerEnter);
      this.root.addEventListener("pointerleave", handlePointerLeave);
      this.destroyCallbacks.push(() => {
        this.root.removeEventListener("pointerenter", handlePointerEnter);
        this.root.removeEventListener("pointerleave", handlePointerLeave);
      });
    }

    if (this.options.pauseOnFocus) {
      const handleFocusIn = () => this.hold("focus");
      const handleFocusOut = () => {
        window.setTimeout(() => {
          const activeElement = document.activeElement;
          if (!this.root.contains(activeElement)) this.release("focus");
        }, 0);
      };
      this.root.addEventListener("focusin", handleFocusIn);
      this.root.addEventListener("focusout", handleFocusOut);
      this.destroyCallbacks.push(() => {
        this.root.removeEventListener("focusin", handleFocusIn);
        this.root.removeEventListener("focusout", handleFocusOut);
      });
    }

    const handleVisibility = () => {
      if (document.hidden) this.hold("document-hidden");
      else this.release("document-hidden");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    this.destroyCallbacks.push(() => document.removeEventListener("visibilitychange", handleVisibility));
  }

  bindSwipe() {
    if (!this.options.swipe || !(this.swipeTarget instanceof HTMLElement) || !window.PointerEvent) return;

    const handlePointerDown = (event) => {
      if (event.pointerType === "mouse" && !this.options.allowMouseSwipe) return;
      if (this.options.touchOnlyOnMobile
        && window.matchMedia("(max-width: 767px)").matches
        && event.pointerType !== "touch") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("a, button, input, textarea, select, summary")) return;

      this.pointerGesture = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        axis: "pending",
        dragging: false
      };
      this.hold("gesture");

      if (typeof this.swipeTarget.setPointerCapture === "function") {
        try {
          this.swipeTarget.setPointerCapture(event.pointerId);
        } catch (error) {
          // Eventos sintéticos não possuem um ponteiro ativo para capturar.
        }
      }
    };

    const getPointerPosition = (event, gesture) => ({
      x: Number.isFinite(event.clientX) ? event.clientX : gesture.lastX,
      y: Number.isFinite(event.clientY) ? event.clientY : gesture.lastY
    });

    const releasePointerCapture = (pointerId) => {
      if (typeof this.swipeTarget.releasePointerCapture !== "function") return;
      try {
        if (this.swipeTarget.hasPointerCapture(pointerId)) this.swipeTarget.releasePointerCapture(pointerId);
      } catch (error) {
        // O ponteiro pode já ter sido liberado pelo navegador.
      }
    };

    const notifySwipeEnd = (detail) => {
      if (typeof this.options.onSwipeEnd === "function") this.options.onSwipeEnd(detail, this);
    };

    const handleSwipeCommit = (detail) => {
      if (typeof this.options.onSwipeCommit !== "function") return false;
      return this.options.onSwipeCommit(detail, this) === true;
    };

    const handlePointerMove = (event) => {
      const gesture = this.pointerGesture;
      if (!gesture || event.pointerId !== gesture.id) return;

      const position = getPointerPosition(event, gesture);
      gesture.lastX = position.x;
      gesture.lastY = position.y;

      const deltaX = position.x - gesture.startX;
      const deltaY = position.y - gesture.startY;
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (gesture.axis === "pending") {
        if (absX < 7 && absY < 7) return;
        if (absY > absX * 1.1) {
          gesture.axis = "vertical";
          this.pointerGesture = null;
          this.release("gesture");
          releasePointerCapture(event.pointerId);
          notifySwipeEnd({
            cancelled: true,
            committed: false,
            deltaX,
            deltaY,
            dragging: false,
            reason: "vertical"
          });
          return;
        }
        gesture.axis = "horizontal";
        gesture.dragging = true;
      }

      if (gesture.axis !== "horizontal") return;
      if (typeof this.options.onSwipeMove === "function") event.preventDefault();
      if (typeof this.options.onSwipeMove === "function") {
        this.options.onSwipeMove({
          deltaX,
          deltaY,
          dragging: true,
          event
        }, this);
      }
    };

    const finishPointer = (event, cancelled = false) => {
      const gesture = this.pointerGesture;
      if (!gesture || event.pointerId !== gesture.id) return;

      const position = getPointerPosition(event, gesture);
      const deltaX = position.x - gesture.startX;
      const deltaY = position.y - gesture.startY;
      const committed = !cancelled
        && Math.abs(deltaX) >= this.options.swipeThreshold
        && Math.abs(deltaX) > Math.abs(deltaY);
      this.pointerGesture = null;
      this.release("gesture");
      releasePointerCapture(event.pointerId);

      const swipeDetail = {
        cancelled,
        committed,
        deltaX,
        deltaY,
        dragging: gesture.dragging,
        handled: committed && handleSwipeCommit({
          cancelled,
          committed,
          deltaX,
          deltaY,
          dragging: gesture.dragging
        }),
        reason: cancelled ? "cancelled" : "released"
      };

      // A custom commit can animate a loop through a cloned slide. In that
      // case it owns the final state; regular swipes first release the live
      // drag position and only then move the carousel to the next slide.
      notifySwipeEnd(swipeDetail);

      if (committed && !swipeDetail.handled) {
        if (deltaX > 0) this.previous({ source: "swipe", manual: true });
        else this.next({ source: "swipe", manual: true });
      }
    };

    const handlePointerUp = (event) => finishPointer(event, false);
    const handlePointerCancel = (event) => finishPointer(event, true);
    this.swipeTarget.addEventListener("pointerdown", handlePointerDown, { passive: true });
    this.swipeTarget.addEventListener("pointermove", handlePointerMove, { passive: false });
    this.swipeTarget.addEventListener("pointerup", handlePointerUp, { passive: true });
    this.swipeTarget.addEventListener("pointercancel", handlePointerCancel, { passive: true });
    this.destroyCallbacks.push(() => {
      this.swipeTarget.removeEventListener("pointerdown", handlePointerDown);
      this.swipeTarget.removeEventListener("pointermove", handlePointerMove);
      this.swipeTarget.removeEventListener("pointerup", handlePointerUp);
      this.swipeTarget.removeEventListener("pointercancel", handlePointerCancel);
    });
  }

  bindReducedMotion() {
    const handleReducedMotion = () => {
      this.resetCycle();
      this.scheduleAutoplay();
      this.emit("hbcarousel:motionchange", { reducedMotion: this.reducedMotion.matches });
    };

    if (typeof this.reducedMotion.addEventListener === "function") {
      this.reducedMotion.addEventListener("change", handleReducedMotion);
      this.destroyCallbacks.push(() => this.reducedMotion.removeEventListener("change", handleReducedMotion));
    } else if (typeof this.reducedMotion.addListener === "function") {
      this.reducedMotion.addListener(handleReducedMotion);
      this.destroyCallbacks.push(() => this.reducedMotion.removeListener(handleReducedMotion));
    }
  }

  bindResize() {
    const handleResize = () => {
      if (this.resizeFrame !== null) window.cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = window.requestAnimationFrame(() => {
        this.resizeFrame = null;
        const previousMaximum = this.getMaxIndex();
        this.buildDots();
        this.index = clamp(this.index, 0, previousMaximum);
        this.render({ behavior: "auto", source: "resize" });
      });
    };

    // Observa a própria faixa: refaz as medidas quando a janela muda e também quando um
    // carrossel que estava escondido aparece.
    let knownWidth = this.track ? this.track.clientWidth : 0;
    const observer = new ResizeObserver(() => {
      const width = this.track.clientWidth;
      if (!width || width === knownWidth) return;
      knownWidth = width;
      handleResize();
    });
    if (this.track) observer.observe(this.track);
    this.destroyCallbacks.push(() => observer.disconnect());
  }

  normalizeIndex(index) {
    const maximum = this.getMaxIndex();
    if (!this.options.loop) return clamp(index, 0, maximum);
    if (index < 0) return maximum;
    if (index > maximum) return 0;
    return index;
  }

  goTo(index, settings = {}) {
    const requested = Number(index) || 0;
    const nextIndex = this.normalizeIndex(requested);
    const previousIndex = this.index;
    this.index = nextIndex;
    this.resetCycle();
    this.render({
      behavior: settings.behavior || (this.reducedMotion.matches ? "auto" : "smooth"),
      // Para onde o pedido apontava antes de dar a volta: 1 para a frente (próximo,
      // mesmo do último para o primeiro), -1 para trás. Quem desenha o movimento usa isso.
      direction: Math.sign(requested - previousIndex),
      previousIndex,
      source: settings.source || "programmatic"
    });
    this.scheduleAutoplay();
  }

  previous(settings = {}) {
    this.goTo(this.index - 1, settings);
  }

  next(settings = {}) {
    this.goTo(this.index + 1, settings);
  }

  hold(reason) {
    if (!reason || this.pauseReasons.has(reason)) return;
    this.pauseReasons.add(reason);
    this.freezeCycle();
    this.emit("hbcarousel:pause", { reason });
  }

  release(reason) {
    if (!this.pauseReasons.delete(reason)) return;
    this.scheduleAutoplay();
    this.emit("hbcarousel:play", { reason, reducedMotion: this.reducedMotion.matches });
  }

  resetCycle() {
    this.clearTimer();
    this.cycleDuration = this.getDuration();
    this.cycleRemaining = this.cycleDuration;
    this.cycleStartedAt = 0;
  }

  freezeCycle() {
    if (this.timer !== null && this.cycleStartedAt) {
      this.cycleRemaining = Math.max(0, this.cycleRemaining - (performance.now() - this.cycleStartedAt));
    }
    this.clearTimer();
    this.cycleStartedAt = 0;
    this.emitCycle();
  }

  clearTimer() {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  scheduleAutoplay() {
    this.clearTimer();
    if (!this.shouldAutoplay()) {
      this.emitCycle();
      return;
    }

    if (this.cycleRemaining <= 0 || this.cycleRemaining > this.cycleDuration) {
      this.cycleRemaining = this.cycleDuration;
    }
    this.cycleStartedAt = performance.now();
    this.timer = window.setTimeout(() => {
      this.timer = null;
      this.cycleRemaining = 0;
      this.next({ source: "autoplay", manual: false, behavior: "smooth" });
    }, this.cycleRemaining);
    this.emitCycle();
  }

  emitCycle() {
    const elapsed = this.cycleDuration > 0 ? this.cycleDuration - this.cycleRemaining : 0;
    this.emit("hbcarousel:cycle", {
      duration: this.cycleDuration,
      elapsed,
      remaining: this.cycleRemaining,
      running: this.timer !== null
    });
  }

  render(settings = {}) {
    const maximum = this.getMaxIndex();
    this.index = clamp(this.index, 0, maximum);

    if (this.options.manageSlideState) {
      this.slides.forEach((slide, slideIndex) => {
        const active = slideIndex === this.index;
        slide.classList.toggle("is-active", active);
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
        if (active) slide.removeAttribute("inert");
        else slide.setAttribute("inert", "");
      });
    }

    this.dots.forEach((dot, dotIndex) => {
      const active = dotIndex === this.index;
      dot.classList.toggle("is-active", active);
      dot.classList.toggle("active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    this.updateNavigationButtons();

    if (typeof this.options.render === "function") {
      this.options.render({
        behavior: settings.behavior || "auto",
        controller: this,
        index: this.index,
        previousIndex: settings.previousIndex,
        source: settings.source || "programmatic"
      });
    }

    if (typeof this.options.onChange === "function") {
      this.options.onChange(this.index, settings, this);
    }

    this.emit("hbcarousel:change", {
      behavior: settings.behavior || "auto",
      previousIndex: settings.previousIndex,
      source: settings.source || "programmatic"
    });
  }

  updateNavigationButtons() {
    const maximum = this.getMaxIndex();
    const previousDisabled = !this.options.loop && this.index <= 0;
    const nextDisabled = !this.options.loop && this.index >= maximum;

    [[this.previousButton, previousDisabled], [this.nextButton, nextDisabled]].forEach(([button, disabled]) => {
      if (!(button instanceof HTMLButtonElement)) return;
      button.disabled = disabled;
      button.classList.toggle("is-disabled", disabled);
      button.setAttribute("aria-disabled", String(disabled));
    });
  }

  emit(name, detail = {}) {
    this.root.dispatchEvent(new CustomEvent(name, {
      detail: {
        ...detail,
        index: this.index,
        state: this.getState()
      }
    }));
  }

  refresh() {
    this.buildDots();
    this.index = clamp(this.index, 0, this.getMaxIndex());
    this.resetCycle();
    this.render({ behavior: "auto", source: "refresh" });
    this.scheduleAutoplay();
  }

  destroy() {
    this.clearTimer();
    if (this.resizeFrame !== null) window.cancelAnimationFrame(this.resizeFrame);
    this.destroyCallbacks.forEach((callback) => callback());
    this.dotDestroyCallbacks.forEach((callback) => callback());
    this.destroyCallbacks = [];
    this.dotDestroyCallbacks = [];
    delete this.root.hbCarousel;
    this.root.removeAttribute("data-js-carousel-ready");
  }
}

window.HBCarouselController = HBCarouselController;
