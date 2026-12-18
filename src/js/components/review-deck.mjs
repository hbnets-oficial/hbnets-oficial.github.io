// Cartas das plataformas de avaliação.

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
 setupReviewPlatformDeck();
