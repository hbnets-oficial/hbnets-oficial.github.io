const HERO_TITLE_SELECTOR = ".hero-slide__title";
const INITIAL_DELAY = 90;
const SLIDE_TRANSITION_FALLBACK = 560;

function setTitleContent(element, text) {
  if (!(element instanceof HTMLElement)) return;

  if (!element.classList.contains("hero-slide__title--hb-accent")) {
    element.textContent = text;
    return;
  }

  const accentStart = text.indexOf("HB");
  if (accentStart < 0) {
    element.textContent = text;
    return;
  }

  element.textContent = "";
  if (accentStart > 0) element.appendChild(document.createTextNode(text.slice(0, accentStart)));

  const accent = document.createElement("span");
  accent.className = "hero-slide__title-accent";
  accent.textContent = "HB";
  element.appendChild(accent);

  if (accentStart + 2 < text.length) {
    element.appendChild(document.createTextNode(text.slice(accentStart + 2)));
  }
}

function getFullText(title) {
  if (!(title instanceof HTMLElement)) return "";

  if (!title.dataset.fullText) {
    title.dataset.fullText = title.textContent || "";
  }

  const text = title.dataset.fullText;
  title.setAttribute("aria-label", text);
  return text;
}

function getLineAwareText(title, text) {
  if (!(title instanceof HTMLElement) || !text) return text || "";

  const tokens = text.match(/\S+\s*/g);
  if (!tokens || tokens.length < 2) return text;

  const originalText = title.textContent;
  const originalMinHeight = title.style.minHeight;
  title.textContent = text;

  const textNode = title.firstChild;
  if (!(textNode instanceof Text)) {
    title.textContent = originalText;
    title.style.minHeight = originalMinHeight;
    return text;
  }

  const range = document.createRange();
  const lines = [];
  let currentLine = "";
  let currentTop = null;
  let offset = 0;

  tokens.forEach((token) => {
    const tokenTextLength = token.replace(/\s+$/, "").length;
    const tokenEnd = offset + tokenTextLength;

    if (tokenTextLength > 0) {
      range.setStart(textNode, offset);
      range.setEnd(textNode, tokenEnd);

      const top = Math.round(range.getBoundingClientRect().top);
      if (currentTop === null || Math.abs(top - currentTop) <= 2) {
        currentLine += token;
      } else {
        lines.push(currentLine.trimEnd());
        currentLine = token;
      }

      currentTop = top;
    }

    offset += token.length;
  });

  if (typeof range.detach === "function") range.detach();
  if (currentLine) lines.push(currentLine.trimEnd());

  title.textContent = originalText;
  title.style.minHeight = originalMinHeight;
  return lines.length > 1 ? lines.join("\n") : text;
}

function reserveTextSpace(element, text) {
  if (!(element instanceof HTMLElement)) return;

  const originalText = element.textContent;
  const originalMinHeight = element.style.minHeight;
  const originalWhiteSpace = element.style.whiteSpace;

  element.classList.remove("is-typing", "is-typing-done");
  element.style.minHeight = "";
  element.style.whiteSpace = "pre-line";
  element.textContent = text;

  const height = element.getBoundingClientRect().height;
  element.style.minHeight = height > 0 ? `${height}px` : originalMinHeight;
  element.textContent = originalText;
  element.style.whiteSpace = originalWhiteSpace;
}

function createHeroTypewriter(root) {
  const slides = Array.from(root.querySelectorAll("[data-js-carousel-slide]"));
  const titles = slides
    .map((slide) => slide.querySelector(HERO_TITLE_SELECTOR))
    .filter((title) => title instanceof HTMLElement);

  if (!slides.length || !titles.length) return;

  titles.forEach(getFullText);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const transitionTrack = root.querySelector("[data-js-carousel-track]");
  let startTimer = null;
  let transitionTimer = null;
  let transitionEndHandler = null;
  let runId = 0;
  let lastScheduledIndex = null;
  let animationVisibility = null;
  const visualPauseReasons = new Set(["viewport", "document-hidden", "header-search"]);

  function clearTimers() {
    if (startTimer !== null) {
      window.clearTimeout(startTimer);
      startTimer = null;
    }

    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    if (transitionTrack instanceof HTMLElement && transitionEndHandler) {
      transitionTrack.removeEventListener("transitionend", transitionEndHandler);
      transitionEndHandler = null;
    }
  }

  function isHeroInViewport() {
    const bounds = root.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    return bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < viewportHeight;
  }

  function canAnimateHero() {
    if (document.hidden || root.classList.contains("is-hero-out-of-view") || !isHeroInViewport()) {
      return false;
    }

    const controller = root.hbCarousel;
    const pauseReasons = controller?.pauseReasons;
    if (pauseReasons && typeof pauseReasons.has === "function") {
      return !Array.from(visualPauseReasons).some((reason) => pauseReasons.has(reason));
    }

    return true;
  }

  function syncAnimationVisibility() {
    const nextVisibility = canAnimateHero();
    if (animationVisibility === nextVisibility) return;

    const wasVisible = animationVisibility;
    animationVisibility = nextVisibility;
    root.classList.toggle("is-hero-animation-paused", !nextVisibility);

    if (!nextVisibility) return;

    const activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
    const activeTitle = titles[resolvedIndex];
    const hasRenderedEffect = activeTitle?.querySelector(".hero-slide__wave-letter");
    if (wasVisible === false && !hasRenderedEffect) {
      schedule(resolvedIndex, "initial");
    }
  }

  function clearTitle(title) {
    if (!(title instanceof HTMLElement)) return;

    title.classList.remove("is-typing", "is-typing-done");
    title.removeAttribute("data-wave-text");
    title.classList.add("is-typewriter-pending");
    title.style.minHeight = "";
    title.textContent = "";
  }

  function preserveTitle(title) {
    if (!(title instanceof HTMLElement)) return;

    title.classList.remove("is-typewriter-pending", "is-typing", "is-typing-done");
    title.removeAttribute("data-wave-text");
    title.style.minHeight = "";
    if (!title.textContent) setTitleContent(title, getFullText(title));
  }

  function prepareTitles(activeTitle, previousTitle) {
    titles.forEach((title) => {
      if (title === previousTitle && title !== activeTitle) {
        preserveTitle(title);
      } else if (title !== activeTitle) {
        clearTitle(title);
      }
    });
  }

  function showTitleImmediately(title) {
    prepareTitles(title, null);
    title.classList.remove("is-typewriter-pending", "is-typing", "is-typing-done");
    title.removeAttribute("data-wave-text");
    title.style.minHeight = "";
    setTitleContent(title, getFullText(title));
  }

  function renderWaveText(
    element,
    text,
    startDelay = 0,
    currentRunId = null,
    trackTypingState = false,
    onComplete = null
  ) {
    element.classList.remove("is-typewriter-pending", "is-typing", "is-typing-done");
    if (trackTypingState) {
      element.setAttribute("data-wave-text", "true");
      element.classList.add("is-typing");
    }
    element.setAttribute("aria-label", text);
    element.textContent = "";

    let letterCount = 0;
    const getEffectWords = (phrase) => new Set(
      (phrase || "")
        .split(/\s+/)
        .map((word) => word.toLocaleLowerCase("pt-BR"))
        .filter(Boolean)
    );
    const pixelatedWords = getEffectWords(element.dataset.wavePixelatedPhrase);
    const constantWaveWords = getEffectWords(element.dataset.waveConstantPhrase);
    const shiningWords = getEffectWords(element.dataset.waveShiningPhrase);

    const appendWord = (word) => {
      const wordElement = document.createElement("span");
      wordElement.className = "hero-slide__wave-word";
      wordElement.setAttribute("aria-hidden", "true");
      const normalizedWord = word.toLocaleLowerCase("pt-BR");
      const accentWord = element.classList.contains("hero-slide__title--hb-accent")
        && normalizedWord.startsWith("hb");
      if (pixelatedWords.has(normalizedWord)) wordElement.classList.add("hero-slide__wave-word--pixelated");
      if (constantWaveWords.has(normalizedWord)) wordElement.classList.add("hero-slide__wave-word--constant");
      if (shiningWords.has(normalizedWord)) wordElement.classList.add("hero-slide__wave-word--shining");
      let wordLetterCount = 0;

      Array.from(word).forEach((character) => {
        const letter = document.createElement("span");
        letter.className = "hero-slide__wave-letter";
        letter.setAttribute("aria-hidden", "true");
        letter.style.setProperty("--hero-letter-index", String(letterCount));
        letter.style.setProperty("--hero-word-letter-index", String(wordLetterCount));
        letter.style.setProperty("--hero-wave-start-delay", `${startDelay}ms`);
        if (accentWord && wordLetterCount < 2) letter.classList.add("hero-slide__wave-letter--accent");
        letter.textContent = character;
        wordElement.appendChild(letter);
        letterCount += 1;
        wordLetterCount += 1;
      });

      element.appendChild(wordElement);
    };

    const segments = text.match(/\r?\n|[^\S\r\n]+|[^\s]+/g) || [];
    segments.forEach((segment) => {
      if (/^\r?\n$/.test(segment)) {
        element.appendChild(document.createElement("br"));
        const textSpacer = document.createElement("span");
        textSpacer.className = "hero-slide__wave-break-spacer";
        textSpacer.setAttribute("aria-hidden", "true");
        textSpacer.textContent = " ";
        element.appendChild(textSpacer);
        return;
      }

      if (/^[^\S\r\n]+$/.test(segment)) {
        element.appendChild(document.createTextNode(segment));
        return;
      }

      appendWord(segment);
    });

    if (pixelatedWords.size && trackTypingState && !reducedMotion.matches) {
      const words = Array.from(element.querySelectorAll(".hero-slide__wave-word--pixelated"));
      const anchor = words.at(-1);
      anchor?.classList.add("hero-slide__buffer-anchor");
      const freeze = () => {
        if (currentRunId !== runId || !element.isConnected || reducedMotion.matches) return;
        if (anchor && words.length) {
          const bounds = words.map((word) => word.getBoundingClientRect());
          const left = Math.min(...bounds.map((box) => box.left));
          const right = Math.max(...bounds.map((box) => box.right));
          const anchorBox = anchor.getBoundingClientRect();
          anchor.style.setProperty("--buffer-center-x", `${(left + right) / 2 - anchorBox.left}px`);
        }
        words.forEach((word) => word.classList.add("is-buffering"));
        window.setTimeout(() => {
          words.forEach((word) => word.classList.remove("is-buffering"));
          if (currentRunId === runId && element.isConnected && !reducedMotion.matches) {
            window.setTimeout(freeze, 1300);
          }
        }, 700);
      };
      window.setTimeout(freeze, 2000);
    }

    if (trackTypingState) {
      const completionDelay = startDelay + Math.max(letterCount - 1, 0) * 24 + 400;
      window.setTimeout(() => {
        if (currentRunId !== runId) return;
        element.classList.remove("is-typing");
        element.classList.add("is-typing-done");
        if (typeof onComplete === "function") onComplete();
      }, completionDelay);
    }
  }

  function showDescriptionImmediately(description) {
    if (!(description instanceof HTMLElement)) return;

    description.classList.remove("is-typewriter-pending");
    description.style.minHeight = "";
    description.textContent = getFullText(description);
  }

  function typeTitle(title, text, currentRunId, onComplete = null) {
    if (currentRunId !== runId) return;

    renderWaveText(title, text, 0, currentRunId, true, onComplete);
  }

  function schedule(index, source, previousIndex) {
    const activeTitle = titles[Number(index)] || titles[0];
    if (!(activeTitle instanceof HTMLElement)) return;

    runId += 1;
    const currentRunId = runId;
    clearTimers();
    const previousTitle = Number.isInteger(Number(previousIndex))
      ? titles[Number(previousIndex)]
      : null;
    const activeSlide = activeTitle.closest("[data-js-carousel-slide]");
    const activeDescription = activeSlide?.querySelector(".hero-slide__desc");
    const descriptionText = activeDescription instanceof HTMLElement
      ? getFullText(activeDescription)
      : "";

    if (reducedMotion.matches) {
      showTitleImmediately(activeTitle);
      showDescriptionImmediately(activeDescription);
      return;
    }

    if (animationVisibility !== true) {
      showTitleImmediately(activeTitle);
      showDescriptionImmediately(activeDescription);
      return;
    }

    const fullText = getFullText(activeTitle);
    const typingText = getLineAwareText(activeTitle, fullText);
    const descriptionTypingText = activeDescription instanceof HTMLElement
      ? getLineAwareText(activeDescription, descriptionText)
      : "";
    prepareTitles(activeTitle, previousTitle);
    reserveTextSpace(activeTitle, typingText);
    reserveTextSpace(activeDescription, descriptionTypingText);
    activeTitle.textContent = "";
    activeTitle.classList.add("is-typewriter-pending");
    if (activeDescription instanceof HTMLElement) {
      activeDescription.classList.add("is-typewriter-pending");
      activeDescription.textContent = "";
    }

    const startTitle = () => {
      if (currentRunId !== runId) return;
      if (transitionTimer !== null) window.clearTimeout(transitionTimer);
      transitionTimer = null;
      startTimer = null;
      if (previousTitle && previousTitle !== activeTitle) clearTitle(previousTitle);
      typeTitle(activeTitle, typingText, currentRunId, () => {
        if (currentRunId !== runId || !(activeDescription instanceof HTMLElement)) return;
        renderWaveText(activeDescription, descriptionTypingText, 0, currentRunId);
      });
    };

    if (source === "initial") {
      startTimer = window.setTimeout(startTitle, INITIAL_DELAY);
      return;
    }

    if (!(transitionTrack instanceof HTMLElement)) {
      startTitle();
      return;
    }

    transitionEndHandler = (event) => {
      if (event.target !== transitionTrack || event.propertyName !== "transform") return;
      transitionTrack.removeEventListener("transitionend", transitionEndHandler);
      transitionEndHandler = null;
      startTitle();
    };
    transitionTrack.addEventListener("transitionend", transitionEndHandler);
    transitionTimer = window.setTimeout(() => {
      if (transitionEndHandler) {
        transitionTrack.removeEventListener("transitionend", transitionEndHandler);
        transitionEndHandler = null;
      }
      startTitle();
    }, SLIDE_TRANSITION_FALLBACK);
  }

  function handleChange(event) {
    const detail = event.detail || {};
    const nextIndex = Number(detail.index) || 0;
    if (lastScheduledIndex === nextIndex && detail.source !== "initial") return;

    lastScheduledIndex = nextIndex;
    schedule(nextIndex, detail.source || "change", detail.previousIndex);
  }

  root.addEventListener("hbcarousel:change", handleChange);
  root.addEventListener("hbcarousel:pause", syncAnimationVisibility);
  root.addEventListener("hbcarousel:play", syncAnimationVisibility);
  document.addEventListener("visibilitychange", syncAnimationVisibility);

  const handleReducedMotionChange = () => {
    if (reducedMotion.matches) {
      runId += 1;
      clearTimers();
      const activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
      const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
      showTitleImmediately(titles[resolvedIndex]);
      showDescriptionImmediately(slides[resolvedIndex]?.querySelector(".hero-slide__desc"));
      return;
    }

    const activeIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
    schedule(activeIndex >= 0 ? activeIndex : 0, "initial");
  };

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", handleReducedMotionChange);
  } else if (typeof reducedMotion.addListener === "function") {
    reducedMotion.addListener(handleReducedMotionChange);
  }

  const initialIndex = slides.findIndex((slide) => slide.classList.contains("is-active"));
  lastScheduledIndex = initialIndex >= 0 ? initialIndex : 0;
  syncAnimationVisibility();
  schedule(lastScheduledIndex, "initial");
}

if (window.hbFontsReady) {
  window.hbFontsReady.then(() => {
    document.querySelectorAll("[data-js-hero-carousel]").forEach(createHeroTypewriter);
  });
} else {
  document.querySelectorAll("[data-js-hero-carousel]").forEach(createHeroTypewriter);
}
