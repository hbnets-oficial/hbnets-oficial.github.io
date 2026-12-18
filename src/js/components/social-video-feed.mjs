// Vídeos da página de redes sociais.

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
setupSocialVideoFeed();
