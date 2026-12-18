// Carrossel de avaliações da página inicial.
import { HBCarouselController } from "./carousel.mjs";
import { getVisibleCarouselItemCount } from "./carousel-measure.mjs";

 function setupHomeReviews() {
 var reviewsShell = document.querySelector("[data-home-reviews]");
 if (!(reviewsShell instanceof HTMLElement)) return;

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

 controller = new HBCarouselController(carouselRoot, {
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
 setupHomeReviews();
